import { describe, expect, it } from 'vitest';

import { ForceNodump } from './forceNodump';

describe('ForceNodump', () => {
  it('holds exactly the clrmamepro forcenodump values of the Logiqx DTD', () => {
    // Arrange
    const expected = ['obsolete', 'required', 'ignore'];

    // Act
    const values = Object.values(ForceNodump);

    // Assert
    expect(values).toEqual(expected);
  });
});
