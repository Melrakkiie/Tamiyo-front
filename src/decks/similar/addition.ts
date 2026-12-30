import type { DeckBoard } from '../../api/types';
import { BOARDS } from '../boards';
import { cardNameKey, type DeckEntry } from '../deckEntries';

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
