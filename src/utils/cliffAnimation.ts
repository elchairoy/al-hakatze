import type { BoundaryDirection, PromptItem, Submission } from '../types/game';

export const CLIFF_GROUND_Y = 54;
export const CLIFF_ABYSS_BOTTOM_Y = 89;
export const CLIFF_EDGE_BELOW = 70;
export const CLIFF_EDGE_ABOVE = 30;

export type CliffPhase =
  | 'anticipation'
  | 'running'
  | 'braking'
  | 'wobble'
  | 'launch'
  | 'falling'
  | 'impact'
  | 'done';

export interface CliffRunConfig {
  direction: BoundaryDirection;
  directionSign: 1 | -1;
  cliffX: number;
  startX: number;
  targetX: number;
  groundY: number;
  bottomY: number;
  startValue: number;
  targetValue: number;
  boundaryValue: number;
  status: 'valid' | 'busted';
  closenessRatio: number;
  isCloseCall: boolean;
  durationMs: number;
}

export interface CliffFrame {
  xPct: number;
  yPct: number;
  rotateDeg: number;
  scaleX: number;
  scaleY: number;
  displayValue: number;
  phase: CliffPhase;
  isBraking: boolean;
  isFalling: boolean;
  crossedEdge: boolean;
  impactIntensity: number;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * C1-continuous accelerate-then-brake easing on [0, 1].
 * Starts at velocity 0, accelerates to peak velocity at u = 0.34,
 * then decelerates with a quartic braking curve smoothly to velocity 0 at u = 1.
 */
function travelEase(u: number): number {
  const s = 0.34;
  const vPeak = 1 / (s / 2 + (1 - s) / 4);
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  if (u < s) {
    return (vPeak / (2 * s)) * u * u;
  }
  const rem = (1 - u) / (1 - s);
  return 1 - ((vPeak * (1 - s)) / 4) * Math.pow(rem, 4);
}

/**
 * Computes cliff geometry, target landing/fall coordinates, and timing
 * for a player's answer relative to the prompt's boundary.
 */
export function computeCliffRunConfig(
  prompt: PromptItem,
  value: number,
  status: 'valid' | 'busted'
): CliffRunConfig {
  const isBelow = prompt.direction === 'below';
  const directionSign: 1 | -1 = isBelow ? 1 : -1;
  const cliffX = isBelow ? CLIFF_EDGE_BELOW : CLIFF_EDGE_ABOVE;
  const startX = isBelow ? 6 : 94;

  const safeSpan = isBelow
    ? Math.max(Math.abs(prompt.boundaryValue - prompt.minDisplay), 1e-6)
    : Math.max(Math.abs(prompt.maxDisplay - prompt.boundaryValue), 1e-6);

  const startValue = isBelow ? prompt.minDisplay : prompt.maxDisplay;

  if (status === 'valid') {
    const distance = Math.abs(value - prompt.boundaryValue);
    const closenessRatio = clamp(1 - distance / safeSpan, 0, 1);

    const targetX = isBelow
      ? 8 + closenessRatio * (cliffX - 2.5 - 8)
      : 92 - closenessRatio * (92 - (cliffX + 2.5));

    const isCloseCall = closenessRatio >= 0.8;
    const durationMs = Math.round(1350 + closenessRatio * 450);

    return {
      direction: prompt.direction,
      directionSign,
      cliffX,
      startX,
      targetX,
      groundY: CLIFF_GROUND_Y,
      bottomY: CLIFF_ABYSS_BOTTOM_Y,
      startValue,
      targetValue: value,
      boundaryValue: prompt.boundaryValue,
      status,
      closenessRatio,
      isCloseCall,
      durationMs,
    };
  }

  // Busted: overshot past the cliff boundary
  const overshoot = Math.abs(value - prompt.boundaryValue);
  const rawBustSpan = isBelow
    ? prompt.maxDisplay - prompt.boundaryValue
    : prompt.boundaryValue - prompt.minDisplay;
  const bustSpan = rawBustSpan > 0 ? rawBustSpan : safeSpan * 0.4;
  const bustRatio = Math.sqrt(clamp(overshoot / Math.max(bustSpan, 1e-6), 0, 1));

  const targetX = isBelow
    ? cliffX + 5.5 + bustRatio * (93 - (cliffX + 5.5))
    : cliffX - 5.5 - bustRatio * (cliffX - 5.5 - 7);

  return {
    direction: prompt.direction,
    directionSign,
    cliffX,
    startX,
    targetX,
    groundY: CLIFF_GROUND_Y,
    bottomY: CLIFF_ABYSS_BOTTOM_Y,
    startValue,
    targetValue: value,
    boundaryValue: prompt.boundaryValue,
    status,
    closenessRatio: 0,
    isCloseCall: false,
    durationMs: 1850,
  };
}

/**
 * Samples the emoji's position, rotation, squash/stretch, and live rolling value
 * at normalized animation progress [0, 1].
 */
export function sampleCliffFrame(
  config: CliffRunConfig,
  rawProgress: number
): CliffFrame {
  const p = clamp(rawProgress, 0, 1);
  const {
    directionSign,
    cliffX,
    startX,
    targetX,
    groundY,
    bottomY,
    startValue,
    targetValue,
    boundaryValue,
    status,
    isCloseCall,
  } = config;

  if (status === 'valid') {
    if (p < 0.1) {
      const u = p / 0.1;
      const pulse = Math.sin(u * Math.PI);
      return {
        xPct: startX,
        yPct: groundY,
        rotateDeg: -8 * directionSign * pulse,
        scaleX: 1 + 0.12 * pulse,
        scaleY: 1 - 0.15 * pulse,
        displayValue: startValue,
        phase: 'anticipation',
        isBraking: false,
        isFalling: false,
        crossedEdge: false,
        impactIntensity: 0,
      };
    }

    if (p < 0.88) {
      const u = (p - 0.1) / 0.78;
      const eased = travelEase(u);
      const xPct = startX + (targetX - startX) * eased;
      const displayValue = startValue + (targetValue - startValue) * eased;

      if (u < 0.34) {
        const ru = u / 0.34;
        const hop = Math.abs(Math.sin(u * Math.PI * 9)) * 6.5;
        return {
          xPct,
          yPct: groundY - hop,
          rotateDeg: 13 * directionSign * ru,
          scaleX: 1 - 0.04 * ru,
          scaleY: 1 + 0.06 * ru,
          displayValue,
          phase: 'running',
          isBraking: false,
          isFalling: false,
          crossedEdge: false,
          impactIntensity: 0,
        };
      }

      const bu = (u - 0.34) / 0.66;
      const brakeCurve = Math.sin(bu * Math.PI);
      const hop = Math.abs(Math.sin(u * Math.PI * 9)) * 2.5 * Math.pow(1 - bu, 2);
      return {
        xPct,
        yPct: groundY - hop,
        rotateDeg: -18 * directionSign * brakeCurve,
        scaleX: 1 + 0.08 * brakeCurve,
        scaleY: 1 - 0.08 * brakeCurve,
        displayValue,
        phase: 'braking',
        isBraking: bu < 0.82,
        isFalling: false,
        crossedEdge: false,
        impactIntensity: 0,
      };
    }

    // Wobble / Settle
    const w = (p - 0.88) / 0.12;
    const done = p >= 1;
    if (isCloseCall) {
      const wobbleRot = Math.sin(w * Math.PI * 3) * (1 - w) * 20 * directionSign;
      const reliefHop = Math.sin(w * Math.PI) * 1.5;
      return {
        xPct: targetX,
        yPct: groundY - reliefHop,
        rotateDeg: done ? 0 : wobbleRot,
        scaleX: 1,
        scaleY: 1,
        displayValue: targetValue,
        phase: done ? 'done' : 'wobble',
        isBraking: false,
        isFalling: false,
        crossedEdge: false,
        impactIntensity: 0,
      };
    }

    const pop = Math.sin(w * Math.PI) * 0.08;
    return {
      xPct: targetX,
      yPct: groundY,
      rotateDeg: 0,
      scaleX: done ? 1 : 1 + pop,
      scaleY: done ? 1 : 1 + pop,
      displayValue: targetValue,
      phase: done ? 'done' : 'wobble',
      isBraking: false,
      isFalling: false,
      crossedEdge: false,
      impactIntensity: 0,
    };
  }

  // Busted timeline
  if (p < 0.08) {
    const u = p / 0.08;
    const pulse = Math.sin(u * Math.PI);
    return {
      xPct: startX,
      yPct: groundY,
      rotateDeg: -8 * directionSign * pulse,
      scaleX: 1 + 0.12 * pulse,
      scaleY: 1 - 0.15 * pulse,
      displayValue: startValue,
      phase: 'anticipation',
      isBraking: false,
      isFalling: false,
      crossedEdge: false,
      impactIntensity: 0,
    };
  }

  if (p < 0.48) {
    const u = (p - 0.08) / 0.4;
    const ease = 0.35 * u + 0.65 * u * u;
    const xPct = startX + (cliffX - startX) * ease;
    const displayValue = startValue + (boundaryValue - startValue) * ease;
    const hop = Math.abs(Math.sin(u * Math.PI * 5)) * 6.5;
    return {
      xPct,
      yPct: groundY - hop,
      rotateDeg: 14 * directionSign,
      scaleX: 0.96,
      scaleY: 1.06,
      displayValue,
      phase: 'running',
      isBraking: false,
      isFalling: false,
      crossedEdge: false,
      impactIntensity: 0,
    };
  }

  const launchX = cliffX + (targetX - cliffX) * 0.55;

  if (p < 0.62) {
    const u = (p - 0.48) / 0.14;
    const xPct = cliffX + (launchX - cliffX) * u;
    const yPct = groundY - 2.5 * Math.sin(u * Math.PI) + 4 * u * u;
    const midValue = boundaryValue + (targetValue - boundaryValue) * (0.45 * u);
    return {
      xPct,
      yPct,
      rotateDeg: (14 + 36 * u) * directionSign,
      scaleX: 0.95,
      scaleY: 1.08,
      displayValue: midValue,
      phase: 'launch',
      isBraking: false,
      isFalling: false,
      crossedEdge: true,
      impactIntensity: 0,
    };
  }

  if (p < 0.91) {
    const u = (p - 0.62) / 0.29;
    const xEase = 1 - Math.pow(1 - u, 2);
    const xPct = launchX + (targetX - launchX) * xEase;
    const yPct = groundY + 4 + (bottomY - (groundY + 4)) * (u * u);
    const midStartVal = boundaryValue + (targetValue - boundaryValue) * 0.45;
    const displayValue = midStartVal + (targetValue - midStartVal) * u;
    return {
      xPct,
      yPct,
      rotateDeg: (50 + 210 * u) * directionSign,
      scaleX: 0.94,
      scaleY: 1.08,
      displayValue,
      phase: 'falling',
      isBraking: false,
      isFalling: true,
      crossedEdge: true,
      impactIntensity: 0,
    };
  }

  // Impact / done
  const u = (p - 0.91) / 0.09;
  const done = p >= 1;
  const squash = Math.sin(u * Math.PI) * 0.28;
  return {
    xPct: targetX,
    yPct: bottomY,
    rotateDeg: done ? 160 * directionSign : 260 * directionSign,
    scaleX: done ? 1 : 1 + squash,
    scaleY: done ? 1 : 1 - squash,
    displayValue: targetValue,
    phase: done ? 'done' : 'impact',
    isBraking: false,
    isFalling: false,
    crossedEdge: true,
    impactIntensity: done ? 0 : 1 - u,
  };
}

/**
 * Computes static cliff stage coordinates for other players' markers.
 */
export function computeStaticMarkerPosition(
  prompt: PromptItem,
  sub: Submission
): { xPct: number; yPct: number; isValid: boolean } | null {
  if (sub.value === null) return null;
  if (sub.status !== 'valid' && sub.status !== 'busted') return null;

  const config = computeCliffRunConfig(prompt, sub.value, sub.status);
  return {
    xPct: config.targetX,
    yPct: sub.status === 'valid' ? config.groundY : config.bottomY,
    isValid: sub.status === 'valid',
  };
}

/**
 * Formats a rolling numeric value matching the decimal precision of referenceValue.
 */
export function formatRollingValue(val: number, referenceValue: number): string {
  const str = String(referenceValue);
  const dotIdx = str.indexOf('.');
  const decimals = dotIdx === -1 ? 0 : Math.min(2, str.length - dotIdx - 1);

  return val.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}
