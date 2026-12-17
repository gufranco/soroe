import { describe, expect, it } from 'vitest';

import { EncodingSource } from './encodingSource';

describe('EncodingSource', () => {
  it('holds every way the text encoding of a file is settled', () => {
    // Arrange
    const expected = ['marked', 'declared', 'detected', 'guessed', 'chosen'];

    // Act
    const values = Object.values(EncodingSource);

    // Assert
    expect(values).toEqual(expected);
  });
});
