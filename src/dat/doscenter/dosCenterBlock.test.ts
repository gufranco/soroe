import { describe, expect, it } from 'vitest';

import { DosCenterBlock } from './dosCenterBlock';

describe('DosCenterBlock', () => {
  it('names the header block, the game block and every other block', () => {
    // Arrange
    const expected = ['doscenter', 'game', 'other'];

    // Act
    const values = Object.values(DosCenterBlock);

    // Assert
    expect(values).toEqual(expected);
  });
});
