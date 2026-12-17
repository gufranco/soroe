import { describe, expect, it } from 'vitest';

import { TextEncoding } from '../dat/textEncoding';
import { ENCODING_GROUPS } from './encodingGroups';

describe('ENCODING_GROUPS', () => {
  it('offers every text encoding exactly once', () => {
    // Arrange
    const expected = Object.values(TextEncoding).toSorted();

    // Act
    const offered = ENCODING_GROUPS.flatMap((group) => group.encodings).toSorted();

    // Assert
    expect(offered).toEqual(expected);
  });

  it('starts with Unicode and lists the Japanese encodings together', () => {
    // Arrange
    const labels = ENCODING_GROUPS.map((group) => group.label);

    // Act
    const japanese = ENCODING_GROUPS.find((group) => group.label === 'encodingGroupJapanese');

    // Assert
    expect(labels[0]).toBe('encodingGroupUnicode');
    expect(japanese?.encodings).toEqual([
      TextEncoding.ShiftJis,
      TextEncoding.EucJp,
      TextEncoding.Iso2022Jp
    ]);
  });
});
