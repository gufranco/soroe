import { describe, expect, it } from 'vitest';

import { ForcePacking } from './forcePacking';

describe('ForcePacking', () => {
  it('holds exactly the clrmamepro forcepacking values of the Logiqx DTD', () => {
    // Arrange
    const expected = ['zip', 'unzip'];

    // Act
    const values = Object.values(ForcePacking);

    // Assert
    expect(values).toEqual(expected);
  });
});
