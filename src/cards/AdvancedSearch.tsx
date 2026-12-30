import {
  Button,
  Chip,
  Group,
  Input,
  NumberInput,
  Paper,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { type ReactNode, useEffect, useState } from 'react';

import { COMMON_FORMATS } from '../decks/api';
import { withSymbols } from '../scryfall/manaSymbols';
import { useStorageOptions, useStorageTypes } from '../storages/api';
import { StorageFieldLabel } from '../storages/StorageLabel';
import { type AdvancedFilters, COLORLESS, type ColorMode, type ComparisonOp, type TypeFilter } from './advancedFilters';
import { typeLabels } from './grouping';

const colorLetters = ['W', 'U', 'B', 'R', 'G'];

export const colorModes: { value: ColorMode; label: string }[] = [
  { value: 'exact', label: 'Exactement' },
  { value: 'include', label: 'Au moins' },
  { value: 'within', label: 'Au plus' },
];

const comparisonOps: { value: ComparisonOp; label: string }[] = [
  { value: 'eq', label: '=' },
  { value: 'lt', label: '<' },
  { value: 'lte', label: '≤' },
  { value: 'gt', label: '>' },
  { value: 'gte', label: '≥' },
];

export const typeOptions: { value: TypeFilter; label: string }[] = (
  ['Creature', 'Planeswalker', 'Battle', 'Instant', 'Sorcery', 'Artifact', 'Enchantment', 'Land'] as TypeFilter[]
).map((type) => ({ value: type, label: typeLabels[type] }));

const formatOptions = COMMON_FORMATS.map((format) => ({
  value: format,
  label: format.charAt(0).toUpperCase() + format.slice(1),
}));

const colorCountOptions = ['0', '1', '2', '3', '4', '5'].map((count) => ({
  value: count,
  label: count === '0' ? 'Incolore (0)' : count,
}));

const foilOptions = [
  { value: 'all', label: 'Toutes' },
  { value: 'foil', label: 'Foil' },
  { value: 'nonfoil', label: 'Non foil' },
];

interface AdvancedSearchProps {
  filters: AdvancedFilters;
  showStorage: boolean;
  onChange: (changes: Partial<AdvancedFilters>) => void;
  onReset: () => void;
  // false outside the collection: no commander colours, legality nor foil.
  collectionFields?: boolean;
  // Extra fields, at the end of the grid.
  children?: ReactNode;
}

export function ColorChips({
  value,
  onChange,
  withColorless,
}: {
  value: string;
  onChange: (value: string) => void;
  withColorless: boolean;
}) {
  const selected = value === COLORLESS ? [COLORLESS] : [...value];

  function change(next: string[]) {
    const added = next.find((letter) => !selected.includes(letter));
    if (added === COLORLESS) {
      onChange(COLORLESS);
      return;
    }
    onChange(colorLetters.filter((letter) => next.includes(letter)).join(''));
  }

  return (
    <Chip.Group multiple value={selected} onChange={change}>
      <Group gap={6}>
        {colorLetters.map((letter) => (
          <Chip key={letter} value={letter} size="sm" variant="outline">
            {withSymbols(`{${letter}}`)}
          </Chip>
        ))}
        {withColorless && (
          <Chip value={COLORLESS} size="sm" variant="outline">
            {withSymbols('{C}')}
          </Chip>
        )}
      </Group>
    </Chip.Group>
  );
}

export function ComparisonInput({
  label,
  placeholder,
  op,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  placeholder: string;
  op: ComparisonOp;
  value: number | null;
  min: number;
  max: number;
  onChange: (op: ComparisonOp, value: number | null) => void;
}) {
  return (
    <Input.Wrapper label={label}>
      <Group gap="xs" wrap="nowrap" mt={4}>
        <Select
          data={comparisonOps}
          value={op}
          onChange={(next) => next && onChange(next as ComparisonOp, value)}
          allowDeselect={false}
          w={80}
          aria-label="Comparaison"
        />
        <NumberInput
          placeholder={placeholder}
          min={min}
          max={max}
          allowDecimal={false}
          allowNegative={min < 0}
          value={value ?? ''}
          onChange={(next) => onChange(op, typeof next === 'number' ? next : null)}
          aria-label={label}
          style={{ flex: 1 }}
        />
      </Group>
    </Input.Wrapper>
  );
}

export function AdvancedSearch({
  filters,
  showStorage,
  onChange,
  onReset,
  collectionFields = true,
  children,
}: AdvancedSearchProps) {
  const storageOptions = useStorageOptions();
  const storageTypes = useStorageTypes();
  const [subtype, setSubtype] = useState(filters.subtype);
  const [debouncedSubtype] = useDebouncedValue(subtype.trim(), 300);

  useEffect(() => {
    if (debouncedSubtype !== filters.subtype) {
      onChange({ subtype: debouncedSubtype });
    }
  }, [debouncedSubtype]);

  useEffect(() => {
    setSubtype((current) => (current.trim() === filters.subtype ? current : filters.subtype));
  }, [filters.subtype]);

  return (
    <Paper withBorder radius="md" p="md">
      <Stack gap="md">
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md" verticalSpacing="md">
          <Input.Wrapper label="Couleurs">
            <Stack gap={6} mt={4}>
              <ColorChips value={filters.colors} onChange={(colors) => onChange({ colors })} withColorless />
              {filters.colors !== '' && filters.colors !== COLORLESS && (
                <SegmentedControl
                  size="xs"
                  data={colorModes}
                  value={filters.colorMode}
                  onChange={(value) => onChange({ colorMode: value as ColorMode })}
                />
              )}
            </Stack>
          </Input.Wrapper>

          {collectionFields && (
            <Input.Wrapper label="Couleurs du commandant" description="Cartes jouables avec ce commandant">
              <Stack gap={6} mt={4}>
                <ColorChips
                  value={filters.identity}
                  onChange={(identity) => onChange({ identity })}
                  withColorless={false}
                />
              </Stack>
            </Input.Wrapper>
          )}

          <ComparisonInput
            label="Coût de mana"
            placeholder="Tous"
            op={filters.manaValueOp}
            value={filters.manaValue}
            min={0}
            max={20}
            onChange={(manaValueOp, manaValue) => onChange({ manaValueOp, manaValue })}
          />

          <ComparisonInput
            label="Force"
            placeholder="Toutes"
            op={filters.powerOp}
            value={filters.power}
            min={-20}
            max={99}
            onChange={(powerOp, power) => onChange({ powerOp, power })}
          />

          <ComparisonInput
            label="Endurance"
            placeholder="Toutes"
            op={filters.toughnessOp}
            value={filters.toughness}
            min={-20}
            max={99}
            onChange={(toughnessOp, toughness) => onChange({ toughnessOp, toughness })}
          />

          <Select
            label="Type"
            placeholder="Tous les types"
            data={typeOptions}
            value={filters.type}
            onChange={(value) => onChange({ type: (value as TypeFilter | null) ?? null })}
            clearable
          />

          <TextInput
            label="Sous-type"
            placeholder="Elf, Vehicle, Equipment…"
            value={subtype}
            onChange={(event) => setSubtype(event.currentTarget.value)}
            maxLength={50}
          />

          {collectionFields && (
            <Select
              label="Légale en"
              placeholder="Tous les formats"
              data={formatOptions}
              value={filters.legalIn}
              onChange={(value) => onChange({ legalIn: value })}
              clearable
              searchable
            />
          )}

          <Select
            label="Nombre de couleurs"
            placeholder="Peu importe"
            data={colorCountOptions}
            value={filters.colorCount === null ? null : String(filters.colorCount)}
            onChange={(value) => onChange({ colorCount: value === null ? null : Number(value) })}
            clearable
          />

          {collectionFields && (
            <Input.Wrapper label="Foil">
              <div>
                <SegmentedControl
                  mt={4}
                  data={foilOptions}
                  value={filters.foil === null ? 'all' : filters.foil ? 'foil' : 'nonfoil'}
                  onChange={(value) => onChange({ foil: value === 'all' ? null : value === 'foil' })}
                />
              </div>
            </Input.Wrapper>
          )}

          {showStorage && (
            <Select
              label="Type de rangement"
              placeholder="Tous les types"
              data={storageTypes}
              value={filters.storageType}
              onChange={(value) => onChange({ storageType: value })}
              clearable
            />
          )}

          {showStorage && (
            <Select
              label={<StorageFieldLabel>Rangement</StorageFieldLabel>}
              placeholder="Tous les rangements"
              data={storageOptions}
              value={filters.storageId === null ? null : String(filters.storageId)}
              onChange={(value) => onChange({ storageId: value === null ? null : Number(value) })}
              clearable
              searchable
            />
          )}

          {children}
        </SimpleGrid>

        <Group justify="space-between" align="center">
          <Text size="xs" c="dimmed">
            Le sous-type se cherche en anglais, comme sur les cartes.
            {collectionFields &&
              ' Une carte ajoutée il y a moins de quelques minutes peut encore manquer aux recherches par type, sous-type, format, force ou endurance.'}
          </Text>
          <Button variant="subtle" size="xs" onClick={onReset}>
            Réinitialiser les filtres
          </Button>
        </Group>
      </Stack>
    </Paper>
  );
}
