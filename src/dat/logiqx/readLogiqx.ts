import type { DatFile, DatResult } from '../types';
import type { XmlEvent } from '../xml/types';
import { EMPTY_HEADER } from './emptyHeader';
import { LogiqxItemKind } from './logiqxItemKind';
import { logiqxStep } from './logiqxStep';
import type { LogiqxItem, LogiqxState } from './types';

type FailureItem = Extract<LogiqxItem, { readonly kind: LogiqxItemKind.Failure }>;

const START: LogiqxState = { path: [], header: null, game: null, text: '' };
const EMPTY_DAT: DatFile = { build: '', debug: false, header: EMPTY_HEADER, games: [] };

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

const isFailure = (item: LogiqxItem): item is FailureItem => item.kind === LogiqxItemKind.Failure;

const applyItem = (dat: DatFile, item: LogiqxItem): DatFile => {
  switch (item.kind) {
    case LogiqxItemKind.Root:
      return { ...dat, build: item.build, debug: item.debug };
    case LogiqxItemKind.Header:
      return { ...dat, header: item.header };
    default:
      return dat;
  }
};

export const readLogiqx = async (
  batches: AsyncIterable<readonly XmlEvent[]>
): Promise<DatResult> => {
  const items = await Array.fromAsync(logiqxItems(batches));
  const failure = items.find(isFailure);
  if (failure !== undefined) {
    return { ok: false, error: failure.error };
  }
  const games = items.flatMap((item) => (item.kind === LogiqxItemKind.Game ? [item.game] : []));
  return { ok: true, dat: { ...items.reduce(applyItem, EMPTY_DAT), games } };
};
