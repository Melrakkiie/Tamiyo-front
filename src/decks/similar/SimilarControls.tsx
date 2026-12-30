import type { AdvancedFilters } from '../../cards/advancedFilters';
import type { PriceCurrency } from '../../cards/price';
import type { SimilarSort } from '../../scryfall/similar';

export interface SimilarControlsProps {
  sort: SimilarSort;
  onSortChange: (sort: SimilarSort) => void;
  filters: AdvancedFilters;
  onFiltersChange: (changes: Partial<AdvancedFilters>) => void;
  maxPrice: number | null;
  onMaxPriceChange: (maxPrice: number | null) => void;
  onClear: () => void;
  // null when the user's prices are off: no price sort, no maximum price.
  currency: PriceCurrency | null;
}

// Sort and filters of the similar cards, to be filled by Tamiyo-front#121.
export const SimilarControls: (props: SimilarControlsProps) => null = () => null;
