import { TextEncoding } from './textEncoding';

export interface SniffedEncoding {
  readonly encoding: TextEncoding;
  readonly offset: number;
}

interface Signature {
  readonly matches: (head: Uint8Array) => boolean;
  readonly sniffed: SniffedEncoding;
}

const UTF8_BOM = [0xef, 0xbb, 0xbf];

const startsWith = (head: Uint8Array, bytes: readonly number[]): boolean =>
  bytes.every((byte, index) => head[index] === byte);

const SIGNATURES: readonly Signature[] = [
  {
    matches: (head) => startsWith(head, UTF8_BOM),
    sniffed: { encoding: TextEncoding.Utf8, offset: UTF8_BOM.length }
  },
  {
    matches: (head) => startsWith(head, [0xff, 0xfe]),
    sniffed: { encoding: TextEncoding.Utf16Le, offset: 0 }
  },
  {
    matches: (head) => startsWith(head, [0xfe, 0xff]),
    sniffed: { encoding: TextEncoding.Utf16Be, offset: 0 }
  },
  {
    matches: (head) => head.length > 1 && head[0] !== 0 && head[1] === 0,
    sniffed: { encoding: TextEncoding.Utf16Le, offset: 0 }
  },
  {
    matches: (head) => head.length > 1 && head[0] === 0 && head[1] !== 0,
    sniffed: { encoding: TextEncoding.Utf16Be, offset: 0 }
  }
];

export const sniffEncoding = (head: Uint8Array): SniffedEncoding =>
  SIGNATURES.find((signature) => signature.matches(head))?.sniffed ?? {
    encoding: TextEncoding.Utf8,
    offset: 0
  };
