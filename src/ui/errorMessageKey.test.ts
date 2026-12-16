import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../dat/datErrorCode';
import { EN } from '../i18n/en';
import { ERROR_MESSAGE_KEY } from './errorMessageKey';

describe('ERROR_MESSAGE_KEY', () => {
  it('gives every DAT error its own message', () => {
    // Arrange
    const codes = Object.values(DatErrorCode);

    // Act
    const keys = codes.map((code) => ERROR_MESSAGE_KEY[code]);

    // Assert
    expect(new Set(keys).size).toBe(codes.length);
    expect(keys.every((key) => Object.hasOwn(EN, key))).toBe(true);
  });
});
