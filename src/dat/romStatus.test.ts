import { describe, expect, it } from 'vitest';

import { RomStatus } from './romStatus';

describe('RomStatus', () => {
  it('holds exactly the rom and disk status values of the Logiqx DTD', () => {
    // Arrange
    const expected = ['baddump', 'nodump', 'good', 'verified'];

    // Act
    const values = Object.values(RomStatus);

    // Assert
    expect(values).toEqual(expected);
  });
});
