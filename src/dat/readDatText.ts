import { readCmpro } from './cmpro/readCmpro';
import { readCmproTokens } from './cmpro/readCmproTokens';
import { readDosCenter } from './doscenter/readDosCenter';
import { readLogiqx } from './logiqx/readLogiqx';
import { openText } from './openText';
import { readRomCenter } from './romcenter/readRomCenter';
import { textLines } from './textLines';
import type { DatResult } from './types';
import { checkWellFormed } from './xml/checkWellFormed';
import { readXmlEvents } from './xml/readXmlEvents';

const MARKUP_START = '<';
const SECTION_START = '[';
const DOS_CENTER_START = /^doscenter\s*\(/i;

const isMarkup = (head: string): boolean => head === '' || head.startsWith(MARKUP_START);

export const readDatText = async (chunks: AsyncIterable<string>): Promise<DatResult> => {
  const opened = await openText(chunks);
  const head = opened.head.trimStart();
  if (isMarkup(head)) {
    return readLogiqx(checkWellFormed(readXmlEvents(opened.chunks)));
  }
  if (head.startsWith(SECTION_START)) {
    return readRomCenter(textLines(opened.chunks));
  }
  return DOS_CENTER_START.test(head)
    ? readDosCenter(textLines(opened.chunks))
    : readCmpro(readCmproTokens(opened.chunks));
};
