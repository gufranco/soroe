import { collectDat } from '../collectDat';
import type { DatResult } from '../types';
import type { XmlEvent } from '../xml/types';
import { LogiqxItemKind } from './logiqxItemKind';
import { logiqxStep } from './logiqxStep';
import type { LogiqxItem, LogiqxState } from './types';

const START: LogiqxState = { path: [], header: null, game: null, text: '' };

function* stepEvents(
  start: LogiqxState,
  batch: readonly XmlEvent[]
): Generator<LogiqxItem, LogiqxState | null, undefined> {
  let state = start;
  for (const event of batch) {
    const step = logiqxStep(state, event);
    state = step.state;
    if (step.item !== null) {
      yield step.item;
    }
    if (step.item?.kind === LogiqxItemKind.Failure) {
      return null;
    }
  }
  return state;
}

async function* logiqxItems(
  batches: AsyncIterable<readonly XmlEvent[]>
): AsyncGenerator<LogiqxItem, void, undefined> {
  let state: LogiqxState | null = START;
  for await (const batch of batches) {
    state = yield* stepEvents(state, batch);
    if (state === null) {
      return;
    }
  }
}

export const readLogiqx = (batches: AsyncIterable<readonly XmlEvent[]>): Promise<DatResult> =>
  collectDat(logiqxItems(batches));
