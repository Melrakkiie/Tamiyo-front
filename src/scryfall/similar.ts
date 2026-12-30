import type { AdvancedFilters } from '../cards/advancedFilters';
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

export function similarSearch({
  slugs,
  excludeOracleId,
  format,
  identity,
  currency,
  sort,
}: SimilarSearchParams): SimilarSearch {
  const terms = [...slugs.map((slug) => `otag:${slug}`), `-oracleid:${excludeOracleId}`, 'game:paper'];
  const legalIn = format.toLowerCase();
  if (legalFormats.has(legalIn)) {
    terms.push(`f:${legalIn}`);
  }
  if (identity !== null) {
    terms.push(`id<=${identity.toLowerCase() || 'c'}`);
  }
  terms.push(`prefer:${currency ?? 'eur'}-low`);
  const q = terms.join(' ');
  if (sort === 'price' && currency) {
    return { q, order: currency, dir: 'asc' };
  }
  return { q, order: 'edhrec', dir: sort === 'rare' ? 'desc' : 'asc' };
}
