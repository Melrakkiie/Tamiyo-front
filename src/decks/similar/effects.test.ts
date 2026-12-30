import { describe, expect, it } from 'vitest';

import { initialSelection, toggleEffect } from './effects';

const doubler = { name: 'Double les jetons', slug: 'token-doubler', broader: null };
const counters = { name: 'Double les marqueurs', slug: 'counter-doubler', broader: null };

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
