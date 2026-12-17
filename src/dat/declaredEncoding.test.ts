import { describe, expect, it } from 'vitest';

import { declaredEncoding } from './declaredEncoding';
import { TextEncoding } from './textEncoding';

const bytes = (text: string): Uint8Array => new TextEncoder().encode(text);

describe('declaredEncoding', () => {
  it.each([
    { head: '<?xml version="1.0" encoding="Shift_JIS"?>', expected: TextEncoding.ShiftJis },
    {
      head: "<?xml version='1.0' encoding='euc-jp' standalone='yes'?>",
      expected: TextEncoding.EucJp
    },
    { head: '\n  <?xml version="1.0" encoding = "x-sjis"?>', expected: TextEncoding.ShiftJis },
    { head: '<?xml version="1.0" encoding="ISO-8859-1"?>', expected: TextEncoding.Windows1252 },
    { head: '<?xml version="1.0" encoding="UTF-8"?>', expected: TextEncoding.Utf8 },
    { head: '<?xml version="1.0" encoding="UTF-16"?>', expected: null },
    { head: '<?xml version="1.0" encoding="ISO-2022-KR"?>', expected: null },
    { head: '<?xml version="1.0" encoding="klingon"?>', expected: null },
    { head: '<?xml version="1.0"?>', expected: null },
    { head: '<datafile encoding="Shift_JIS">', expected: null },
    { head: 'clrmamepro ( name "x" )', expected: null },
    { head: '', expected: null }
  ])('reads $expected from $head', ({ head, expected }) => {
    // Arrange
    const encoded = bytes(head);

    // Act
    const declared = declaredEncoding(encoded);

    // Assert
    expect(declared).toBe(expected);
  });
});
