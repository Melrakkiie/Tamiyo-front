import type { CardEffect } from '../../api/types';

// The chips shown and the slugs selected among them, never none when there are chips.
export interface EffectSelection {
  chips: CardEffect[];
  selected: string[];
}

export function initialSelection(effects: CardEffect[]): EffectSelection {
  return { chips: effects, selected: effects.slice(0, 1).map((effect) => effect.slug) };
}

// A raw tag's name is Tagger's label, often the hyphenated slug.
export function effectLabel(name: string, raw: boolean): string {
  return raw ? name.replaceAll('-', ' ') : name;
}

// Puts the broader effect in the place of the chip `slug`, or drops that chip when the broader
// one is already shown.
export function widen({ chips, selected }: EffectSelection, slug: string): EffectSelection {
  const broader = chips.find((chip) => chip.slug === slug)?.broader;
  if (!broader) {
    return { chips, selected };
  }
  const shown = chips.some((chip) => chip.slug === broader.slug);
  return {
    chips: chips.flatMap((chip) => (chip.slug !== slug ? [chip] : shown ? [] : [{ ...broader, broader: null }])),
    selected: [...new Set(selected.map((other) => (other === slug ? broader.slug : other)))],
  };
}

export function toggleEffect(selected: string[], slug: string): string[] {
  if (!selected.includes(slug)) {
    return [...selected, slug];
  }
  return selected.length > 1 ? selected.filter((other) => other !== slug) : selected;
}
