import { declaredEncoding } from './declaredEncoding';
import { EncodingSource } from './encodingSource';
import { TextEncoding } from './textEncoding';

export interface SniffedEncoding {
  readonly encoding: TextEncoding;
  readonly source: EncodingSource;
  readonly offset: number;
}

interface Signature {
  readonly matches: (head: Uint8Array) => boolean;
  readonly sniffed: SniffedEncoding;
}

const UTF8_BOM = [0xef, 0xbb, 0xbf];

const startsWith = (head: Uint8Array, bytes: readonly number[]): boolean =>
  bytes.every((byte, index) => head[index] === byte);

const sniffed = (encoding: TextEncoding, source: EncodingSource, offset = 0): SniffedEncoding => ({
  encoding,
  source,
  offset
});

const SIGNATURES: readonly Signature[] = [
  {
    matches: (head) => startsWith(head, UTF8_BOM),
    sniffed: sniffed(TextEncoding.Utf8, EncodingSource.Marked, UTF8_BOM.length)
  },
  {
    matches: (head) => startsWith(head, [0xff, 0xfe]),
    sniffed: sniffed(TextEncoding.Utf16Le, EncodingSource.Marked)
  },
  {
    matches: (head) => startsWith(head, [0xfe, 0xff]),
    sniffed: sniffed(TextEncoding.Utf16Be, EncodingSource.Marked)
  },
  {
    matches: (head) => head.length > 1 && head[0] !== 0 && head[1] === 0,
    sniffed: sniffed(TextEncoding.Utf16Le, EncodingSource.Detected)
  },
  {
    matches: (head) => head.length > 1 && head[0] === 0 && head[1] !== 0,
    sniffed: sniffed(TextEncoding.Utf16Be, EncodingSource.Detected)
  }
];

const undeclared = (head: Uint8Array): SniffedEncoding => {
  const declared = declaredEncoding(head);
  return declared === null
    ? sniffed(TextEncoding.Utf8, EncodingSource.Detected)
    : sniffed(declared, EncodingSource.Declared);
};

export const sniffEncoding = (head: Uint8Array): SniffedEncoding =>
  SIGNATURES.find((signature) => signature.matches(head))?.sniffed ?? undeclared(head);
