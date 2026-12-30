import { describe, expect, it } from 'vitest';

import { grizzlyBears, solRing } from '../../scryfall/fixtures';
import { deckCard, pendingCard } from '../boardTestHelpers';
import { deckEntries } from '../deckEntries';
import { addition, deckBoardOf, deckBoards, type OwnedLookup } from './addition';

function boardOf(name: string, ...args: Parameters<typeof deckEntries>) {
  return deckBoardOf(name, deckBoards(deckEntries(...args)));
}

function answered(cards: { name: string; card_id: number | null }[]): OwnedLookup {
  return { data: { cards }, isFetching: false, isError: false };
}

describe('addition', () => {
  it('uses the copy the route gave, whatever the printing shown', () => {
    expect(addition(solRing, answered([{ name: 'Sol Ring', card_id: 12 }]))).toEqual({ kind: 'owned', cardId: 12 });
  });

  it('adds the printing shown as pending when the card is not owned', () => {
    expect(addition(solRing, answered([{ name: 'Opt', card_id: 3 }]))).toEqual({
      kind: 'pending',
      card: expect.objectContaining({
        name: 'Sol Ring',
        scryfall_id: solRing.id,
        set_code: solRing.set,
        collector_number: solRing.collector_number,
        foil: false,
        quantity: 1,
      }),
    });
  });

  it('adds a foil-only printing as a foil pending card', () => {
    expect(addition({ ...solRing, finishes: ['foil'] }, answered([]))).toMatchObject({ card: { foil: true } });
  });

  it('never makes an owned card pending when every copy is already in the deck', () => {
    expect(addition(solRing, answered([{ name: 'Sol Ring', card_id: null }]))).toBe('in-deck');
  });

  it('waits for the owned cards, and for their refresh', () => {
    expect(addition(solRing, { data: undefined, isFetching: true, isError: false })).toBe('wait');
    // A refresh in progress: the copy of the previous answer may be used up.
    expect(addition(solRing, { ...answered([{ name: 'Sol Ring', card_id: 12 }]), isFetching: true })).toBe('wait');
    // Offline, the query is paused without an answer.
    expect(addition(solRing, { data: undefined, isFetching: false, isError: false })).toBe('wait');
  });

  it('fails when the owned cards could not be loaded, even with an older answer', () => {
    expect(addition(solRing, { data: undefined, isFetching: false, isError: true })).toBe('failed');
    expect(addition(solRing, { ...answered([]), isError: true })).toBe('failed');
  });
});

describe('deckBoardOf', () => {
  it('finds the board of a card, whatever its printing', () => {
    expect(boardOf('Sol Ring', [deckCard(solRing, { board: 'sideboard', set_code: 'xyz' })])).toBe('sideboard');
  });

  it('counts pending cards', () => {
    expect(boardOf('Sol Ring', [], [pendingCard(solRing, { board: 'considering' })])).toBe('considering');
  });

  it('prefers the main board, then the sideboard', () => {
    const considered = deckCard(solRing, { board: 'considering' });
    const sided = deckCard(solRing, { board: 'sideboard' });
    expect(boardOf('Sol Ring', [considered, sided])).toBe('sideboard');
    expect(boardOf('Sol Ring', [considered, sided, deckCard(solRing)])).toBe('main');
  });

  it.each([
    ['Delver of Secrets // Insectile Aberration', 'Delver of Secrets'],
    ['Delver of Secrets', 'Delver of Secrets // Insectile Aberration'],
    ['Fire // Ice', 'fire / ice'],
  ])('matches %s with a deck card named %s', (name, inDeck) => {
    expect(boardOf(name, [deckCard(solRing, { name: inDeck })])).toBe('main');
  });

  it('does not match two cards that only share a front face', () => {
    expect(boardOf('Fire // Ice', [deckCard(solRing, { name: 'Fire // Brimstone' })])).toBeNull();
  });

  it('tells an absent card from a deck not loaded yet', () => {
    expect(boardOf('Sol Ring', [deckCard(grizzlyBears)])).toBeNull();
    expect(deckBoardOf('Sol Ring', undefined)).toBeUndefined();
  });
});
