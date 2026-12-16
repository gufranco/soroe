import { describe, expect, it } from 'vitest';

import { XmlEventKind } from './xmlEventKind';

describe('XmlEventKind', () => {
  it('names the four events the tokenizer emits', () => {
    // Arrange
    const expected = ['open', 'close', 'text', 'failure'];

    // Act
    const kinds = Object.values(XmlEventKind);

    // Assert
    expect(kinds).toEqual(expected);
  });
});
