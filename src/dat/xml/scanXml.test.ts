import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../datErrorCode';
import { scanXml } from './scanXml';
import { XmlEventKind } from './xmlEventKind';

describe('scanXml', () => {
  it('stamps each event with the line its token starts on', () => {
    // Arrange
    const buffer = '<a>\n  <b x="1"/>\n</a>';

    // Act
    const tokens = Array.from(scanXml({ buffer, line: 10, final: true }));

    // Assert
    expect(tokens.flatMap((token) => token.events)).toEqual([
      { kind: XmlEventKind.Open, name: 'a', attributes: {}, line: 10 },
      { kind: XmlEventKind.Text, text: '\n  ', line: 10 },
      { kind: XmlEventKind.Open, name: 'b', attributes: { x: '1' }, line: 11 },
      { kind: XmlEventKind.Close, name: 'b', line: 11 },
      { kind: XmlEventKind.Text, text: '\n', line: 11 },
      { kind: XmlEventKind.Close, name: 'a', line: 12 }
    ]);
    expect(tokens.at(-1)).toMatchObject({ end: buffer.length, endLine: 12 });
  });

  it('stops before an unfinished token so the next chunk can complete it', () => {
    // Arrange
    const buffer = '<a>x</a><b na';

    // Act
    const tokens = Array.from(scanXml({ buffer, line: 1, final: false }));

    // Assert
    expect(tokens.at(-1)?.end).toBe(buffer.indexOf('<b'));
  });

  it('stops after the first failure', () => {
    // Arrange
    const buffer = '<a>&nope;</a><b/>';

    // Act
    const tokens = Array.from(scanXml({ buffer, line: 1, final: true }));

    // Assert
    expect(tokens.flatMap((token) => token.events).at(-1)).toEqual({
      kind: XmlEventKind.Failure,
      code: DatErrorCode.UnknownEntity,
      detail: '&nope;',
      line: 1
    });
    expect(tokens).toHaveLength(2);
  });
});
