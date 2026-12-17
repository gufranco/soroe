import type { DatErrorCode } from './datErrorCode';
import type { EncodingSource } from './encodingSource';
import type { ForceMerging } from './forceMerging';
import type { ForceNodump } from './forceNodump';
import type { ForcePacking } from './forcePacking';
import type { RomStatus } from './romStatus';
import type { SampleMode } from './sampleMode';
import type { SetMode } from './setMode';
import type { TextEncoding } from './textEncoding';

export interface DatError {
  readonly code: DatErrorCode;
  readonly line: number;
  readonly detail: string;
}

export interface ClrMameProSettings {
  readonly header: string;
  readonly forceMerging: ForceMerging;
  readonly forceNodump: ForceNodump;
  readonly forcePacking: ForcePacking;
}

export interface RomCenterSettings {
  readonly plugin: string;
  readonly romMode: SetMode;
  readonly biosMode: SetMode;
  readonly sampleMode: SampleMode;
  readonly lockRomMode: boolean;
  readonly lockBiosMode: boolean;
  readonly lockSampleMode: boolean;
}

export interface DatHeader {
  readonly name: string;
  readonly description: string;
  readonly category: string;
  readonly version: string;
  readonly date: string;
  readonly author: string;
  readonly email: string;
  readonly homepage: string;
  readonly url: string;
  readonly comment: string;
  readonly clrmamepro: ClrMameProSettings | null;
  readonly romcenter: RomCenterSettings | null;
}

export interface DatRelease {
  readonly name: string;
  readonly region: string;
  readonly language: string;
  readonly date: string;
  readonly isDefault: boolean;
}

export interface DatBiosSet {
  readonly name: string;
  readonly description: string;
  readonly isDefault: boolean;
}

export interface DatRom {
  readonly name: string;
  readonly size: number | null;
  readonly crc: string;
  readonly md5: string;
  readonly sha1: string;
  readonly sha256: string;
  readonly merge: string;
  readonly status: RomStatus;
  readonly date: string;
}

export interface DatDisk {
  readonly name: string;
  readonly md5: string;
  readonly sha1: string;
  readonly merge: string;
  readonly status: RomStatus;
}

export interface DatGame {
  readonly name: string;
  readonly sourceFile: string;
  readonly isBios: boolean;
  readonly cloneOf: string;
  readonly romOf: string;
  readonly sampleOf: string;
  readonly board: string;
  readonly rebuildTo: string;
  readonly comments: readonly string[];
  readonly description: string;
  readonly year: string;
  readonly manufacturer: string;
  readonly releases: readonly DatRelease[];
  readonly biosSets: readonly DatBiosSet[];
  readonly roms: readonly DatRom[];
  readonly disks: readonly DatDisk[];
  readonly samples: readonly string[];
  readonly archives: readonly string[];
}

export interface DatFile {
  readonly build: string;
  readonly debug: boolean;
  readonly header: DatHeader;
  readonly games: readonly DatGame[];
}

export type DatResult =
  { readonly ok: true; readonly dat: DatFile } | { readonly ok: false; readonly error: DatError };

export interface Decoding {
  readonly encoding: TextEncoding;
  readonly source: EncodingSource;
}

export type DatRead =
  | { readonly ok: true; readonly dat: DatFile; readonly decoding: Decoding }
  | { readonly ok: false; readonly error: DatError; readonly decoding: Decoding | null };

export interface DatRow {
  readonly game: string;
  readonly item: string;
  readonly size: number | null;
  readonly crc: string;
  readonly md5: string;
  readonly sha1: string;
  readonly key: string;
}

export interface DatCounts {
  readonly games: number;
  readonly roms: number;
  readonly disks: number;
}
