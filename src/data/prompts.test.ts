import { describe, expect, it } from 'vitest';
import { CATEGORIES, getDailyPrompts, PROMPTS, selectMatchPrompts } from './prompts';

describe('prompt bank', () => {
  it('contains 30 diverse Hebrew prompts with unique IDs and 6 per category', () => {
    expect(PROMPTS.length).toBe(30);
    const ids = new Set(PROMPTS.map((p) => p.id));
    expect(ids.size).toBe(PROMPTS.length);

    for (const cat of CATEGORIES) {
      const catPrompts = PROMPTS.filter((p) => p.category === cat);
      expect(catPrompts.length).toBe(6);
    }
  });

  it('has massive Krillion-style entity banks (>= 95 avg) with valid & boundary-crossing options', () => {
    const totalEntities = PROMPTS.reduce((sum, p) => sum + p.entities.length, 0);
    expect(totalEntities / PROMPTS.length).toBeGreaterThanOrEqual(95);

    for (const p of PROMPTS) {
      expect(p.entities.length).toBeGreaterThanOrEqual(14);
      const hasValid = p.entities.some((e) =>
        p.direction === 'below' ? e.value < p.boundaryValue : e.value > p.boundaryValue
      );
      const hasBusted = p.entities.some((e) =>
        p.direction === 'below' ? e.value >= p.boundaryValue : e.value <= p.boundaryValue
      );
      expect(hasValid).toBe(true);
      expect(hasBusted).toBe(true);
    }
  });

  it('selects 7 unique prompts covering all 5 categories for a daily match', () => {
    const match = selectMatchPrompts();
    expect(match).toHaveLength(7);
    expect(new Set(match.map((m) => m.id)).size).toBe(7);
    expect(new Set(match.map((m) => m.category)).size).toBe(5);
  });

  it('generates deterministic daily prompts per date', () => {
    const day1a = getDailyPrompts('2026-12-15').map((p) => p.id);
    const day1b = getDailyPrompts('2026-12-15').map((p) => p.id);
    const day2 = getDailyPrompts('2026-12-16').map((p) => p.id);

    expect(day1a).toHaveLength(7);
    expect(day1a).toEqual(day1b);
    expect(day1a).not.toEqual(day2);
  });
});
