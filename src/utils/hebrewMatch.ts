import type { EntityOption } from '../types/game';

const FINAL_LETTER_MAP: Record<string, string> = {
  ך: 'כ',
  ם: 'מ',
  ן: 'נ',
  ף: 'פ',
  ץ: 'צ',
};

/**
 * Normalizes Hebrew (and mixed Latin/digit) strings for resilient matching:
 * - Removes niqqud / cantillation marks
 * - Strips quotes, geresh, gershayim, hyphens, and punctuation
 * - Normalizes Hebrew final letters (ך,ם,ן,ף,ץ)
 * - Collapses whitespace and lowercases
 */
export function normalizeHebrew(input: string): string {
  return input
    .trim()
    .toLowerCase()
    // Strip Hebrew niqqud & cantillation (U+0591 - U+05C7)
    .replace(/[\u0591-\u05C7]/g, '')
    // Replace punctuation, hyphens, geresh, gershayim with space
    .replace(/['"׳״\-–—.,!?():;/\\]/g, ' ')
    // Normalize final letters
    .replace(/[ךםןףץ]/g, (ch) => FINAL_LETTER_MAP[ch] ?? ch)
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Generates normalized variants with and without the Hebrew definite article "ה"
 * on the first word (or on every word >= 3 chars).
 */
export function getHebrewVariants(input: string): string[] {
  const norm = normalizeHebrew(input);
  if (!norm) return [];

  const variants = new Set<string>([norm]);
  const words = norm.split(' ');

  if (words[0].startsWith('ה') && words[0].length > 2) {
    variants.add([words[0].slice(1), ...words.slice(1)].join(' '));
  } else if (words[0].length >= 2) {
    variants.add([`ה${words[0]}`, ...words.slice(1)].join(' '));
  }

  // Also handle "ה" on any word (e.g. "מגדל אייפל" vs "מגדל האייפל" or "ברית המועצות" vs "ברית מועצות")
  const strippedAllHe = words
    .map((w) => (w.startsWith('ה') && w.length > 2 ? w.slice(1) : w))
    .join(' ');
  variants.add(strippedAllHe);

  return Array.from(variants);
}

/**
 * Standard Levenshtein edit distance for typo tolerance.
 */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        curr[j - 1] + 1,
        prev[j] + 1,
        prev[j - 1] + cost
      );
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }

  return prev[b.length];
}

function getAllEntityStrings(entity: EntityOption): string[] {
  return [entity.name, ...(entity.aliases ?? [])];
}

/**
 * Matches user input against a prompt's entity bank using exact, normalized,
 * definite-article-insensitive, and fuzzy Levenshtein matching.
 */
export function matchEntity(
  rawInput: string,
  entities: EntityOption[]
): EntityOption | null {
  const inputVariants = getHebrewVariants(rawInput);
  if (inputVariants.length === 0) return null;

  // 1. Exact or normalized + definite-article match
  for (const entity of entities) {
    for (const candidate of getAllEntityStrings(entity)) {
      const candVariants = getHebrewVariants(candidate);
      for (const iv of inputVariants) {
        if (candVariants.includes(iv)) {
          return entity;
        }
      }
    }
  }

  // 2. Fuzzy Levenshtein match (for minor typos)
  let bestEntity: EntityOption | null = null;
  let bestDistance = Infinity;

  const primaryInput = inputVariants[0];
  // Require at least 3 chars for fuzzy matching to avoid false positives
  if (primaryInput.length < 3) return null;

  for (const entity of entities) {
    for (const candidate of getAllEntityStrings(entity)) {
      for (const candNorm of getHebrewVariants(candidate)) {
        const maxAllowed = candNorm.length <= 4 ? 1 : candNorm.length <= 8 ? 2 : 3;
        const dist = levenshtein(primaryInput, candNorm);
        if (dist <= maxAllowed && dist < bestDistance) {
          bestDistance = dist;
          bestEntity = entity;
        }
      }
    }
  }

  return bestEntity;
}

/**
 * Returns ranked autocomplete suggestions for mobile quick-tap or typing.
 */
export function getAutocompleteSuggestions(
  rawInput: string,
  entities: EntityOption[],
  limit = 6
): EntityOption[] {
  const normInput = normalizeHebrew(rawInput);
  if (!normInput) {
    return entities.slice(0, limit);
  }

  const inputVariants = getHebrewVariants(rawInput);

  const scored = entities
    .map((entity) => {
      const allStrings = getAllEntityStrings(entity);
      let bestScore = Infinity;

      for (const str of allStrings) {
        for (const cand of getHebrewVariants(str)) {
          for (const iv of inputVariants) {
            if (cand === iv) {
              bestScore = Math.min(bestScore, 0);
            } else if (cand.startsWith(iv)) {
              bestScore = Math.min(bestScore, 1);
            } else if (cand.includes(iv)) {
              bestScore = Math.min(bestScore, 2);
            } else if (iv.length >= 3) {
              const dist = levenshtein(iv, cand);
              const maxAllowed = cand.length <= 5 ? 1 : 2;
              if (dist <= maxAllowed) {
                bestScore = Math.min(bestScore, 3 + dist);
              }
            }
          }
        }
      }

      return { entity, score: bestScore };
    })
    .filter((item) => item.score < Infinity)
    .sort((a, b) => a.score - b.score || a.entity.name.localeCompare(b.entity.name, 'he'));

  return scored.slice(0, limit).map((item) => item.entity);
}
