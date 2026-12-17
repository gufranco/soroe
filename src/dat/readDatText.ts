import { readCmpro } from './cmpro/readCmpro';
import { readCmproTokens } from './cmpro/readCmproTokens';
import { readLogiqx } from './logiqx/readLogiqx';
import { openText } from './openText';
import { readRomCenter } from './romcenter/readRomCenter';
import { textLines } from './textLines';
import type { DatResult } from './types';
import { checkWellFormed } from './xml/checkWellFormed';
import { readXmlEvents } from './xml/readXmlEvents';

const MARKUP_START = '<';
const SECTION_START = '[';

const isMarkup = (head: string): boolean => head === '' || head.startsWith(MARKUP_START);

export const readDatText = async (chunks: AsyncIterable<string>): Promise<DatResult> => {
  const opened = await openText(chunks);
  const head = opened.head.trimStart();
  if (isMarkup(head)) {
    return readLogiqx(checkWellFormed(readXmlEvents(opened.chunks)));
  }
  return head.startsWith(SECTION_START)
    ? readRomCenter(textLines(opened.chunks))
    : readCmpro(readCmproTokens(opened.chunks));
};
