import type {
  BadgeId,
  EntityOption,
  PromptItem,
  Submission,
} from '../types/game';

export interface EvaluationResult {
  status: 'valid' | 'busted' | 'unknown';
  points: number;
  distanceFromBoundary: number | null;
  closenessRatio: number;
}

/**
 * Evaluates a matched entity against a prompt's boundary and computes
 * non-linear points (100 - 1,000) for valid answers, or 0 for busts/unknowns.
 */
export function evaluateAnswer(
  prompt: PromptItem,
  entity: EntityOption | null
): EvaluationResult {
  if (!entity) {
    return {
      status: 'unknown',
      points: 0,
      distanceFromBoundary: null,
      closenessRatio: 0,
    };
  }

  const { value } = entity;
  const { boundaryValue, direction, inclusiveBoundary, minDisplay, maxDisplay } = prompt;

  const isValid =
    direction === 'below'
      ? inclusiveBoundary
        ? value <= boundaryValue
        : value < boundaryValue
      : inclusiveBoundary
        ? value >= boundaryValue
        : value > boundaryValue;

  const distance = Math.abs(value - boundaryValue);

  if (!isValid) {
    return {
      status: 'busted',
      points: 0,
      distanceFromBoundary: distance,
      closenessRatio: 0,
    };
  }

  // Safe side range from boundary to display edge
  const safeSpan =
    direction === 'below'
      ? Math.max(Math.abs(boundaryValue - minDisplay), 1e-6)
      : Math.max(Math.abs(maxDisplay - boundaryValue), 1e-6);

  const rawRatio = 1 - distance / safeSpan;
  const closenessRatio = Math.max(0, Math.min(1, rawRatio));

  // Gentle-to-fair non-linear power curve (50..1000)
  const points = Math.round(50 + 950 * Math.pow(closenessRatio, 1.85));

  return {
    status: 'valid',
    points: Math.max(50, Math.min(1000, points)),
    distanceFromBoundary: distance,
    closenessRatio,
  };
}

/**
 * Computes round badges for players based on their submissions:
 * - 'closest': Valid answer with smallest distance to boundary
 * - 'safest': Valid answer with largest distance to boundary (when >= 2 valid)
 * - 'narrow_bust': Busted answer with smallest overshoot distance
 */
export function computeRoundBadges(
  submissions: Submission[]
): Record<string, BadgeId[]> {
  const badges: Record<string, BadgeId[]> = {};
  const addBadge = (playerId: string, badge: BadgeId) => {
    if (!badges[playerId]) badges[playerId] = [];
    badges[playerId].push(badge);
  };

  const validSubs = submissions
    .filter((s) => s.status === 'valid' && s.distanceFromBoundary !== null)
    .sort((a, b) => (a.distanceFromBoundary ?? 0) - (b.distanceFromBoundary ?? 0));

  if (validSubs.length > 0) {
    const minDist = validSubs[0].distanceFromBoundary!;
    for (const s of validSubs) {
      if (Math.abs(s.distanceFromBoundary! - minDist) < 1e-9) {
        addBadge(s.playerId, 'closest');
      }
    }

    if (validSubs.length >= 2) {
      const maxDist = validSubs[validSubs.length - 1].distanceFromBoundary!;
      if (Math.abs(maxDist - minDist) > 1e-9) {
        for (const s of validSubs) {
          if (Math.abs(s.distanceFromBoundary! - maxDist) < 1e-9) {
            addBadge(s.playerId, 'safest');
          }
        }
      }
    }
  }

  return badges;
}

export const BADGE_META: Record<
  BadgeId,
  { label: string; emoji: string; description: string; colorClass: string }
> = {
  closest: {
    label: 'הכי קרוב לקצה',
    emoji: '🎯',
    description: 'התשובה התקינה הקרובה ביותר לגבול',
    colorClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  },
  safest: {
    label: 'הכי בטוח',
    emoji: '🛡️',
    description: 'שיחק על בטוח הרחק מהגבול',
    colorClass: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  },
};
