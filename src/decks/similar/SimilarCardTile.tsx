import { Box, Stack } from '@mantine/core';
import { memo } from 'react';

import { CardImage } from '../../cards/CardImage';
import { PrintingPrice } from '../../cards/price';
import type { ScryfallCard } from '../../scryfall/client';
import { printingFaces } from '../../scryfall/faces';
import { foilFor } from '../../scryfall/printing';
import { SimilarCardActions, type SimilarCardActionsProps } from './SimilarCardActions';

interface SimilarCardTileProps extends SimilarCardActionsProps {
  onOpen: (card: ScryfallCard) => void;
}

export const SimilarCardTile = memo(function SimilarCardTile({ onOpen, ...actions }: SimilarCardTileProps) {
  const { card } = actions;
  const faces = printingFaces(card);

  return (
    <Stack gap={4}>
      <Box
        role="button"
        tabIndex={0}
        aria-label={card.name}
        style={{ cursor: 'pointer' }}
        onClick={() => onOpen(card)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onOpen(card);
          }
        }}
      >
        <CardImage name={card.name} frontUrl={faces.front.images.normal} back={faces.back} loading={false} />
      </Box>
      <PrintingPrice printing={card} foil={foilFor(card, false)} ta="center" />
      <SimilarCardActions {...actions} />
    </Stack>
  );
});
