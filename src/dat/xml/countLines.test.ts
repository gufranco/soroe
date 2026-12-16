import { describe, expect, it } from 'vitest';

import { countLines } from './countLines';

describe('countLines', () => {
  it('counts line feeds inside the range only', () => {
    // Arrange
    const text = 'a\nb\r\nc\nd';

    // Act
    const counts = [
      countLines(text, 0, text.length),
      countLines(text, 2, 5),
      countLines(text, 7, text.length)
    ];

    // Assert
    expect(counts).toEqual([3, 1, 0]);
  });
});
