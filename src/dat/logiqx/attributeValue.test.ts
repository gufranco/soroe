import { describe, expect, it } from 'vitest';

import { RomStatus } from '../romStatus';
import { attributeValue } from './attributeValue';

describe('attributeValue', () => {
  it('reads present values and falls back when absent', () => {
    // Arrange
    const attributes = { name: 'a', crc: 'ABCD0123', size: '42', isbios: 'yes', status: 'nodump' };
    const statuses = Object.values(RomStatus);

    // Act
    const values = [
      attributeValue.text(attributes, 'name'),
      attributeValue.text(attributes, 'board'),
      attributeValue.digest(attributes, 'crc'),
      attributeValue.size(attributes, 'size'),
      attributeValue.flag(attributes, 'isbios'),
      attributeValue.flag(attributes, 'default'),
      attributeValue.choice(attributes, 'status', statuses, RomStatus.Good),
      attributeValue.choice(attributes, 'mode', statuses, RomStatus.Good)
    ];

    // Assert
    expect(values).toEqual([
      'a',
      '',
      'abcd0123',
      42,
      true,
      false,
      RomStatus.NoDump,
      RomStatus.Good
    ]);
  });
});
