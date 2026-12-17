import { collectDat } from '../collectDat';
import { DatErrorCode } from '../datErrorCode';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import type { LogiqxItem } from '../logiqx/types';
import type { TextLine } from '../textLines';
import type { DatResult } from '../types';
import { dosCenterHeader } from './dosCenterHeader';
import { dosCenterStep } from './dosCenterStep';
import type { DosCenterState } from './types';

const START: DosCenterState = { block: null, header: {}, game: null };

function* stepBatch(
  start: DosCenterState,
  batch: readonly TextLine[]
): Generator<LogiqxItem, DosCenterState | null, undefined> {
  let state = start;
  for (const line of batch) {
    const step = dosCenterStep(state, line);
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

const lastItem = (state: DosCenterState): LogiqxItem =>
  state.block === null
    ? { kind: LogiqxItemKind.Header, header: dosCenterHeader(state.header) }
    : {
        kind: LogiqxItemKind.Failure,
        error: { code: DatErrorCode.UnclosedBlock, line: state.block.line, detail: state.block.key }
      };

async function* dosCenterItems(
  batches: AsyncIterable<readonly TextLine[]>
): AsyncGenerator<LogiqxItem, void, undefined> {
  let state: DosCenterState | null = START;
  for await (const batch of batches) {
    state = yield* stepBatch(state, batch);
    if (state === null) {
      return;
    }
  }
  yield lastItem(state);
}

export const readDosCenter = (batches: AsyncIterable<readonly TextLine[]>): Promise<DatResult> =>
  collectDat(dosCenterItems(batches));
