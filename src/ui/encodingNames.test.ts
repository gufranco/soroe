import { describe, expect, it } from 'vitest';

import { TextEncoding } from '../dat/textEncoding';
import { ENCODING_NAMES } from './encodingNames';

describe('ENCODING_NAMES', () => {
  it('gives each text encoding its own name', () => {
    // Arrange
    const encodings = Object.values(TextEncoding);

    // Act
    const names = new Set(encodings.map((encoding) => ENCODING_NAMES[encoding]));

    // Assert
    expect(names.size).toBe(encodings.length);
  });

  it.each([
    [TextEncoding.Utf8, 'UTF-8'],
    [TextEncoding.ShiftJis, 'Shift_JIS'],
    [TextEncoding.Macintosh, 'Mac OS Roman'],
    [TextEncoding.Iso8859Part8I, 'ISO-8859-8-I']
  ])('names %s as %s', (encoding, expected) => {
    // Arrange
    const names = ENCODING_NAMES;

    // Act
    const name = names[encoding];

    // Assert
    expect(name).toBe(expected);
  });
});
