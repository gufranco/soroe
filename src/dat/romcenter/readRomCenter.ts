import { collectDat } from '../collectDat';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import type { LogiqxItem } from '../logiqx/types';
import type { TextLine } from '../textLines';
import type { DatResult } from '../types';
import { romCenterHeader } from './romCenterHeader';
import { romCenterStep } from './romCenterStep';
import type { RomCenterState } from './types';

const START: RomCenterState = { section: null, values: {}, game: null };

function* stepBatch(
  start: RomCenterState,
  batch: readonly TextLine[]
): Generator<LogiqxItem, RomCenterState | null, undefined> {
  let state = start;
  for (const line of batch) {
    const step = romCenterStep(state, line);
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

async function* romCenterItems(
  batches: AsyncIterable<readonly TextLine[]>
): AsyncGenerator<LogiqxItem, void, undefined> {
  let state: RomCenterState | null = START;
  for await (const batch of batches) {
    state = yield* stepBatch(state, batch);
    if (state === null) {
      return;
    }
  }
  if (state.game !== null) {
    yield { kind: LogiqxItemKind.Game, game: state.game };
  }
  yield { kind: LogiqxItemKind.Header, header: romCenterHeader(state.values) };
}

export const readRomCenter = (batches: AsyncIterable<readonly TextLine[]>): Promise<DatResult> =>
  collectDat(romCenterItems(batches));
