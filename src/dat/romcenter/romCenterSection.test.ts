import { describe, expect, it } from 'vitest';

import { RomCenterSection } from './romCenterSection';

describe('RomCenterSection', () => {
  it('names the five RomCenter sections and a bucket for any other section', () => {
    // Arrange
    const expected = ['credits', 'dat', 'emulator', 'games', 'resources', 'other'];

    // Act
    const values = Object.values(RomCenterSection);

    // Assert
    expect(values).toEqual(expected);
  });
});
