import { describe, expect, it } from 'vitest';

import { EMPTY_HEADER } from './emptyHeader';

describe('EMPTY_HEADER', () => {
  it('leaves every header field blank and both tool sections unset', () => {
    // Arrange
    const header = EMPTY_HEADER;

    // Act
    const filled = Object.values(header).filter((value) => value !== '' && value !== null);

    // Assert
    expect(filled).toEqual([]);
  });
});
