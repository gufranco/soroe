import { collectDat } from '../collectDat';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import type { LogiqxItem } from '../logiqx/types';
import type { DatResult } from '../types';
import type { XmlEvent } from '../xml/types';
import { offlineListStep } from './offlineListStep';
import type { OfflineListState } from './types';

const START: OfflineListState = {
  path: [],
  text: '',
  extension: '',
  configuration: {},
  game: null
};

function* stepEvents(
  start: OfflineListState,
  batch: readonly XmlEvent[]
): Generator<LogiqxItem, OfflineListState | null, undefined> {
  let state = start;
  for (const event of batch) {
    const step = offlineListStep(state, event);
    if (step.item !== null) {
      yield step.item;
    }
    if (step.item?.kind === LogiqxItemKind.Failure) {
      return null;
    }
    state = step.state;
  }
  return state;
}

async function* offlineListItems(
  batches: AsyncIterable<readonly XmlEvent[]>
): AsyncGenerator<LogiqxItem, void, undefined> {
  let state: OfflineListState | null = START;
  for await (const batch of batches) {
    state = yield* stepEvents(state, batch);
    if (state === null) {
      return;
    }
  }
}

export const readOfflineList = (batches: AsyncIterable<readonly XmlEvent[]>): Promise<DatResult> =>
  collectDat(offlineListItems(batches));
