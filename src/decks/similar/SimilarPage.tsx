import { useMemo } from 'react';

import type { Deck } from '../../api/types';
import type { ScryfallCard } from '../../scryfall/client';
import { addition, deckBoardOf, type DeckBoards } from './addition';
import { useOwnedCards } from './api';
import { SimilarCardTile } from './SimilarCardTile';

interface SimilarPageProps {
  cards: ScryfallCard[];
  deck: Deck;
  boards: DeckBoards | undefined;
  onOpen: (card: ScryfallCard) => void;
}

// One page of results: its owned cards are asked in one request, here rather than in each tile.
export function SimilarPage({ cards, deck, boards, onOpen }: SimilarPageProps) {
  const { data, isFetching, isError, refetch } = useOwnedCards(
    deck.id,
    cards.map((card) => card.name),
  );
  // The choices keep their identity, so that the memoised tiles are not re-rendered by the detail.
  const tiles = useMemo(
    () =>
      cards.map((card) => ({
        card,
        choice: addition(card, { data, isFetching, isError }),
        inCollection: !!data?.cards.some((mine) => mine.name === card.name),
      })),
    [cards, data, isFetching, isError],
  );

  return tiles.map((tile) => (
    <SimilarCardTile
      key={tile.card.id}
      {...tile}
      deck={deck}
      board={deckBoardOf(tile.card.name, boards)}
      onRetry={refetch}
      onOpen={onOpen}
    />
  ));
}
