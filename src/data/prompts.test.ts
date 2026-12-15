import { describe, expect, it } from 'vitest';
import { CATEGORIES, getDailyPrompts, PROMPTS, selectMatchPrompts } from './prompts';

describe('prompt bank', () => {
  it('contains 50 diverse Hebrew prompts with unique IDs and 10 per category', () => {
    expect(PROMPTS.length).toBe(50);
    const ids = new Set(PROMPTS.map((p) => p.id));
    expect(ids.size).toBe(PROMPTS.length);

    for (const cat of CATEGORIES) {
      const catPrompts = PROMPTS.filter((p) => p.category === cat);
      expect(catPrompts.length).toBe(10);
    }
  });

  it('has massive Krillion-style entity banks (>= 75 avg) with valid & boundary-crossing options', () => {
    const totalEntities = PROMPTS.reduce((sum, p) => sum + p.entities.length, 0);
    expect(totalEntities / PROMPTS.length).toBeGreaterThanOrEqual(75);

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

  it('cycles through all prompts without repeating across 7 consecutive days or back-to-back across 30 days', () => {
    const formatUtcDate = (utcMs: number) => {
      const d = new Date(utcMs);
      const y = d.getUTCFullYear();
      const m = String(d.getUTCMonth() + 1).padStart(2, '0');
      const day = String(d.getUTCDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    };

    const startMs = Date.UTC(2026, 11, 15);
    const dayMs = 24 * 60 * 60 * 1000;

    // 7 consecutive days = 49 prompts, all unique (full week with zero repeats)
    const first7DaysIds: string[] = [];
    for (let i = 0; i < 7; i++) {
      first7DaysIds.push(...getDailyPrompts(formatUtcDate(startMs + i * dayMs)).map((p) => p.id));
    }
    expect(first7DaysIds).toHaveLength(49);
    expect(new Set(first7DaysIds).size).toBe(49);

    // 30 consecutive days: valid sets, no consecutive-day overlap, full bank covered
    const allSeen = new Set<string>();
    let prevIds = new Set<string>();
    for (let i = 0; i < 30; i++) {
      const prompts = getDailyPrompts(formatUtcDate(startMs + i * dayMs));
      const ids = prompts.map((p) => p.id);
      expect(ids).toHaveLength(7);
      expect(new Set(ids).size).toBe(7);
      expect(new Set(prompts.map((p) => p.category)).size).toBe(5);
      for (const id of ids) {
        expect(prevIds.has(id)).toBe(false);
        allSeen.add(id);
      }
      prevIds = new Set(ids);
    }
    expect(allSeen.size).toBe(PROMPTS.length);
  });
});
