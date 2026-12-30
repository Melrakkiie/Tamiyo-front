import { describe, expect, it } from 'vitest';

import { grizzlyBears, solRing } from '../../scryfall/fixtures';
import { deckCard, pendingCard } from '../boardTestHelpers';
import { deckEntries } from '../deckEntries';
import { deckBoardOf } from './addition';

describe('deckBoardOf', () => {
  it('finds the board of a card, whatever its printing', () => {
    const entries = deckEntries([deckCard(solRing, { board: 'sideboard', set_code: 'xyz' })]);
    expect(deckBoardOf('Sol Ring', entries)).toBe('sideboard');
  });

  it('counts pending cards', () => {
    const entries = deckEntries([], [pendingCard(solRing, { board: 'considering' })]);
    expect(deckBoardOf('Sol Ring', entries)).toBe('considering');
  });

  it('prefers the main board, then the sideboard', () => {
    const considered = deckCard(solRing, { board: 'considering' });
    const sided = deckCard(solRing, { board: 'sideboard' });
    expect(deckBoardOf('Sol Ring', deckEntries([considered, sided]))).toBe('sideboard');
    expect(deckBoardOf('Sol Ring', deckEntries([considered, sided, deckCard(solRing)]))).toBe('main');
  });

  it.each([
    ['Delver of Secrets // Insectile Aberration', 'Delver of Secrets'],
    ['Delver of Secrets', 'Delver of Secrets // Insectile Aberration'],
    ['Fire // Ice', 'fire / ice'],
  ])('matches %s with a deck card named %s', (name, inDeck) => {
    expect(deckBoardOf(name, deckEntries([deckCard(solRing, { name: inDeck })]))).toBe('main');
  });

  it('tells an absent card from a deck not loaded yet', () => {
    expect(deckBoardOf('Sol Ring', deckEntries([deckCard(grizzlyBears)]))).toBeNull();
    expect(deckBoardOf('Sol Ring', undefined)).toBeUndefined();
  });
});
