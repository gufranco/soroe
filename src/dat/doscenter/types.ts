import type { LogiqxItem } from '../logiqx/types';
import type { DatGame } from '../types';
import type { DosCenterBlock } from './dosCenterBlock';

export type HeaderValues = Readonly<Record<string, string>>;

export interface OpenBlock {
  readonly kind: DosCenterBlock;
  readonly key: string;
  readonly line: number;
}

export interface DosCenterState {
  readonly block: OpenBlock | null;
  readonly header: HeaderValues;
  readonly game: DatGame | null;
}

export interface DosCenterStep {
  readonly state: DosCenterState;
  readonly item: LogiqxItem | null;
}
