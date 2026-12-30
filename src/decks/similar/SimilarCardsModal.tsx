import { Alert, Button, Center, Group, Loader, Modal, SimpleGrid, Stack, Text } from '@mantine/core';
import { type ReactNode, useMemo, useState } from 'react';

import { ApiError, errorMessage } from '../../api/errors';
import type { Card, Deck } from '../../api/types';
import { usePreferences } from '../../auth/preferences';
import { activeFilterCount, parseAdvancedFilters } from '../../cards/advancedFilters';
import { usePriceCurrency } from '../../cards/price';
import { useLastShown } from '../../layout/useLastShown';
import { imageUrl, type ScryfallCard } from '../../scryfall/client';
import { useScryfallCard } from '../../scryfall/hooks';
import { foilFor, printingDetails } from '../../scryfall/printing';
import { similarSearch, type SimilarSort } from '../../scryfall/similar';
import { EmptyNote } from '../../theme/EmptyNote';
import { useDeckCards, usePendingCards } from '../api';
import { hasCommander } from '../commanders';
import { type DeckEntry, deckEntries } from '../deckEntries';
import { SharedCardModal } from '../SharedCardModal';
import { deckBoards } from './addition';
import { useCardEffects, useSimilarSearch } from './api';
import { EffectChips } from './EffectChips';
import { type EffectSelection, initialSelection } from './effects';
import { SimilarControls } from './SimilarControls';
import { SimilarPage } from './SimilarPage';

interface SimilarCardsModalProps {
  deck: Deck;
  entry: DeckEntry | null;
  onClose: () => void;
}

export function SimilarCardsModal({ deck, entry, onClose }: SimilarCardsModalProps) {
  const shown = useLastShown(entry);
  const [detail, setDetail] = useState<ScryfallCard | null>(null);
  const detailCard = useMemo<Card | null>(
    () =>
      detail && {
        ...printingDetails(detail),
        id: 0,
        foil: foilFor(detail, false),
        added: '',
        updated: '',
      },
    [detail],
  );

  return (
    <>
      {/* The detail opens over this modal, which stays mounted to keep its scroll and results. */}
      <Modal
        opened={entry !== null}
        onClose={onClose}
        title={shown && `Cartes similaires à ${shown.name}`}
        size="xl"
        closeOnEscape={detail === null}
        trapFocus={detail === null}
      >
        {shown && <SimilarCards key={shown.scryfall_id} deck={deck} entry={shown} onOpen={setDetail} />}
      </Modal>
      <SharedCardModal
        card={detailCard}
        imageUrl={detail ? imageUrl(detail, 'normal') : undefined}
        onClose={() => setDetail(null)}
        readOnly
      />
    </>
  );
}

interface SimilarCardsProps {
  deck: Deck;
  entry: DeckEntry;
  onOpen: (card: ScryfallCard) => void;
}

