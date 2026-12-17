import type { LogiqxItem } from '../logiqx/types';

export type ElementTexts = Readonly<Record<string, string>>;

export interface RomCrc {
  readonly extension: string;
  readonly crc: string;
  readonly line: number;
}

export interface OpenGame {
  readonly line: number;
  readonly fields: ElementTexts;
  readonly roms: readonly RomCrc[];
}

export interface OfflineListState {
  readonly path: readonly string[];
  readonly text: string;
  readonly extension: string;
  readonly configuration: ElementTexts;
  readonly game: OpenGame | null;
}

export interface OfflineListStep {
  readonly state: OfflineListState;
  readonly item: LogiqxItem | null;
}
