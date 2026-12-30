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

const front = (key: string) => key.split(' / ')[0];

// The boards of the deck's cards, by full name and, for a two-faced card, by its front face.
export interface DeckBoards {
  full: Map<string, Set<DeckBoard>>;
  front: Map<string, Set<DeckBoard>>;
}

export function deckBoards(entries: DeckEntry[]): DeckBoards {
  const boards: DeckBoards = { full: new Map(), front: new Map() };
  const put = (map: Map<string, Set<DeckBoard>>, key: string, board: DeckBoard) =>
    map.set(key, (map.get(key) ?? new Set()).add(board));
  for (const entry of entries) {
    const key = cardNameKey(entry.name);
    put(boards.full, key, entry.board);
    if (front(key) !== key) {
      put(boards.front, front(key), entry.board);
    }
  }
  return boards;
}

// null when the card is on no board, undefined while the deck's cards are loading.
export function deckBoardOf(name: string, boards: DeckBoards | undefined): DeckBoard | null | undefined {
  if (!boards) {
    return undefined;
  }
  const key = cardNameKey(name);
  const found = [boards.full.get(key), boards.full.get(front(key)), boards.front.get(key)];
  return BOARDS.find((board) => found.some((on) => on?.has(board))) ?? null;
}
