import { readLogiqx } from './logiqx/readLogiqx';
import type { DatResult } from './types';
import { checkWellFormed } from './xml/checkWellFormed';
import { readXmlEvents } from './xml/readXmlEvents';

export const readDatText = (chunks: AsyncIterable<string>): Promise<DatResult> =>
  readLogiqx(checkWellFormed(readXmlEvents(chunks)));
