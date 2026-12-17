import { collectDat } from '../collectDat';
import { DatErrorCode } from '../datErrorCode';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import type { LogiqxItem } from '../logiqx/types';
import type { DatError, DatResult } from '../types';
import { cmproItem } from './cmproItem';
import { cmproStep } from './cmproStep';
import { CmproTokenKind } from './cmproTokenKind';
import type { CmproState, CmproStep, CmproToken } from './types';

const START: CmproState = { open: null, parents: [], pending: null };

const stepToken = (state: CmproState, token: CmproToken): CmproStep =>
  token.kind === CmproTokenKind.Failure
    ? { state, block: null, error: token.error }
    : cmproStep(state, token);

const itemOf = (step: CmproStep): LogiqxItem | null => {
  if (step.error !== null) {
    return { kind: LogiqxItemKind.Failure, error: step.error };
  }
  return step.block === null ? null : cmproItem(step.block);
};

const unfinished = (state: CmproState): DatError | null => {
  const open = state.parents.at(0) ?? state.open;
  if (open !== null) {
    return { code: DatErrorCode.UnclosedBlock, line: open.line, detail: open.key };
  }
  return state.pending === null
    ? null
    : { code: DatErrorCode.OutOfPlace, line: state.pending.line, detail: state.pending.key };
};

function* stepBatch(
  start: CmproState,
  batch: readonly CmproToken[]
): Generator<LogiqxItem, CmproState | null, undefined> {
  let state = start;
  for (const token of batch) {
    const step = stepToken(state, token);
    const item = itemOf(step);
    if (item !== null) {
      yield item;
    }
    if (item?.kind === LogiqxItemKind.Failure) {
      return null;
    }
    state = step.state;
  }
  return state;
}

async function* cmproItems(
  batches: AsyncIterable<readonly CmproToken[]>
): AsyncGenerator<LogiqxItem, void, undefined> {
  let state: CmproState | null = START;
  for await (const batch of batches) {
    state = yield* stepBatch(state, batch);
    if (state === null) {
      return;
    }
  }
  const error = unfinished(state);
  if (error !== null) {
    yield { kind: LogiqxItemKind.Failure, error };
  }
}

export const readCmpro = (batches: AsyncIterable<readonly CmproToken[]>): Promise<DatResult> =>
  collectDat(cmproItems(batches));
