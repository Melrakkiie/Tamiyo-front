import { ActionIcon, Collapse, Group, Indicator, NumberInput, Select } from '@mantine/core';
import { useState } from 'react';

import { AdvancedSearch } from '../../cards/AdvancedSearch';
import { activeFilterCount, type AdvancedFilters } from '../../cards/advancedFilters';
import type { PriceCurrency } from '../../cards/price';
import { FilterIcon } from '../../layout/FilterIcon';
import { useDebouncedDraft } from '../../layout/useDebouncedDraft';
import type { SimilarSort } from '../../scryfall/similar';

export interface SimilarControlsProps {
  sort: SimilarSort;
  onSortChange: (sort: SimilarSort) => void;
  filters: AdvancedFilters;
  onFiltersChange: (changes: Partial<AdvancedFilters>) => void;
  maxPrice: number | null;
  onMaxPriceChange: (maxPrice: number | null) => void;
  onClear: () => void;
  // How many times the filters were cleared, to drop what is still being typed.
  resets: number;
  // null when the user's prices are off: no price sort, no maximum price.
  currency: PriceCurrency | null;
}

const sortOptions: { value: SimilarSort; label: string }[] = [
  { value: 'popular', label: 'Popularité' },
  { value: 'price', label: 'Prix' },
  { value: 'rare', label: 'Moins connues d’abord' },
];

export function SimilarControls({
  sort,
  onSortChange,
  filters,
  onFiltersChange,
  maxPrice,
  onMaxPriceChange,
  onClear,
  resets,
  currency,
}: SimilarControlsProps) {
  const [open, setOpen] = useState(false);
  const active = activeFilterCount(filters, false) + (currency && maxPrice !== null ? 1 : 0);

  return (
    <>
      <Group gap="xs" justify="flex-end" wrap="nowrap">
        <Select
          aria-label="Trier par"
          data={currency ? sortOptions : sortOptions.filter((option) => option.value !== 'price')}
          value={sort}
          onChange={(next) => next && onSortChange(next as SimilarSort)}
          allowDeselect={false}
          w={230}
        />
        <Indicator label={active} size={16} disabled={active === 0} offset={4}>
          <ActionIcon
            variant={open ? 'filled' : 'default'}
            size={36}
            onClick={() => setOpen((shown) => !shown)}
            aria-label="Filtres"
            aria-expanded={open}
            title="Filtres"
          >
            <FilterIcon />
          </ActionIcon>
        </Indicator>
      </Group>
      <Collapse in={open}>
        <AdvancedSearch
          filters={filters}
          showStorage={false}
          collectionFields={false}
          onChange={onFiltersChange}
          onReset={onClear}
          resets={resets}
        >
          {currency && (
            <MaxPriceInput currency={currency} value={maxPrice} onChange={onMaxPriceChange} resets={resets} />
          )}
        </AdvancedSearch>
      </Collapse>
    </>
  );
}

// Debounced like the subtype: a price typed digit by digit is one search.
function MaxPriceInput({
  currency,
  value,
  onChange,
  resets,
}: {
  currency: PriceCurrency;
  value: number | null;
  onChange: (value: number | null) => void;
  resets: number;
}) {
  const [typed, setTyped] = useDebouncedDraft(value, onChange, {
    delay: 500,
    parse: (draft: number | string) => (draft === '' ? null : Number(draft)),
    format: (price): number | string => price ?? '',
    resets,
  });

  return (
    <NumberInput
      label="Prix maximum"
      placeholder="Aucun"
      suffix={currency === 'eur' ? ' €' : ' $'}
      min={0}
      allowNegative={false}
      decimalScale={2}
      decimalSeparator=","
      allowedDecimalSeparators={[',', '.']}
      hideControls
      value={typed}
      onChange={setTyped}
    />
  );
}
