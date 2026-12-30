import type { CardEffect } from '../../api/types';

// The chips shown and the slugs selected among them, never none when there are chips.
export interface EffectSelection {
  chips: CardEffect[];
  selected: string[];
}

export function initialSelection(effects: CardEffect[]): EffectSelection {
  return { chips: effects, selected: effects.slice(0, 1).map((effect) => effect.slug) };
}

export function toggleEffect(selected: string[], slug: string): string[] {
  if (!selected.includes(slug)) {
    return [...selected, slug];
  }
  return selected.length > 1 ? selected.filter((other) => other !== slug) : selected;
}
