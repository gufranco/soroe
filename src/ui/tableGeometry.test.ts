import { describe, expect, it } from 'vitest';

import { TABLE_GEOMETRY } from './tableGeometry';

describe('TABLE_GEOMETRY', () => {
  it('caps the spacer far below the 30,240,000 px height Firefox failed to scroll', () => {
    // Arrange
    const failedInFirefox = 30_240_000;

    // Act
    const { maxSpacer, rowHeight } = TABLE_GEOMETRY;

    // Assert
    expect(maxSpacer).toBe(8_000_000);
    expect(maxSpacer * 2).toBeLessThan(failedInFirefox);
    expect(rowHeight).toBe(36);
  });
});
