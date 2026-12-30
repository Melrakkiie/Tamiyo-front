import type { Deck } from '../../api/types';
import type { ScryfallCard } from '../../scryfall/client';

export interface SimilarCardActionsProps {
  card: ScryfallCard;
  deck: Deck;
  // The names of the card's whole Scryfall page, to ask which are owned in one request.
  pageNames: string[];
}

// Badges and add buttons under a similar card, to be filled by Tamiyo-front#122.
export const SimilarCardActions: (props: SimilarCardActionsProps) => null = () => null;
