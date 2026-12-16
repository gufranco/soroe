import type { DatError, DatGame, DatHeader } from '../types';
import type { XmlAttributes } from '../xml/types';
import type { AttributeRule } from './attributeRule';
import type { LogiqxItemKind } from './logiqxItemKind';

export type AttributeRules = Readonly<Record<string, AttributeRule | readonly string[]>>;

export interface ElementSpec<T> {
  readonly rules: AttributeRules;
  readonly read: (attributes: XmlAttributes, target: T) => T;
}

export interface EntrySpec<T> {
  readonly rules: AttributeRules;
  readonly read: (attributes: XmlAttributes) => T;
}

export type LogiqxItem =
  | { readonly kind: LogiqxItemKind.Root; readonly build: string; readonly debug: boolean }
  | { readonly kind: LogiqxItemKind.Header; readonly header: DatHeader }
  | { readonly kind: LogiqxItemKind.Game; readonly game: DatGame }
  | { readonly kind: LogiqxItemKind.Failure; readonly error: DatError };

export interface LogiqxState {
  readonly path: readonly string[];
  readonly header: DatHeader | null;
  readonly game: DatGame | null;
  readonly text: string;
}

export interface LogiqxStep {
  readonly state: LogiqxState;
  readonly item: LogiqxItem | null;
}
