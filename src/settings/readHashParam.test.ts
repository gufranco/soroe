import { describe, expect, it } from 'vitest';

import { readHashParam } from './readHashParam';

describe('readHashParam', () => {
  it('reads one value from a hash with several', () => {
    // Arrange
    const hash = '#a=1&l=ja&b=2';

    // Act
    const value = readHashParam(hash, 'l');

    // Assert
    expect(value).toBe('ja');
  });

  it('returns null when the key is absent', () => {
    // Arrange
    const hash = '#a=1';

    // Act
    const value = readHashParam(hash, 'l');

    // Assert
    expect(value).toBeNull();
  });

  it('reads an empty hash as having no values', () => {
    // Arrange
    const hash = '';

    // Act
    const value = readHashParam(hash, 'l');

    // Assert
    expect(value).toBeNull();
  });
});
