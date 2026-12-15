export type Category =
  | 'גיאוגרפיה'
  | 'קולנוע ותרבות'
  | 'היסטוריה'
  | 'טבע ומדע'
  | 'ספורט וכללי';

export type BoundaryDirection = 'below' | 'above';

export interface EntityOption {
  name: string;
  value: number;
  aliases?: string[];
}

export interface WikidataSpec {
  /** Allowed Wikidata P31 (instance of) Q-IDs for this question */
  allowedInstanceOf: string[];
  /** Optional required property -> allowed Q-IDs (e.g. { P17: ['Q801'] } for Israel) */
  requiredClaims?: Record<string, string[]>;
  /** Wikidata property ID holding the target value (e.g. P577, P1082, P2046, P625) */
  propertyId: string;
  /** Fallback property IDs if primary is absent (e.g. P580 for P585) */
  fallbackPropertyIds?: string[];
  /** How to extract the numeric value from the Wikidata snak datavalue */
  extractType: 'quantity' | 'year' | 'latitude';
  /** Optional multiplier/divisor to match the prompt's unit (e.g. 1e-6 for millions) */
  scale?: number;
}

export interface PromptItem {
  id: string;
  category: Category;
  prompt: string;
  unit: string;
  boundaryValue: number;
  boundaryLabel: string;
  direction: BoundaryDirection;
  inclusiveBoundary?: boolean;
  minDisplay: number;
  maxDisplay: number;
  funFact: string;
  entities: EntityOption[];
  wikidata?: WikidataSpec;
}

export type AnswerStatus = 'valid' | 'busted' | 'unknown' | 'skipped';

export type BadgeId = 'closest' | 'safest';

export interface Submission {
  playerId: string;
  rawText: string;
  matchedName: string | null;
  value: number | null;
  status: AnswerStatus;
  points: number;
  distanceFromBoundary: number | null;
  submittedAt: number;
}

export interface PlayerDailyEntry {
  id: string;
  name: string;
  avatar: string;
  totalScore: number;
  status: 'playing' | 'completed';
  startedAt: number;
  completedAt: number | null;
  isBot?: boolean;
  /** Submissions indexed by roundIndex (0..4) */
  rounds: Record<number, Submission>;
  bustCount: number;
}

export interface DailyBoardState {
  dateKey: string;
  groupCode: string;
  promptIds: string[];
  roundDurationSec: number;
  totalRounds: number;
  entries: Record<string, PlayerDailyEntry>;
  updatedAt: number;
}

export type LocalPlayPhase = 'home' | 'question' | 'reveal' | 'leaderboard';
