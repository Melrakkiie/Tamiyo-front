import { Badge, Button, Stack } from '@mantine/core';
import { notifications } from '@mantine/notifications';

import { errorMessage } from '../../api/errors';
import type { Deck, DeckBoard } from '../../api/types';
import type { ScryfallCard } from '../../scryfall/client';
import { useAddCardToDeck, useAddPendingCard, useDeckCards, usePendingCards } from '../api';
import { movedMessage } from '../boards';
import { deckEntries } from '../deckEntries';
import { addition, deckBoardOf } from './addition';
import { useOwnedCards } from './api';

export interface SimilarCardActionsProps {
  card: ScryfallCard;
  deck: Deck;
  // The names of the card's whole Scryfall page, to ask which are owned in one request.
  pageNames: string[];
}

const boardBadges: Record<DeckBoard, string> = {
  main: 'Dans le deck',
  sideboard: 'Sideboard',
  considering: 'Considering',
};

function notifyFailure(message: string) {
  notifications.show({ color: 'red', message });
}

export function SimilarCardActions({ card, deck, pageNames }: SimilarCardActionsProps) {
  const cards = useDeckCards(deck.id, 'mana_value');
  const pending = usePendingCards(deck.id);
  const owned = useOwnedCards(deck.id, pageNames);
  const addOwned = useAddCardToDeck();
  const addPending = useAddPendingCard();

  const entries = cards.data && pending.data ? deckEntries(cards.data, pending.data) : undefined;
  const board = deckBoardOf(card.name, entries);
  const choice = addition(card, owned);
  const adding = addOwned.isPending || addPending.isPending;
  const inCollection = owned.data?.cards.some((mine) => mine.name === card.name);

  function add(target: DeckBoard) {
    if (choice === 'wait') {
      return;
    }
    if (choice === 'failed') {
      notifyFailure(`Impossible de vérifier ta collection : ${card.name} n’a pas été ajoutée. Réessaie.`);
      void owned.refetch();
      return;
    }
    if (choice === 'in-deck') {
      notifyFailure(`Tous tes exemplaires de ${card.name} sont déjà dans ce deck.`);
      return;
    }
    const added =
      choice.kind === 'owned'
        ? addOwned.mutateAsync({ deckId: deck.id, cardId: choice.cardId, board: target })
        : addPending.mutateAsync({ deckId: deck.id, card: { ...choice.card, board: target } });
    // Not mutate callbacks: they are lost when the modal closes before the answer.
    added.then(
      () => notifications.show({ color: 'green', message: movedMessage(card.name, 1, target) }),
      (error: unknown) =>
        notifyFailure(
          `${card.name} n’a pas été ajoutée. ${errorMessage(error, { 404: 'Ta collection ou ton deck a changé, réessaie.' })}`,
        ),
    );
  }

  return (
    <Stack gap={4} align="center">
      {board && (
        <Badge variant="light" color="prune">
          {boardBadges[board]}
        </Badge>
      )}
      {inCollection && (
        <Badge variant="outline" color="lune">
          Dans ta collection
        </Badge>
      )}
      {!board && (
        <>
          <Button
            size="xs"
            fullWidth
            disabled={board === undefined || choice === 'wait' || adding}
            onClick={() => add('main')}
          >
            Ajouter au deck
          </Button>
          <Button
            size="xs"
            fullWidth
            variant="default"
            disabled={board === undefined || choice === 'wait' || adding}
            onClick={() => add('considering')}
          >
            Ajouter à Considering
          </Button>
        </>
      )}
    </Stack>
  );
}
