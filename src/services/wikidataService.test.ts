import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  extractNumericValue,
  resolveAnswerFromWikidata,
  type WikidataEntity,
} from './wikidataService';
import type { WikidataSpec } from '../types/game';

describe('wikidataService', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('extracts quantity with scale and prefers preferred rank', () => {
    const entity: WikidataEntity = {
      id: 'Q801',
      claims: {
        P1082: [
          {
            rank: 'normal',
            mainsnak: {
              snaktype: 'value',
              datavalue: { type: 'quantity', value: { amount: '+8500000' } },
            },
          },
          {
            rank: 'preferred',
            mainsnak: {
              snaktype: 'value',
              datavalue: { type: 'quantity', value: { amount: '+9800000' } },
            },
          },
        ],
      },
    };

    const spec: WikidataSpec = {
      allowedInstanceOf: ['Q6256'],
      propertyId: 'P1082',
      extractType: 'quantity',
      scale: 1e-6,
    };

    expect(extractNumericValue(entity, spec)).toBe(9.8);
  });

  it('extracts positive and BCE years from time claims', () => {
    const spec: WikidataSpec = {
      allowedInstanceOf: ['Q1190554'],
      propertyId: 'P585',
      fallbackPropertyIds: ['P580'],
      extractType: 'year',
    };

    const modern: WikidataEntity = {
      id: 'Q1',
      claims: {
        P585: [
          {
            rank: 'normal',
            mainsnak: {
              snaktype: 'value',
              datavalue: { type: 'time', value: { time: '+1999-03-31T00:00:00Z' } },
            },
          },
        ],
      },
    };
    expect(extractNumericValue(modern, spec)).toBe(1999);

    const bceFallback: WikidataEntity = {
      id: 'Q2',
      claims: {
        P580: [
          {
            rank: 'normal',
            mainsnak: {
              snaktype: 'value',
              datavalue: { type: 'time', value: { time: '-0330-00-00T00:00:00Z' } },
            },
          },
        ],
      },
    };
    expect(extractNumericValue(bceFallback, spec)).toBe(-330);
  });

  it('extracts latitude from coordinate claims', () => {
    const entity: WikidataEntity = {
      id: 'Q1218',
      claims: {
        P625: [
          {
            rank: 'normal',
            mainsnak: {
              snaktype: 'value',
              datavalue: {
                type: 'globecoordinate',
                value: { latitude: 31.7683, longitude: 35.2137 },
              },
            },
          },
        ],
      },
    };

    const spec: WikidataSpec = {
      allowedInstanceOf: ['Q515'],
      propertyId: 'P625',
      extractType: 'latitude',
    };

    expect(extractNumericValue(entity, spec)).toBe(31.77);
  });

  it('resolves entity via mocked Wikidata API and filters by P31', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          search: [{ id: 'Q999', label: 'סרט לא קשור' }, { id: 'Q172241', label: 'לה לה לנד' }],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          entities: {
            Q999: {
              id: 'Q999',
              labels: { he: { value: 'ספר כלשהו' } },
              claims: {
                P31: [{ mainsnak: { datavalue: { value: { id: 'Q7725634' } } } }],
                P577: [{ mainsnak: { snaktype: 'value', datavalue: { value: { time: '+1990-01-01T00:00:00Z' } } } }],
              },
            },
            Q172241: {
              id: 'Q172241',
              labels: { he: { value: 'שמש נצחית' } },
              claims: {
                P31: [{ mainsnak: { datavalue: { value: { id: 'Q11424' } } } }],
                P577: [{ mainsnak: { snaktype: 'value', datavalue: { value: { time: '+2004-03-19T00:00:00Z' } } } }],
              },
            },
          },
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    const spec: WikidataSpec = {
      allowedInstanceOf: ['Q11424'],
      propertyId: 'P577',
      extractType: 'year',
    };

    const result = await resolveAnswerFromWikidata('שמש נצחית', spec);
    expect(result).toEqual({ name: 'שמש נצחית', value: 2004 });
  });
});
