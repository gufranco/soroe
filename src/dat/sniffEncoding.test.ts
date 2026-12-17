import { describe, expect, it } from 'vitest';

import { EncodingSource } from './encodingSource';
import { sniffEncoding } from './sniffEncoding';
import { TextEncoding } from './textEncoding';

const DECLARED = [...new TextEncoder().encode('<?xml version="1.0" encoding="EUC-JP"?>')];

describe('sniffEncoding', () => {
  it.each([
    {
      bytes: [0xef, 0xbb, 0xbf, 0x3c],
      encoding: TextEncoding.Utf8,
      source: EncodingSource.Marked,
      offset: 3
    },
    {
      bytes: [0xef, 0xbb, 0xbf, ...DECLARED],
      encoding: TextEncoding.Utf8,
      source: EncodingSource.Marked,
      offset: 3
    },
    {
      bytes: [0xff, 0xfe, 0x3c, 0x00],
      encoding: TextEncoding.Utf16Le,
      source: EncodingSource.Marked,
      offset: 0
    },
    {
      bytes: [0xfe, 0xff, 0x00, 0x3c],
      encoding: TextEncoding.Utf16Be,
      source: EncodingSource.Marked,
      offset: 0
    },
    {
      bytes: [0x3c, 0x00, 0x3f, 0x00],
      encoding: TextEncoding.Utf16Le,
      source: EncodingSource.Detected,
      offset: 0
    },
    {
      bytes: [0x00, 0x3c, 0x00, 0x3f],
      encoding: TextEncoding.Utf16Be,
      source: EncodingSource.Detected,
      offset: 0
    },
    {
      bytes: DECLARED,
      encoding: TextEncoding.EucJp,
      source: EncodingSource.Declared,
      offset: 0
    },
    {
      bytes: [0x3c, 0x3f, 0x78, 0x6d],
      encoding: TextEncoding.Utf8,
      source: EncodingSource.Detected,
      offset: 0
    },
    {
      bytes: [0x00, 0x00],
      encoding: TextEncoding.Utf8,
      source: EncodingSource.Detected,
      offset: 0
    },
    { bytes: [0x3c], encoding: TextEncoding.Utf8, source: EncodingSource.Detected, offset: 0 },
    { bytes: [], encoding: TextEncoding.Utf8, source: EncodingSource.Detected, offset: 0 }
  ])(
    'reads $bytes as $encoding, $source, from byte $offset',
    ({ bytes, encoding, source, offset }) => {
      // Arrange
      const head = new Uint8Array(bytes);

      // Act
      const sniffed = sniffEncoding(head);

      // Assert
      expect(sniffed).toEqual({ encoding, source, offset });
    }
  );
});
