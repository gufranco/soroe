import { describe, expect, it } from 'vitest';

import { normalizeDigest } from './normalizeDigest';

describe('normalizeDigest', () => {
  it.each([
    { value: '46DF91AD', expected: '46df91ad' },
    { value: '611E83F', expected: '0611e83f' },
    { value: '0075C72BF', expected: '075c72bf' },
    { value: '0', expected: '00000000' },
    { value: '', expected: '' }
  ])('writes $value as eight lowercase digits', ({ value, expected }) => {
    // Arrange
    const length = 8;

    // Act
    const digest = normalizeDigest(value, length);

    // Assert
    expect(digest).toBe(expected);
  });

  it.each(['146df91ad', '46df91ag', '0x46df91'])('rejects %s as a CRC32', (value) => {
    // Arrange
    const length = 8;

    // Act
    const digest = normalizeDigest(value, length);

    // Assert
    expect(digest).toBeNull();
  });
});
