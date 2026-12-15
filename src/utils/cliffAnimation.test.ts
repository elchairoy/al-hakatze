import { describe, expect, it } from 'vitest';
import type { PromptItem, Submission } from '../types/game';
import {
  CLIFF_ABYSS_BOTTOM_Y,
  CLIFF_EDGE_ABOVE,
  CLIFF_EDGE_BELOW,
  CLIFF_GROUND_Y,
  computeCliffRunConfig,
  computeStaticMarkerPosition,
  formatRollingValue,
  sampleCliffFrame,
} from './cliffAnimation';

const belowPrompt: PromptItem = {
  id: 'test-below',
  category: 'גיאוגרפיה',
  prompt: 'Test below prompt',
  unit: 'מטר',
  boundaryValue: 5000,
  boundaryLabel: 'גבול',
  direction: 'below',
  inclusiveBoundary: false,
  minDisplay: 1000,
  maxDisplay: 7000,
  funFact: '',
  entities: [],
};

const abovePrompt: PromptItem = {
  id: 'test-above',
  category: 'גיאוגרפיה',
  prompt: 'Test above prompt',
  unit: 'מיליון',
  boundaryValue: 10,
  boundaryLabel: 'ישראל',
  direction: 'above',
  inclusiveBoundary: false,
  minDisplay: 0,
  maxDisplay: 60,
  funFact: '',
  entities: [],
};

