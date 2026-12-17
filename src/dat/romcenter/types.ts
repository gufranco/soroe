import type { LogiqxItem } from '../logiqx/types';
import type { DatGame } from '../types';
import type { RomCenterSection } from './romCenterSection';

export type SectionSettings = Readonly<Record<string, string>>;

export type RomCenterValues = Readonly<Partial<Record<RomCenterSection, SectionSettings>>>;

export interface RomCenterState {
  readonly section: RomCenterSection | null;
  readonly values: RomCenterValues;
  readonly game: DatGame | null;
}

export interface RomCenterStep {
  readonly state: RomCenterState;
  readonly item: LogiqxItem | null;
}

export interface RomLine {
  readonly fields: readonly string[];
  readonly line: number;
  readonly legacy: boolean;
  readonly resource: boolean;
}
