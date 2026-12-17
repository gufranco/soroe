import { readCmpro } from './cmpro/readCmpro';
import { readCmproTokens } from './cmpro/readCmproTokens';
import { readLogiqx } from './logiqx/readLogiqx';
import { openText } from './openText';
import type { DatResult } from './types';
import { checkWellFormed } from './xml/checkWellFormed';
import { readXmlEvents } from './xml/readXmlEvents';

const MARKUP_START = '<';

const isMarkup = (head: string): boolean => {
  const trimmed = head.trimStart();
  return trimmed === '' || trimmed.startsWith(MARKUP_START);
};

export const readDatText = async (chunks: AsyncIterable<string>): Promise<DatResult> => {
  const opened = await openText(chunks);
  return isMarkup(opened.head)
    ? readLogiqx(checkWellFormed(readXmlEvents(opened.chunks)))
    : readCmpro(readCmproTokens(opened.chunks));
};
