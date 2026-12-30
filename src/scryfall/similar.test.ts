import { describe, expect, it } from 'vitest';

import { type AdvancedFilters, parseAdvancedFilters } from '../cards/advancedFilters';
import { similarSearch, type SimilarSearchParams } from './similar';

const BASE = 'otag:token-doubler -oracleid:abc game:paper';

const params: SimilarSearchParams = {
  slugs: ['token-doubler'],
  excludeOracleId: 'abc',
  format: '',
  identity: null,
  currency: 'eur',
  sort: 'popular',
  filters: parseAdvancedFilters(new URLSearchParams()),
  maxPrice: null,
};

const query = (changes: Partial<SimilarSearchParams>) => similarSearch({ ...params, ...changes }).q;

describe('similarSearch', () => {
  it('searches one effect, without the starting card, in paper, most played first', () => {
    expect(similarSearch(params)).toEqual({ q: `${BASE} prefer:eur-low`, order: 'edhrec', dir: 'asc' });
  });

  it('requires every selected effect', () => {
    expect(query({ slugs: ['token-doubler', 'counter-doubler'] })).toBe(
      'otag:token-doubler otag:counter-doubler -oracleid:abc game:paper prefer:eur-low',
    );
  });

  it.each([
    ['a commander', 'G', 'id<=g'],
    ['a commander and partner', 'WUG', 'id<=wug'],
    ['a colorless commander', '', 'id<=c'],
  ])('stays within the identity of %s', (_, identity, term) => {
    expect(query({ identity })).toBe(`${BASE} ${term} prefer:eur-low`);
  });

  it('has no colour restriction without a commander', () => {
    expect(query({ identity: null })).not.toMatch(/(^| )id[<=>:]/);
  });

  it.each([
    ['eur', 'prefer:eur-low'],
    ['usd', 'prefer:usd-low'],
  ] as const)('shows the cheapest printing in %s', (currency, term) => {
    expect(query({ currency })).toBe(`${BASE} ${term}`);
  });

  it.each([
    ['commander', 'f:commander'],
    ['Modern', 'f:modern'],
  ])('keeps cards legal in %s', (format, term) => {
    expect(query({ format })).toBe(`${BASE} ${term} prefer:eur-low`);
  });

  it.each([
    ['popular', 'eur', 'edhrec', 'asc'],
    ['popular', 'usd', 'edhrec', 'asc'],
    ['rare', 'eur', 'edhrec', 'desc'],
    ['rare', 'usd', 'edhrec', 'desc'],
    ['price', 'eur', 'eur', 'asc'],
    ['price', 'usd', 'usd', 'asc'],
    ['price', null, 'edhrec', 'asc'],
  ] as const)('sorts by %s with %s prices', (sort, currency, order, dir) => {
    expect(similarSearch({ ...params, sort, currency })).toMatchObject({ order, dir });
  });

  it('shows the cheapest printing in euros with prices off', () => {
    expect(query({ currency: null })).toBe(`${BASE} prefer:eur-low`);
  });

  it.each([
    [0, 'eur', 'eur<=0'],
    [2.5, 'eur', 'eur<=2.5'],
    [10, 'usd', 'usd<=10'],
  ] as const)('keeps cards up to %s %s', (maxPrice, currency, term) => {
    expect(query({ maxPrice, currency })).toBe(`${BASE} ${term} prefer:${currency}-low`);
  });

  it('has no maximum price with prices off', () => {
    expect(query({ maxPrice: 5, currency: null })).toBe(`${BASE} prefer:eur-low`);
  });

  const filtered = (changes: Partial<AdvancedFilters>) => query({ filters: { ...params.filters, ...changes } });

  it.each([
    ['exactly', { colors: 'WU', colorMode: 'exact' }, 'c=wu'],
    ['at least', { colors: 'G', colorMode: 'include' }, 'c>=g'],
    ['at most', { colors: 'WG', colorMode: 'within' }, 'c<=wg'],
    ['colorless', { colors: 'C', colorMode: 'include' }, 'c=c'],
    ['two colours', { colorCount: 2 }, 'c=2'],
    ['no colour', { colorCount: 0 }, 'c=0'],
    ['mana value 0', { manaValue: 0 }, 'mv=0'],
    ['mana value under 3', { manaValue: 3, manaValueOp: 'lt' }, 'mv<3'],
    ['power 0', { power: 0 }, 'pow=0'],
    ['power of at least 4', { power: 4, powerOp: 'gte' }, 'pow>=4'],
    ['toughness 0', { toughness: 0, toughnessOp: 'lte' }, 'tou<=0'],
    ['toughness over 2', { toughness: 2, toughnessOp: 'gt' }, 'tou>2'],
    ['a type', { type: 'Creature' }, 't:creature'],
    ['a subtype', { subtype: 'Elf' }, 't:"Elf"'],
    ['a two-word subtype', { subtype: "Urza's Power-Plant" }, `t:"Urza's Power-Plant"`],
  ] as const)('filters on %s', (_, changes, term) => {
    expect(filtered(changes)).toBe(`${BASE} ${term} prefer:eur-low`);
  });

  it('keeps a typed subtype inside its term', () => {
    expect(filtered({ subtype: 'elf" or t:\\"goblin' })).toBe(`${BASE} t:"elf or t:goblin" prefer:eur-low`);
    expect(filtered({ subtype: '"' })).toBe(`${BASE} prefer:eur-low`);
  });

  it('applies the colour filter and the commander identity together', () => {
    expect(query({ identity: 'WUG', filters: { ...params.filters, colors: 'G' } })).toBe(
      `${BASE} id<=wug c=g prefer:eur-low`,
    );
  });

  it('ignores the collection-only filters', () => {
    expect(filtered({ identity: 'G', foil: true, legalIn: 'modern', storageType: 'binder', storageId: 3 })).toBe(
      `${BASE} prefer:eur-low`,
    );
  });

  it('ignores a format Scryfall does not know', () => {
    expect(query({ format: 'cube maison' })).toBe(`${BASE} prefer:eur-low`);
  });
});
