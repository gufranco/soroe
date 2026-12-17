import { DatErrorCode } from '../datErrorCode';
import { CmproTokenKind } from './cmproTokenKind';
import type { CmproBlock, CmproState, CmproStep, CmproTextToken, CmproValue } from './types';

const VALUELESS_KEYS: ReadonlySet<string> = new Set(['baddump', 'nodump']);

const next = (state: CmproState, block: CmproBlock | null = null): CmproStep => ({
  state,
  block,
  error: null
});

const outOfPlace = (state: CmproState, token: CmproTextToken): CmproStep => ({
  state,
  block: null,
  error: { code: DatErrorCode.OutOfPlace, line: token.line, detail: token.text }
});

const withValue = (open: CmproBlock, value: CmproValue): CmproBlock => ({
  ...open,
  values: [...open.values, value]
});

const readWord = (state: CmproState, token: CmproTextToken): CmproStep => {
  if (state.open !== null && state.pending === null && VALUELESS_KEYS.has(token.text)) {
    return next({ ...state, open: withValue(state.open, { key: token.text, value: '' }) });
  }
  if (state.pending === null) {
    return next({ ...state, pending: { key: token.text, line: token.line } });
  }
  if (state.open === null) {
    return outOfPlace(state, token);
  }
  const value = { key: state.pending.key, value: token.text };
  return next({ ...state, open: withValue(state.open, value), pending: null });
};

const openBlock = (state: CmproState, token: CmproTextToken): CmproStep => {
  if (state.pending === null) {
    return outOfPlace(state, token);
  }
  const block = { key: state.pending.key, line: state.pending.line, values: [], blocks: [] };
  const parents = state.open === null ? state.parents : [...state.parents, state.open];
  return next({ open: block, parents, pending: null });
};

const closeBlock = (state: CmproState, token: CmproTextToken): CmproStep => {
  if (state.open === null || state.pending !== null) {
    return outOfPlace(state, token);
  }
  const parent = state.parents.at(-1);
  if (parent === undefined) {
    return next({ ...state, open: null }, state.open);
  }
  const open = { ...parent, blocks: [...parent.blocks, state.open] };
  return next({ ...state, open, parents: state.parents.slice(0, -1) });
};

export const cmproStep = (state: CmproState, token: CmproTextToken): CmproStep => {
  switch (token.kind) {
    case CmproTokenKind.Word:
      return readWord(state, token);
    case CmproTokenKind.Open:
      return openBlock(state, token);
    case CmproTokenKind.Close:
      return closeBlock(state, token);
  }
};
