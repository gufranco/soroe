import { readLogiqx } from './logiqx/readLogiqx';
import { readOfflineList } from './offlinelist/readOfflineList';
import type { DatResult } from './types';
import { peekRoot } from './xml/peekRoot';
import type { XmlEvent } from './xml/types';

const OFFLINE_LIST_ROOT = 'dat';

export const readXmlDat = async (
  batches: AsyncIterable<readonly XmlEvent[]>
): Promise<DatResult> => {
  const peeked = await peekRoot(batches);
  return peeked.root === OFFLINE_LIST_ROOT
    ? readOfflineList(peeked.batches)
    : readLogiqx(peeked.batches);
};
