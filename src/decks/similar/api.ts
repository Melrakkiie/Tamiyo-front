import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { api, unwrap } from '../../api/client';
import { rememberCards } from '../../scryfall/cardCache';
import { searchPage } from '../../scryfall/client';
import type { SimilarSearch } from '../../scryfall/similar';

export function useCardEffects(oracleId: string | undefined) {
  return useQuery({
    queryKey: ['effects', oracleId],
    queryFn: async () => unwrap(await api.GET('/effects/{oracle_id}', { params: { path: { oracle_id: oracleId! } } })),
    enabled: !!oracleId,
    staleTime: 60 * 60 * 1000,
  });
}

// One request per page of results. Under ['decks'] so that an addition refreshes the copy to use.
export function useOwnedCards(deckId: string, names: string[]) {
  return useQuery({
    queryKey: ['decks', 'owned-cards', deckId, names],
    queryFn: async () =>
      unwrap(await api.POST('/deck/{id}/owned-cards', { params: { path: { id: deckId } }, body: { names } })),
  });
}

export function useSimilarSearch(search: SimilarSearch | null) {
  return useInfiniteQuery({
    queryKey: ['scryfall', 'similar', search],
    queryFn: async ({ pageParam }) => {
      const page = await searchPage(
        pageParam ?? `/cards/search?${new URLSearchParams({ ...search!, unique: 'cards' })}`,
      );
      rememberCards(page.cards);
      return page;
    },
    initialPageParam: null as string | null,
    getNextPageParam: (page) => page.nextPage,
    enabled: !!search,
    staleTime: 24 * 60 * 60 * 1000,
  });
}
