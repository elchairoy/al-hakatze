import { describe, expect, it } from 'vitest';
import { getAutocompleteSuggestions, matchEntity, normalizeHebrew } from './hebrewMatch';
import type { EntityOption } from '../types/game';

const SAMPLE_ENTITIES: EntityOption[] = [
  { name: 'הנסיכה הקסומה', value: 1987, aliases: ['נסיכה קסומה'] },
  { name: 'מלחמת הכוכבים', value: 1977, aliases: ['סטאר וורס'] },
  { name: 'הר חרמון', value: 2814, aliases: ['חרמון', 'החרמון'] },
  { name: "צ'רלי וחצי", value: 1974, aliases: ['צרלי וחצי'] },
  { name: 'מת לחיות', value: 1988, aliases: ['die hard'] },
];

describe('hebrewMatch', () => {
  it('normalizes final letters and punctuation', () => {
    expect(normalizeHebrew("צ'רלי ו־חצי!")).toBe('צ רלי וחצי');
    expect(normalizeHebrew('שלום')).toBe('שלומ');
  });

  it('matches with and without leading ה הידיעה', () => {
    expect(matchEntity('נסיכה הקסומה', SAMPLE_ENTITIES)?.name).toBe('הנסיכה הקסומה');
    expect(matchEntity('חרמון', SAMPLE_ENTITIES)?.name).toBe('הר חרמון');
    expect(matchEntity('החרמון', SAMPLE_ENTITIES)?.name).toBe('הר חרמון');
  });

  it('matches aliases and handles minor typos via Levenshtein', () => {
    expect(matchEntity('סטאר וורס', SAMPLE_ENTITIES)?.name).toBe('מלחמת הכוכבים');
    expect(matchEntity('מת לחיוט', SAMPLE_ENTITIES)?.name).toBe('מת לחיות');
    expect(matchEntity('צרלי וחצי', SAMPLE_ENTITIES)?.name).toBe("צ'רלי וחצי");
  });

  it('returns null for completely unrelated text', () => {
    expect(matchEntity('קשקוש גמור שלא קיים', SAMPLE_ENTITIES)).toBeNull();
  });

  it('ranks autocomplete suggestions accurately', () => {
    const results = getAutocompleteSuggestions('מלח', SAMPLE_ENTITIES);
    expect(results[0]?.name).toBe('מלחמת הכוכבים');
  });
});
