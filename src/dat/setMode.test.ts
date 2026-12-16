import { describe, expect, it } from 'vitest';

import { SetMode } from './setMode';

describe('SetMode', () => {
  it('holds exactly the romcenter rommode and biosmode values of the Logiqx DTD', () => {
    // Arrange
    const expected = ['merged', 'split', 'unmerged'];

    // Act
    const values = Object.values(SetMode);

    // Assert
    expect(values).toEqual(expected);
  });
});
