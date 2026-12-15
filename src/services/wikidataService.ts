import type { EntityOption, WikidataSpec } from '../types/game';

interface WikidataSearchResult {
  id: string;
  label?: string;
  description?: string;
}

interface WikidataClaim {
  rank?: 'preferred' | 'normal' | 'deprecated';
  mainsnak?: {
    snaktype?: string;
    datavalue?: {
      type?: string;
      value?: unknown;
    };
  };
}

export interface WikidataEntity {
  id: string;
  labels?: Record<string, { value: string }>;
  claims?: Record<string, WikidataClaim[]>;
}

const WIKIDATA_API = 'https://www.wikidata.org/w/api.php';
const CACHE = new Map<string, EntityOption | null>();

function getCacheKey(query: string, spec: WikidataSpec): string {
  return `${query.trim().toLowerCase()}::${spec.propertyId}::${spec.allowedInstanceOf.join(',')}`;
}

export async function searchWikidataEntities(
  query: string,
  limit = 6
): Promise<WikidataSearchResult[]> {
  const clean = query.trim();
  if (!clean) return [];

  const runSearch = async (lang: 'he' | 'en') => {
    const params = new URLSearchParams({
      action: 'wbsearchentities',
      search: clean,
      language: lang,
      uselang: 'he',
      limit: String(limit),
      format: 'json',
      origin: '*',
    });
    const res = await fetch(`${WIKIDATA_API}?${params.toString()}`, {
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { search?: WikidataSearchResult[] };
    return data.search ?? [];
  };

  const heResults = await runSearch('he');
  if (heResults.length > 0) return heResults;

  // Fallback to English search if query contains Latin characters
  if (/[a-zA-Z]/.test(clean)) {
    return runSearch('en');
  }
  return [];
}

export async function fetchWikidataDetails(
  ids: string[]
): Promise<Record<string, WikidataEntity>> {
  if (ids.length === 0) return {};
  const params = new URLSearchParams({
    action: 'wbgetentities',
    ids: ids.join('|'),
    props: 'claims|labels',
    languages: 'he|en',
    format: 'json',
    origin: '*',
  });
  const res = await fetch(`${WIKIDATA_API}?${params.toString()}`, {
    signal: AbortSignal.timeout(4500),
  });
  if (!res.ok) return {};
  const data = (await res.json()) as {
    entities?: Record<string, WikidataEntity>;
  };
  return data.entities ?? {};
}

function getClaimEntityIds(claims: WikidataClaim[] | undefined): string[] {
  if (!claims) return [];
  const ids: string[] = [];
  for (const c of claims) {
    if (c.rank === 'deprecated') continue;
    const val = c.mainsnak?.datavalue?.value as { id?: string } | undefined;
    if (val?.id) ids.push(val.id);
  }
  return ids;
}

function matchesEntityConstraints(
  entity: WikidataEntity,
  spec: WikidataSpec
): boolean {
  const p31Ids = getClaimEntityIds(entity.claims?.P31);
  if (spec.allowedInstanceOf.length > 0) {
    const ok = p31Ids.some((id) => spec.allowedInstanceOf.includes(id));
    if (!ok) return false;
  }

  if (spec.requiredClaims) {
    for (const [propId, allowedValues] of Object.entries(spec.requiredClaims)) {
      const claimIds = getClaimEntityIds(entity.claims?.[propId]);
      const ok = claimIds.some((id) => allowedValues.includes(id));
      if (!ok) return false;
    }
  }

  return true;
}

function sortClaimsByRank(claims: WikidataClaim[]): WikidataClaim[] {
  return [...claims]
    .filter((c) => c.rank !== 'deprecated' && c.mainsnak?.snaktype === 'value')
    .sort((a, b) => {
      const rankScore = (r?: string) => (r === 'preferred' ? 0 : 1);
      return rankScore(a.rank) - rankScore(b.rank);
    });
}

export function extractNumericValue(
  entity: WikidataEntity,
  spec: WikidataSpec
): number | null {
  const propIds = [spec.propertyId, ...(spec.fallbackPropertyIds ?? [])];

  for (const propId of propIds) {
    const rawClaims = entity.claims?.[propId];
    if (!rawClaims || rawClaims.length === 0) continue;

    const claims = sortClaimsByRank(rawClaims);
    for (const claim of claims) {
      const dv = claim.mainsnak?.datavalue;
      if (!dv) continue;

      if (spec.extractType === 'quantity') {
        const val = dv.value as { amount?: string; unit?: string } | undefined;
        if (val?.amount) {
          const num = Number(val.amount);
          if (!Number.isFinite(num)) continue;
          let scaled = num * (spec.scale ?? 1);
          // Handle Wikidata duration stored in seconds (Q11574) when prompt expects minutes
          if (
            propId === 'P2047' &&
            val.unit?.endsWith('/Q11574') &&
            scaled > 300
          ) {
            scaled = scaled / 60;
          }
          return Math.round(scaled * 100) / 100;
        }
      }

      if (spec.extractType === 'year') {
        const val = dv.value as { time?: string } | undefined;
        if (val?.time) {
          const match = val.time.match(/^([+-]?\d{1,6})-/);
          if (match) {
            const year = parseInt(match[1], 10);
            if (Number.isFinite(year)) return year;
          }
        }
      }

      if (spec.extractType === 'latitude') {
        const val = dv.value as { latitude?: number } | undefined;
        if (typeof val?.latitude === 'number' && Number.isFinite(val.latitude)) {
          return Math.round(val.latitude * 100) / 100;
        }
      }
    }
  }

  return null;
}

/**
 * Resolves a player's free-text answer against live Wikidata (Wikipedia's knowledge graph).
 * Uses an in-memory cache and fails gracefully on network errors/timeouts.
 */
export async function resolveAnswerFromWikidata(
  query: string,
  spec: WikidataSpec
): Promise<EntityOption | null> {
  const clean = query.trim();
  if (clean.length < 2) return null;

  const key = getCacheKey(clean, spec);
  if (CACHE.has(key)) {
    return CACHE.get(key) ?? null;
  }

  try {
    const searchResults = await searchWikidataEntities(clean, 6);
    if (searchResults.length === 0) {
      CACHE.set(key, null);
      return null;
    }

    const ids = searchResults.map((r) => r.id);
    const entities = await fetchWikidataDetails(ids);

    for (const id of ids) {
      const entity = entities[id];
      if (!entity) continue;
      if (!matchesEntityConstraints(entity, spec)) continue;

      const value = extractNumericValue(entity, spec);
      if (value === null) continue;

      const label =
        entity.labels?.he?.value ??
        entity.labels?.en?.value ??
        clean;

      const resolved: EntityOption = { name: label, value };
      CACHE.set(key, resolved);
      return resolved;
    }

    CACHE.set(key, null);
    return null;
  } catch {
    return null;
  }
}
