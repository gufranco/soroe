import type { DatError } from '../types';
import type { CmproTokenKind } from './cmproTokenKind';

export interface CmproTextToken {
  readonly kind: CmproTokenKind.Open | CmproTokenKind.Close | CmproTokenKind.Word;
  readonly text: string;
  readonly line: number;
}

export type CmproToken =
  CmproTextToken | { readonly kind: CmproTokenKind.Failure; readonly error: DatError };

export interface ScannedToken {
  readonly token: CmproToken;
  readonly end: number;
  readonly line: number;
}

export interface CmproValue {
  readonly key: string;
  readonly value: string;
}

export interface CmproBlock {
  readonly key: string;
  readonly line: number;
  readonly values: readonly CmproValue[];
  readonly blocks: readonly CmproBlock[];
}

export interface PendingKey {
  readonly key: string;
  readonly line: number;
}

export interface CmproState {
  readonly open: CmproBlock | null;
  readonly parents: readonly CmproBlock[];
  readonly pending: PendingKey | null;
}

export interface CmproStep {
  readonly state: CmproState;
  readonly block: CmproBlock | null;
  readonly error: DatError | null;
}
