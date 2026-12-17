import { describe, expect, it } from 'vitest';

import { NotUtf8Error } from './notUtf8Error';

describe('NotUtf8Error', () => {
  it('carries its own name and the decoder message', () => {
    // Arrange
    const message = 'The encoded data was not valid for encoding utf-8';

    // Act
    const error = new NotUtf8Error(message);

    // Assert
    expect([error.name, error.message, error instanceof Error]).toEqual([
      'NotUtf8Error',
      message,
      true
    ]);
  });
});
