import { Box, Stack } from '@mantine/core';

import { CardImage } from '../../cards/CardImage';
import { PrintingPrice } from '../../cards/price';
import { printingFaces } from '../../scryfall/faces';
import { foilFor } from '../../scryfall/printing';
import { SimilarCardActions, type SimilarCardActionsProps } from './SimilarCardActions';

interface SimilarCardTileProps extends SimilarCardActionsProps {
  onOpen: () => void;
}

export function SimilarCardTile({ card, deck, pageNames, onOpen }: SimilarCardTileProps) {
  const faces = printingFaces(card);

  return (
    <Stack gap={4}>
      <Box
        role="button"
        tabIndex={0}
        aria-label={card.name}
        style={{ cursor: 'pointer' }}
        onClick={onOpen}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onOpen();
          }
        }}
      >
        <CardImage name={card.name} frontUrl={faces.front.images.normal} back={faces.back} loading={false} />
      </Box>
      <PrintingPrice printing={card} foil={foilFor(card, false)} ta="center" />
      <SimilarCardActions card={card} deck={deck} pageNames={pageNames} />
    </Stack>
  );
}
