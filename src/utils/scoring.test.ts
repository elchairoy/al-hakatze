import { describe, expect, it } from 'vitest';
import { computeRoundBadges, evaluateAnswer } from './scoring';
import { formatHebrewValue } from './formatHebrew';
import type { PromptItem, Submission } from '../types/game';

const BELOW_PROMPT: PromptItem = {
  id: 'test-below',
  category: 'קולנוע ותרבות',
  prompt: 'test',
  unit: 'שנה',
  boundaryValue: 1989,
  boundaryLabel: '1989',
  direction: 'below',
  minDisplay: 1965,
  maxDisplay: 2000,
  funFact: 'test',
  entities: [],
};

const ABOVE_PROMPT: PromptItem = {
  id: 'test-above',
  category: 'גיאוגרפיה',
  prompt: 'test',
  unit: '°',
  boundaryValue: 31.77,
  boundaryLabel: '31.77',
  direction: 'above',
  minDisplay: 24,
  maxDisplay: 60,
  funFact: 'test',
  entities: [],
};

describe('scoring', () => {
  it('awards 0 points when crossing or hitting boundary', () => {
    const exactBoundary = evaluateAnswer(BELOW_PROMPT, { name: 'a', value: 1989 });
    const overBoundary = evaluateAnswer(BELOW_PROMPT, { name: 'b', value: 1993 });
    expect(exactBoundary.status).toBe('busted');
    expect(exactBoundary.points).toBe(0);
    expect(overBoundary.status).toBe('busted');
    expect(overBoundary.points).toBe(0);

    const belowOnAbove = evaluateAnswer(ABOVE_PROMPT, { name: 'c', value: 30.04 });
    expect(belowOnAbove.status).toBe('busted');
    expect(belowOnAbove.points).toBe(0);
  });

  it('rewards razor-close valid answers and is forgiving for far answers (50 to 1000)', () => {
    const razorClose = evaluateAnswer(BELOW_PROMPT, { name: 'close', value: 1988 });
    const medium = evaluateAnswer(BELOW_PROMPT, { name: 'mid', value: 1980 });
    const far = evaluateAnswer(BELOW_PROMPT, { name: 'far', value: 1966 });

    expect(razorClose.status).toBe('valid');
    expect(razorClose.points).toBeGreaterThan(850);
    expect(razorClose.points).toBeLessThanOrEqual(1000);
    expect(medium.points).toBeGreaterThan(far.points);
    expect(far.points).toBeGreaterThanOrEqual(50);
    expect(far.points).toBeLessThan(120);
  });

  it('formats Hebrew values and units grammatically', () => {
    expect(formatHebrewValue(1999, 'שנה')).toBe('שנת 1999');
    expect(formatHebrewValue(-330, 'שנה')).toBe('330 לפנה״ס');
    expect(formatHebrewValue(45, 'שנים')).toBe('45 שנה');
    expect(formatHebrewValue(7.5, 'שנים')).toBe('7.5 שנים');
    expect(formatHebrewValue(1, 'עונות')).toBe('עונה אחת');
    expect(formatHebrewValue(2, 'זכיות')).toBe('שתי זכיות');
  });

  it('assigns closest and safest badges and ignores busted/skipped', () => {
    const subs: Submission[] = [
      {
        playerId: 'p1',
        rawText: 'a',
        matchedName: 'a',
        value: 1988,
        status: 'valid',
        points: 920,
        distanceFromBoundary: 1,
        submittedAt: 1,
      },
      {
        playerId: 'p2',
        rawText: 'b',
        matchedName: 'b',
        value: 1972,
        status: 'valid',
        points: 180,
        distanceFromBoundary: 17,
        submittedAt: 2,
      },
      {
        playerId: 'p3',
        rawText: 'c',
        matchedName: 'c',
        value: 1990,
        status: 'busted',
        points: 0,
        distanceFromBoundary: 1,
        submittedAt: 3,
      },
      {
        playerId: 'p4',
        rawText: 'דילוג',
        matchedName: null,
        value: null,
        status: 'skipped',
        points: 200,
        distanceFromBoundary: null,
        submittedAt: 4,
      },
    ];

    const badges = computeRoundBadges(subs);
    expect(badges['p1']).toContain('closest');
    expect(badges['p2']).toContain('safest');
    expect(badges['p3']).toBeUndefined();
    expect(badges['p4']).toBeUndefined();
  });
});
