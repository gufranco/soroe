import { describe, expect, it } from 'vitest';

import { ForceMerging } from './forceMerging';

describe('ForceMerging', () => {
  it('holds exactly the clrmamepro forcemerging values of the Logiqx DTD', () => {
    // Arrange
    const expected = ['none', 'split', 'full'];

    // Act
    const values = Object.values(ForceMerging);

    // Assert
    expect(values).toEqual(expected);
  });
});
