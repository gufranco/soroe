import type { DatErrorCode } from '../datErrorCode';
import type { XmlEventKind } from './xmlEventKind';

export type XmlAttributes = Readonly<Record<string, string>>;

export interface XmlOpen {
  readonly kind: XmlEventKind.Open;
  readonly name: string;
  readonly attributes: XmlAttributes;
  readonly line: number;
}

export interface XmlClose {
  readonly kind: XmlEventKind.Close;
  readonly name: string;
  readonly line: number;
}

export interface XmlText {
  readonly kind: XmlEventKind.Text;
  readonly text: string;
  readonly line: number;
}

export interface XmlFailure {
  readonly kind: XmlEventKind.Failure;
  readonly code: DatErrorCode;
  readonly detail: string;
  readonly line: number;
}

export type XmlEvent = XmlOpen | XmlClose | XmlText | XmlFailure;

type WithoutLine<T> = T extends unknown ? Omit<T, 'line'> : never;

export type XmlDraft = WithoutLine<XmlEvent>;

export interface TokenRead {
  readonly end: number;
  readonly drafts: readonly XmlDraft[];
}

export interface ScannedToken {
  readonly events: readonly XmlEvent[];
  readonly end: number;
  readonly endLine: number;
}
