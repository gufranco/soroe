import { describe, expect, it } from 'vitest';

import { chunksOf } from '../../../tests/fixtures/chunksOf';

import { DatErrorCode } from '../datErrorCode';
import { readXmlEvents } from './readXmlEvents';
import { XmlEventKind } from './xmlEventKind';

describe('readXmlEvents', () => {
  it('joins tokens split across chunk boundaries and keeps counting lines', async () => {
    // Arrange
    const chunks = ['<?xml version="1.0"?>\n<a', '>\n<b n="x', 'y"/>To', 'm &am', 'p; Jerry</a>'];

    // Act
    const events = (await Array.fromAsync(readXmlEvents(chunksOf(chunks)))).flat();

    // Assert
    expect(events).toEqual([
      { kind: XmlEventKind.Text, text: '\n', line: 1 },
      { kind: XmlEventKind.Open, name: 'a', attributes: {}, line: 2 },
      { kind: XmlEventKind.Text, text: '\n', line: 2 },
      { kind: XmlEventKind.Open, name: 'b', attributes: { n: 'xy' }, line: 3 },
      { kind: XmlEventKind.Close, name: 'b', line: 3 },
      { kind: XmlEventKind.Text, text: 'Tom & Jerry', line: 3 },
      { kind: XmlEventKind.Close, name: 'a', line: 3 }
    ]);
  });

  it('reports markup still open when the input ends', async () => {
    // Arrange
    const chunks = ['<a>\n', '<!-- never closed'];

    // Act
    const events = (await Array.fromAsync(readXmlEvents(chunksOf(chunks)))).flat();

    // Assert
    expect(events.at(-1)).toEqual({
      kind: XmlEventKind.Failure,
      code: DatErrorCode.UnfinishedMarkup,
      detail: '<!-- never close',
      line: 2
    });
  });

  it('stops at the first failure without reading further chunks', async () => {
    // Arrange
    const chunks = ['<a>&bad;</a>', '<b>'];

    // Act
    const events = (await Array.fromAsync(readXmlEvents(chunksOf(chunks)))).flat();

    // Assert
    expect(events.map((event) => event.kind)).toEqual([XmlEventKind.Open, XmlEventKind.Failure]);
  });

  it('reports a failure found in the last part of the input', async () => {
    // Arrange
    const chunks = ['<a>', 'x &bad;'];

    // Act
    const events = (await Array.fromAsync(readXmlEvents(chunksOf(chunks)))).flat();

    // Assert
    expect(events.at(-1)).toEqual({
      kind: XmlEventKind.Failure,
      code: DatErrorCode.UnknownEntity,
      detail: '&bad;',
      line: 1
    });
  });

  it('reads nothing from empty input', async () => {
    // Arrange
    const chunks: readonly string[] = [];

    // Act
    const events = (await Array.fromAsync(readXmlEvents(chunksOf(chunks)))).flat();

    // Assert
    expect(events).toEqual([]);
  });
});
