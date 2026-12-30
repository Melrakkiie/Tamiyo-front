import { type AdvancedFilters, COLORLESS, type ColorMode, type ComparisonOp } from '../cards/advancedFilters';
import type { PriceCurrency } from '../cards/price';
import { legalFormats } from './query';

export type SimilarSort = 'popular' | 'price' | 'rare';

export interface SimilarSearchParams {
  slugs: string[];
  excludeOracleId: string;
  format: string;
  // The commanders' colour identity ('' is colorless), null for a deck without a commander.
  identity: string | null;
  // null when the user's prices are off: no price sort, no maximum price.
  currency: PriceCurrency | null;
  sort: SimilarSort;
  filters: AdvancedFilters;
  maxPrice: number | null;
}

export interface SimilarSearch {
  q: string;
  order: 'edhrec' | 'eur' | 'usd';
  dir: 'asc' | 'desc';
}

const comparisons: Record<ComparisonOp, string> = { eq: '=', lt: '<', lte: '<=', gt: '>', gte: '>=' };
const colorModes: Record<ColorMode, string> = { exact: '=', include: '>=', within: '<=' };

// The collection-only filters (identity, foil, legality, storage) have no control here.
function filterTerms(filters: AdvancedFilters) {
  const { colors, colorMode, colorCount, type } = filters;
  const terms: string[] = [];
  if (colors) {
    terms.push(`c${colors === COLORLESS ? '=' : colorModes[colorMode]}${colors.toLowerCase()}`);
  }
  if (colorCount !== null) {
    terms.push(`c=${colorCount}`);
  }
  for (const [keyword, value, op] of [
    ['mv', filters.manaValue, filters.manaValueOp],
    ['pow', filters.power, filters.powerOp],
    ['tou', filters.toughness, filters.toughnessOp],
  ] as const) {
    if (value !== null) {
      terms.push(`${keyword}${comparisons[op]}${value}`);
    }
  }
  if (type) {
    terms.push(`t:${type.toLowerCase()}`);
  }
  // Free text: without quotes and backslashes it cannot leave its quoted term.
  const subtype = filters.subtype.replace(/["\\]/g, '').trim();
  if (subtype) {
    terms.push(`t:"${subtype}"`);
  }
  return terms;
}

export function similarSearch({
  slugs,
  excludeOracleId,
  format,
  identity,
  currency,
  sort,
  filters,
  maxPrice,
}: SimilarSearchParams): SimilarSearch {
  const terms = [...slugs.map((slug) => `otag:${slug}`), `-oracleid:${excludeOracleId}`, 'game:paper'];
  const legalIn = format.toLowerCase();
  if (legalFormats.has(legalIn)) {
    terms.push(`f:${legalIn}`);
  }
  if (identity !== null) {
    terms.push(`id<=${identity.toLowerCase() || 'c'}`);
  }
  terms.push(...filterTerms(filters));
  if (maxPrice !== null && currency) {
    terms.push(`${currency}<=${maxPrice}`);
  }
  terms.push(`prefer:${currency ?? 'eur'}-low`);
  const q = terms.join(' ');
  if (sort === 'price' && currency) {
    return { q, order: currency, dir: 'asc' };
  }
  return { q, order: 'edhrec', dir: sort === 'rare' ? 'desc' : 'asc' };
}
