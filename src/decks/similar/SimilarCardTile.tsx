import { Stack } from '@mantine/core';
import { memo, useEffect, useRef } from 'react';

import { CardImage } from '../../cards/CardImage';
import { PrintingPrice } from '../../cards/price';
import type { ScryfallCard } from '../../scryfall/client';
import { printingFaces } from '../../scryfall/faces';
import { foilFor } from '../../scryfall/printing';
import { SimilarCardActions, type SimilarCardActionsProps } from './SimilarCardActions';

interface SimilarCardTileProps extends Omit<SimilarCardActionsProps, 'onAdd'> {
  onOpen: (card: ScryfallCard) => void;
}

export const SimilarCardTile = memo(function SimilarCardTile({ onOpen, ...actions }: SimilarCardTileProps) {
  const { card } = actions;
  const faces = printingFaces(card);
  const tile = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLButtonElement>(null);
  const added = useRef(false);

  // The board badge replaces the add buttons: the focus they held goes to the card, unless it has moved on.
  useEffect(() => {
    if (!actions.board || !added.current) {
      return;
    }
    added.current = false;
    const focused = document.activeElement;
    if (focused === document.body || tile.current?.contains(focused)) {
      image.current?.focus({ preventScroll: true });
    }
  }, [actions.board]);

  return (
    <Stack gap={4} ref={tile}>
      <CardImage
        name={card.name}
        frontUrl={faces.front.images.normal}
        back={faces.back}
        loading={false}
        onOpen={() => onOpen(card)}
        openRef={image}
      />
      <PrintingPrice printing={card} foil={foilFor(card, false)} ta="center" />
      <SimilarCardActions {...actions} onAdd={() => (added.current = true)} />
    </Stack>
  );
});
