import { describe, expect, it } from 'vitest';

import { parseAdvancedFilters } from '../cards/advancedFilters';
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

  it('ignores a format Scryfall does not know', () => {
    expect(query({ format: 'cube maison' })).toBe(`${BASE} prefer:eur-low`);
  });
});
