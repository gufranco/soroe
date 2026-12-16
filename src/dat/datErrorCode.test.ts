import { describe, expect, it } from 'vitest';

import { DatErrorCode } from './datErrorCode';

describe('DatErrorCode', () => {
  it('gives every failure a distinct kebab-case code', () => {
    // Arrange
    const codes = Object.values(DatErrorCode);

    // Act
    const distinct = new Set(codes);

    // Assert
    expect(distinct.size).toBe(codes.length);
    expect(codes.filter((code) => !/^[a-z]+(-[a-z]+)*$/.test(code))).toEqual([]);
  });
});
