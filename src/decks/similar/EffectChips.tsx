import { Chip, Group } from '@mantine/core';

import { type EffectSelection, toggleEffect } from './effects';

interface EffectChipsProps {
  selection: EffectSelection;
  // The chips are the card's raw Tagger tags, not listed effects.
  raw: boolean;
  onChange: (selection: EffectSelection) => void;
}

export function EffectChips({ selection, onChange }: EffectChipsProps) {
  return (
    <Group gap="xs" role="group" aria-label="Effets">
      {selection.chips.map((effect) => (
        <Chip
          key={effect.slug}
          size="sm"
          variant="outline"
          checked={selection.selected.includes(effect.slug)}
          onChange={() => onChange({ ...selection, selected: toggleEffect(selection.selected, effect.slug) })}
        >
          {effect.name}
        </Chip>
      ))}
    </Group>
  );
}
