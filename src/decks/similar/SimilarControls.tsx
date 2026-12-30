import { ActionIcon, Collapse, Group, Indicator, NumberInput, Select } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { useEffect, useState } from 'react';

import { AdvancedSearch } from '../../cards/AdvancedSearch';
import { activeFilterCount, type AdvancedFilters } from '../../cards/advancedFilters';
import type { PriceCurrency } from '../../cards/price';
import { FilterIcon } from '../../layout/FilterIcon';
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
        >
          {currency && <MaxPriceInput currency={currency} value={maxPrice} onChange={onMaxPriceChange} />}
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
}: {
  currency: PriceCurrency;
  value: number | null;
  onChange: (value: number | null) => void;
}) {
  // The input's own value, so that "2," survives while the decimals are being typed.
  const [typed, setTyped] = useState<number | string>(value ?? '');
  const [debounced] = useDebouncedValue(typed, 500);
  const parsed = (input: number | string) => (input === '' ? null : Number(input));

  useEffect(() => {
    if (parsed(debounced) !== value) {
      onChange(parsed(debounced));
    }
  }, [debounced]);

  useEffect(() => {
    setTyped((current) => (parsed(current) === value ? current : (value ?? '')));
  }, [value]);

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