function SimilarCards({ deck, entry, onOpen }: SimilarCardsProps) {
  const [picked, setPicked] = useState<EffectSelection | null>(null);
  const [sort, setSort] = useState<SimilarSort>('popular');
  const [filters, setFilters] = useState(() => parseAdvancedFilters(new URLSearchParams()));
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [resets, setResets] = useState(0);

  const card = useScryfallCard(entry.scryfall_id);
  const oracleId = card.data?.oracle_id ?? card.data?.card_faces?.[0]?.oracle_id;
  const effects = useCardEffects(oracleId);
  const selection = picked ?? (effects.data ? initialSelection(effects.data.effects) : null);
  // The currency is unknown until the preferences load: searching before would search twice.
  const preferences = usePreferences();
  const currency = usePriceCurrency();
  const search =
    oracleId && selection && selection.selected.length > 0 && !preferences.isPending
      ? similarSearch({
          slugs: selection.selected,
          excludeOracleId: oracleId,
          format: deck.format,
          identity: hasCommander(deck) ? (deck.color_identity ?? null) : null,
          currency,
          sort,
          filters,
          maxPrice,
        })
      : null;
  const results = useSimilarSearch(search);
  const deckCards = useDeckCards(deck.id, 'mana_value');
  const pendingCards = usePendingCards(deck.id);
  const boards = useMemo(
    () =>
      deckCards.data && pendingCards.data ? deckBoards(deckEntries(deckCards.data, pendingCards.data)) : undefined,
    [deckCards.data, pendingCards.data],
  );

  function clearFilters() {
    setFilters(parseAdvancedFilters(new URLSearchParams()));
    setMaxPrice(null);
    setResets((count) => count + 1);
  }

  // Without the deck's cards no board is known, so nothing can be added.
  const deckFailed = (deckCards.isError && !deckCards.data) || (pendingCards.isError && !pendingCards.data);

  if (card.isError) {
    return <ScryfallFailure onRetry={() => card.refetch()} />;
  }
  if (effects.error instanceof ApiError && effects.error.status === 503) {
    return (
      <EmptyNote
        title="Les effets ne sont pas encore disponibles"
        note="Tamiyo les télécharge, reviens dans un instant."
      >
        <Retry onRetry={() => effects.refetch()} />
      </EmptyNote>
    );
  }
  if (effects.isError) {
    return <Failure onRetry={() => effects.refetch()}>{errorMessage(effects.error)}</Failure>;
  }
  if ((card.isSuccess && !oracleId) || selection?.chips.length === 0) {
    return <EmptyNote title="Aucun effet connu pour cette carte" />;
  }
  if (!selection) {
    return <Loading />;
  }

  const pages = results.data?.pages ?? [];
  const shownCount = pages.reduce((count, page) => count + page.cards.length, 0);
  const total = pages[0]?.total ?? 0;
  const filtered = activeFilterCount(filters, false) > 0 || maxPrice !== null;

  return (
    <Stack>
      <EffectChips selection={selection} raw={effects.data?.raw ?? false} onChange={setPicked} />
      <SimilarControls
        sort={sort}
        onSortChange={setSort}
        filters={filters}
        onFiltersChange={(changes) => setFilters((current) => ({ ...current, ...changes }))}
        maxPrice={maxPrice}
        onMaxPriceChange={setMaxPrice}
        onClear={clearFilters}
        resets={resets}
        currency={currency}
      />
      {deckFailed && (
        <Failure
          onRetry={() => {
            void deckCards.refetch();
            void pendingCards.refetch();
          }}
        >
          Impossible de charger les cartes du deck : tu ne peux pas en ajouter pour le moment.
        </Failure>
      )}
      {results.isError && pages.length === 0 ? (
        <ScryfallFailure onRetry={() => results.refetch()} />
      ) : !results.data ? (
        <Loading />
      ) : total === 0 ? (
        <EmptyNote
          title="Aucune carte ne correspond"
          note={filtered ? 'Efface les filtres pour élargir.' : 'Essaie avec d’autres effets, ou moins à la fois.'}
        >
          {filtered && (
            <Button variant="default" onClick={clearFilters}>
              Effacer les filtres
            </Button>
          )}
        </EmptyNote>
      ) : (
        <>
          <Text size="sm" c="dimmed" aria-live="polite">
            {shownCount.toLocaleString('fr-FR')} sur {total.toLocaleString('fr-FR')}
          </Text>
          <SimpleGrid cols={{ base: 2, xs: 3, md: 4 }}>
            {pages.map((page, index) => (
              <SimilarPage key={index} cards={page.cards} deck={deck} boards={boards} onOpen={onOpen} />
            ))}
          </SimpleGrid>
          {results.isFetchNextPageError ? (
            <ScryfallFailure onRetry={() => results.fetchNextPage()} />
          ) : (
            results.hasNextPage && (
              <Group justify="center">
                <Button variant="default" onClick={() => results.fetchNextPage()} loading={results.isFetchingNextPage}>
                  Afficher plus
                </Button>
              </Group>
            )
          )}
        </>
      )}
    </Stack>
  );
}

function Loading() {
  return (
    <Center p="xl">
      <Loader />
    </Center>
  );
}

function Retry({ onRetry }: { onRetry: () => void }) {
  return (
    <Button variant="default" onClick={onRetry}>
      Réessayer
    </Button>
  );
}

function Failure({ children, onRetry }: { children: ReactNode; onRetry: () => void }) {
  return (
    <Alert color="red">
      <Stack gap="xs" align="flex-start">
        {children}
        <Retry onRetry={onRetry} />
      </Stack>
    </Alert>
  );
}

function ScryfallFailure({ onRetry }: { onRetry: () => void }) {
  return <Failure onRetry={onRetry}>Scryfall ne répond pas pour le moment.</Failure>;
}
