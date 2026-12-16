import { describe, expect, it } from 'vitest';

import { LogiqxItemKind } from './logiqxItemKind';

describe('LogiqxItemKind', () => {
  it('names the items a Logiqx document yields', () => {
    // Arrange
    const expected = ['root', 'header', 'game', 'failure'];

    // Act
    const kinds = Object.values(LogiqxItemKind);

    // Assert
    expect(kinds).toEqual(expected);
  });
});