describe('cliffAnimation', () => {
  it('configures below direction with cliff on the right (70%) and safe plateau on the left', () => {
    const validCfg = computeCliffRunConfig(belowPrompt, 4800, 'valid');
    expect(validCfg.cliffX).toBe(CLIFF_EDGE_BELOW);
    expect(validCfg.startX).toBeLessThan(validCfg.cliffX);
    expect(validCfg.targetX).toBeLessThan(validCfg.cliffX);
    expect(validCfg.directionSign).toBe(1);
    expect(validCfg.isCloseCall).toBe(true);

    const inclusivePrompt: PromptItem = { ...belowPrompt, inclusiveBoundary: true };
    const exactCfg = computeCliffRunConfig(inclusivePrompt, 5000, 'valid');
    expect(exactCfg.targetX).toBeLessThan(exactCfg.cliffX);

    // Even a tiny overshoot must land clearly past the cliff edge
    const tinyBustCfg = computeCliffRunConfig(belowPrompt, 5000.01, 'busted');
    expect(tinyBustCfg.targetX).toBeGreaterThan(tinyBustCfg.cliffX);
  });

  it('configures above direction with cliff on the left (30%) and safe plateau on the right', () => {
    const validCfg = computeCliffRunConfig(abovePrompt, 12, 'valid');
    expect(validCfg.cliffX).toBe(CLIFF_EDGE_ABOVE);
    expect(validCfg.startX).toBeGreaterThan(validCfg.cliffX);
    expect(validCfg.targetX).toBeGreaterThan(validCfg.cliffX);
    expect(validCfg.directionSign).toBe(-1);
    expect(validCfg.isCloseCall).toBe(true);

    // Even a tiny undershoot must land clearly off the cliff to the left
    const tinyBustCfg = computeCliffRunConfig(abovePrompt, 9.99, 'busted');
    expect(tinyBustCfg.targetX).toBeLessThan(tinyBustCfg.cliffX);
  });

  it('produces non-constant accelerate-then-brake speed for valid answers', () => {
    const cfg = computeCliffRunConfig(belowPrompt, 4600, 'valid');

    // Sample travel phase [0.10 .. 0.88]
    const samples: number[] = [];
    const dt = 0.02;
    for (let p = 0.12; p <= 0.86; p += dt) {
      samples.push(sampleCliffFrame(cfg, p).xPct);
    }

    const speeds: number[] = [];
    for (let i = 1; i < samples.length; i++) {
      speeds.push(samples[i] - samples[i - 1]);
    }

    const firstSpeed = speeds[0];
    const peakSpeed = Math.max(...speeds);
    const lastSpeed = speeds[speeds.length - 1];

    // Speed must accelerate up to a higher peak, then brake smoothly down near 0
    expect(peakSpeed).toBeGreaterThan(firstSpeed * 1.5);
    expect(lastSpeed).toBeLessThan(peakSpeed * 0.15);

    const brakingFrame = sampleCliffFrame(cfg, 0.55);
    expect(brakingFrame.phase).toBe('braking');
    expect(brakingFrame.isBraking).toBe(true);
    expect(brakingFrame.rotateDeg).toBeLessThan(0); // leaning back while braking

    const doneFrame = sampleCliffFrame(cfg, 1);
    expect(doneFrame.xPct).toBeCloseTo(cfg.targetX, 5);
    expect(doneFrame.yPct).toBe(CLIFF_GROUND_Y);
    expect(doneFrame.displayValue).toBe(4600);
    expect(doneFrame.phase).toBe('done');
  });

  it('launches past the edge, plunges quadratically, and tumbles for busted answers', () => {
    const cfg = computeCliffRunConfig(abovePrompt, 5, 'busted');

    const runFrame = sampleCliffFrame(cfg, 0.3);
    expect(runFrame.phase).toBe('running');
    expect(runFrame.crossedEdge).toBe(false);
    expect(runFrame.xPct).toBeGreaterThan(cfg.cliffX);

    const launchFrame = sampleCliffFrame(cfg, 0.55);
    expect(launchFrame.phase).toBe('launch');
    expect(launchFrame.crossedEdge).toBe(true);
    expect(launchFrame.xPct).toBeLessThan(cfg.cliffX);

    const fallEarly = sampleCliffFrame(cfg, 0.68);
    const fallMid = sampleCliffFrame(cfg, 0.78);
    const fallLate = sampleCliffFrame(cfg, 0.88);
    expect(fallEarly.isFalling).toBe(true);
    expect(fallMid.yPct).toBeGreaterThan(fallEarly.yPct);
    expect(fallLate.yPct).toBeGreaterThan(fallMid.yPct);
    // Quadratic gravity: vertical drop accelerates
    expect(fallLate.yPct - fallMid.yPct).toBeGreaterThan(fallMid.yPct - fallEarly.yPct);
    // Tumbles in directionSign (-1 for above)
    expect(fallLate.rotateDeg).toBeLessThan(fallEarly.rotateDeg);

    const doneFrame = sampleCliffFrame(cfg, 1);
    expect(doneFrame.yPct).toBe(CLIFF_ABYSS_BOTTOM_Y);
    expect(doneFrame.xPct).toBeCloseTo(cfg.targetX, 5);
    expect(doneFrame.displayValue).toBe(5);
    expect(doneFrame.phase).toBe('done');
  });

  it('computes static marker positions and formats rolling values cleanly', () => {
    const validSub: Submission = {
      playerId: 'p2',
      rawText: 'א',
      matchedName: 'א',
      value: 4500,
      status: 'valid',
      points: 800,
      distanceFromBoundary: 500,
      submittedAt: 1,
    };
    const bustedSub: Submission = { ...validSub, value: 5500, status: 'busted', points: 0 };
    const skippedSub: Submission = { ...validSub, value: null, status: 'skipped', points: 0 };

    const posValid = computeStaticMarkerPosition(belowPrompt, validSub);
    expect(posValid).not.toBeNull();
    expect(posValid!.isValid).toBe(true);
    expect(posValid!.yPct).toBe(CLIFF_GROUND_Y);
    expect(posValid!.xPct).toBeLessThan(CLIFF_EDGE_BELOW);

    const posBusted = computeStaticMarkerPosition(belowPrompt, bustedSub);
    expect(posBusted).not.toBeNull();
    expect(posBusted!.isValid).toBe(false);
    expect(posBusted!.yPct).toBe(CLIFF_ABYSS_BOTTOM_Y);
    expect(posBusted!.xPct).toBeGreaterThan(CLIFF_EDGE_BELOW);

    expect(computeStaticMarkerPosition(belowPrompt, skippedSub)).toBeNull();

    expect(formatRollingValue(4500.4, 5000)).toBe('4,500');
    expect(formatRollingValue(10.34, 9.8)).toBe('10.3');
    expect(formatRollingValue(41.296, 40.71)).toBe('41.30');
  });
});
