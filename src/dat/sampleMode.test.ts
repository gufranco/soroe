import { describe, expect, it } from 'vitest';

import { SampleMode } from './sampleMode';

describe('SampleMode', () => {
  it('holds exactly the romcenter samplemode values of the Logiqx DTD', () => {
    // Arrange
    const expected = ['merged', 'unmerged'];

    // Act
    const values = Object.values(SampleMode);

    // Assert
    expect(values).toEqual(expected);
  });
});
