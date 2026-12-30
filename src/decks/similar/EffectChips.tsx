import { Anchor, Chip, Group, Stack } from '@mantine/core';

import { effectLabel, type EffectSelection, toggleEffect, widen } from './effects';

interface EffectChipsProps {
  selection: EffectSelection;
  // The chips are the card's raw Tagger tags, not listed effects.
  raw: boolean;
  onChange: (selection: EffectSelection) => void;
}

export function EffectChips({ selection, raw, onChange }: EffectChipsProps) {
  return (
    <Stack gap={6} align="flex-start">
      <Group gap="xs" role="group" aria-label="Effets">
        {selection.chips.map((effect) => (
          <Chip
            key={effect.slug}
            size="sm"
            variant="outline"
            checked={selection.selected.includes(effect.slug)}
            onChange={() => onChange({ ...selection, selected: toggleEffect(selection.selected, effect.slug) })}
          >
            {effectLabel(effect.name, raw)}
          </Chip>
        ))}
      </Group>
      {selection.chips.map(
        (effect) =>
          effect.broader &&
          selection.selected.includes(effect.slug) && (
            <Anchor
              key={effect.slug}
              component="button"
              type="button"
              size="sm"
              c="dimmed"
              ta="left"
              onClick={() => onChange(widen(selection, effect.slug))}
            >
              Élargir à : {effect.broader.name}
            </Anchor>
          ),
      )}
    </Stack>
  );
}
