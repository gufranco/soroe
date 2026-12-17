import { describe, expect, it } from 'vitest';

import { DIGEST_LENGTH } from './digestLength';

describe('DIGEST_LENGTH', () => {
  it('holds the hex digit count of each checksum a DAT carries', () => {
    // Arrange
    const expected = { crc: 8, md5: 32, sha1: 40, sha256: 64 };

    // Act
    const lengths = DIGEST_LENGTH;

    // Assert
    expect(lengths).toEqual(expected);
  });
});
