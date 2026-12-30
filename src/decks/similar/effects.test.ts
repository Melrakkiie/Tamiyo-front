import { describe, expect, it } from 'vitest';

import { effectLabel, initialSelection, toggleEffect, widen } from './effects';

const doubler = { name: 'Double les jetons', slug: 'token-doubler', broader: null };
const counters = { name: 'Double les marqueurs', slug: 'counter-doubler', broader: null };
const treasures = {
  name: 'Trésors en continu',
  slug: 'repeatable-treasures',
  broader: { name: 'Crée des jetons', slug: 'token-generator' },
};

describe('effectLabel', () => {
  it('reads a raw Tagger name with spaces', () => {
    expect(effectLabel('hate-typal-god', true)).toBe('hate typal god');
  });

  it('leaves a listed effect name as written', () => {
    expect(effectLabel('Anti-jetons', false)).toBe('Anti-jetons');
  });
});

describe('widen', () => {
  it('replaces the chip in place with the broader effect, selected and not widenable', () => {
    const selection = { chips: [treasures, counters], selected: ['repeatable-treasures', 'counter-doubler'] };
    expect(widen(selection, 'repeatable-treasures')).toEqual({
      chips: [{ name: 'Crée des jetons', slug: 'token-generator', broader: null }, counters],
      selected: ['token-generator', 'counter-doubler'],
    });
  });

  it('keeps the chip already shown for the broader effect, selected, without a duplicate', () => {
    const generator = { name: 'Crée des jetons', slug: 'token-generator', broader: null };
    const selection = { chips: [treasures, generator], selected: ['repeatable-treasures'] };
    expect(widen(selection, 'repeatable-treasures')).toEqual({ chips: [generator], selected: ['token-generator'] });
    const both = { chips: [treasures, generator], selected: ['repeatable-treasures', 'token-generator'] };
    expect(widen(both, 'repeatable-treasures')).toEqual({ chips: [generator], selected: ['token-generator'] });
  });
});

describe('initialSelection', () => {
  it('shows every effect with the first one selected', () => {
    expect(initialSelection([doubler, counters])).toEqual({
      chips: [doubler, counters],
      selected: ['token-doubler'],
    });
  });

  it('selects nothing when the card has no effect', () => {
    expect(initialSelection([])).toEqual({ chips: [], selected: [] });
  });
});

describe('toggleEffect', () => {
  it('adds an effect', () => {
    expect(toggleEffect(['token-doubler'], 'counter-doubler')).toEqual(['token-doubler', 'counter-doubler']);
  });

  it('removes a selected effect', () => {
    expect(toggleEffect(['token-doubler', 'counter-doubler'], 'token-doubler')).toEqual(['counter-doubler']);
  });

  it('keeps the last selected effect', () => {
    expect(toggleEffect(['token-doubler'], 'token-doubler')).toEqual(['token-doubler']);
  });
});
