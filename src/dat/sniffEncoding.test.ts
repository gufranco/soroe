import { describe, expect, it } from 'vitest';

import { sniffEncoding } from './sniffEncoding';
import { TextEncoding } from './textEncoding';

describe('sniffEncoding', () => {
  it.each([
    { bytes: [0xef, 0xbb, 0xbf, 0x3c], encoding: TextEncoding.Utf8, offset: 3 },
    { bytes: [0xff, 0xfe, 0x3c, 0x00], encoding: TextEncoding.Utf16Le, offset: 0 },
    { bytes: [0xfe, 0xff, 0x00, 0x3c], encoding: TextEncoding.Utf16Be, offset: 0 },
    { bytes: [0x3c, 0x00, 0x3f, 0x00], encoding: TextEncoding.Utf16Le, offset: 0 },
    { bytes: [0x00, 0x3c, 0x00, 0x3f], encoding: TextEncoding.Utf16Be, offset: 0 },
    { bytes: [0x3c, 0x3f, 0x78, 0x6d], encoding: TextEncoding.Utf8, offset: 0 },
    { bytes: [0x00, 0x00], encoding: TextEncoding.Utf8, offset: 0 },
    { bytes: [0x3c], encoding: TextEncoding.Utf8, offset: 0 },
    { bytes: [], encoding: TextEncoding.Utf8, offset: 0 }
  ])('reads $bytes as $encoding starting at byte $offset', ({ bytes, encoding, offset }) => {
    // Arrange
    const head = new Uint8Array(bytes);

    // Act
    const sniffed = sniffEncoding(head);

    // Assert
    expect(sniffed).toEqual({ encoding, offset });
  });
});
