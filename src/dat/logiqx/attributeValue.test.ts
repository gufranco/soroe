import { describe, expect, it } from 'vitest';

import { RomStatus } from '../romStatus';
import { attributeValue } from './attributeValue';

describe('attributeValue', () => {
  it('reads a digest that is not hex as absent', () => {
    // Arrange
    const attributes = { crc: 'not-hex' };

    // Act
    const digest = attributeValue.digest(attributes, 'crc', 8);

    // Assert
    expect(digest).toBe('');
  });

  it('reads present values, pads a digest that lost its leading zero, and falls back when absent', () => {
    // Arrange
    const attributes = { name: 'a', crc: 'BCD0123', size: '42', isbios: 'yes', status: 'nodump' };
    const statuses = Object.values(RomStatus);

    // Act
    const values = [
      attributeValue.text(attributes, 'name'),
      attributeValue.text(attributes, 'board'),
      attributeValue.digest(attributes, 'crc', 8),
      attributeValue.digest(attributes, 'sha1', 40),
      attributeValue.size(attributes, 'size'),
      attributeValue.size(attributes, 'bytes'),
      attributeValue.flag(attributes, 'isbios'),
      attributeValue.flag(attributes, 'default'),
      attributeValue.choice(attributes, 'status', statuses, RomStatus.Good),
      attributeValue.choice(attributes, 'mode', statuses, RomStatus.Good)
    ];

    // Assert
    expect(values).toEqual([
      'a',
      '',
      '0bcd0123',
      '',
      42,
      null,
      true,
      false,
      RomStatus.NoDump,
      RomStatus.Good
    ]);
  });
});
