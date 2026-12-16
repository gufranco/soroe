import { describe, expect, it } from 'vitest';

import { AttributeRule } from './attributeRule';

describe('AttributeRule', () => {
  it('names each kind of attribute check', () => {
    // Arrange
    const expected = ['required', 'size', 'crc32', 'md5', 'sha1', 'sha256', 'yes-no'];

    // Act
    const rules = Object.values(AttributeRule);

    // Assert
    expect(rules).toEqual(expected);
  });
});
