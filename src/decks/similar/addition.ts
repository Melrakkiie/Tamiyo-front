import type { AddPendingCardInput, DeckBoard, OwnedCards } from '../../api/types';
import type { ScryfallCard } from '../../scryfall/client';
import { foilFor, printingDetails } from '../../scryfall/printing';
import { BOARDS } from '../boards';
import { cardNameKey, type DeckEntry } from '../deckEntries';

export interface OwnedLookup {
  data: OwnedCards | undefined;
  isFetching: boolean;
  isError: boolean;
}

export type Addition =
  | { kind: 'owned'; cardId: number }
  // The board is the button's to choose.
  | { kind: 'pending'; card: Omit<AddPendingCardInput, 'board'> }
  // Owned, but every copy is already in this deck.
  | 'in-deck'
  | 'wait'
  | 'failed';

// An owned card never becomes a pending one: without a fresh answer, nothing is added.
export function addition(printing: ScryfallCard, owned: OwnedLookup): Addition {
  if (owned.isFetching) {
    return 'wait';
  }
  if (owned.isError) {
    return 'failed';
  }
  if (!owned.data) {
    return 'wait';
  }
  const mine = owned.data.cards.find((card) => card.name === printing.name);
  if (mine) {
    return mine.card_id === null ? 'in-deck' : { kind: 'owned', cardId: mine.card_id };
  }
  return {
    kind: 'pending',
    card: { ...printingDetails(printing), foil: foilFor(printing, false), proxy: false, quantity: 1 },
  };
}

function sameCard(name: string, other: string) {
  const [a, b] = [cardNameKey(name), cardNameKey(other)];
  const front = (key: string) => key.split(' / ')[0];
  return a === b || front(a) === b || a === front(b);
}

// null when the card is on no board, undefined while the deck's cards are loading.
export function deckBoardOf(name: string, entries: DeckEntry[] | undefined): DeckBoard | null | undefined {
  if (!entries) {
    return undefined;
  }
  const boards = new Set(entries.filter((entry) => sameCard(name, entry.name)).map((entry) => entry.board));
  return BOARDS.find((board) => boards.has(board)) ?? null;
}
