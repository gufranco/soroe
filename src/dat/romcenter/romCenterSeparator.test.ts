import { describe, expect, it } from 'vitest';

import { ROM_CENTER_SEPARATOR } from './romCenterSeparator';

describe('ROM_CENTER_SEPARATOR', () => {
  it('is the not sign that byte 0xAC decodes to in Windows-1252', () => {
    // Arrange
    const byte = new Uint8Array([0xac]);

    // Act
    const decoded = new TextDecoder('windows-1252').decode(byte);

    // Assert
    expect(ROM_CENTER_SEPARATOR).toBe(decoded);
  });
});
