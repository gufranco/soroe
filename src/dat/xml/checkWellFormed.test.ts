import { describe, expect, it } from 'vitest';

import { chunksOf } from '../../../tests/fixtures/chunksOf';

import { DatErrorCode } from '../datErrorCode';
import { checkWellFormed } from './checkWellFormed';
import { readXmlEvents } from './readXmlEvents';
import type { XmlEvent } from './types';

const check = (text: string): Promise<XmlEvent[]> =>
  Array.fromAsync(checkWellFormed(readXmlEvents(chunksOf([text])))).then((batches) =>
    batches.flat()
  );

describe('checkWellFormed', () => {
  it('passes a well-formed document through unchanged', async () => {
    // Arrange
    const text = '<?xml version="1.0"?>\n<a><b/>text</a>\n';
    const raw = (await Array.fromAsync(readXmlEvents(chunksOf([text])))).flat();

    // Act
    const events = await check(text);

    // Assert
    expect(events).toEqual(raw);
  });

  it('reports each kind of structural mistake with its line', async () => {
    // Arrange
    const texts = [
      'clrmamepro (\n\tname "x"\n)',
      '<a></b>',
      '<a/>\n<b/>',
      '<a>\n<b>\n</b>',
      '<!-- only a comment -->',
      ''
    ];

    // Act
    const lasts = await Promise.all(texts.map(async (text) => (await check(text)).at(-1)));

    // Assert
    expect(lasts).toEqual([
      { kind: 'failure', code: DatErrorCode.TextOutsideRoot, detail: 'clrmamepro (', line: 1 },
      { kind: 'failure', code: DatErrorCode.MismatchedTag, detail: 'b', line: 1 },
      { kind: 'failure', code: DatErrorCode.SecondRoot, detail: 'b', line: 2 },
      { kind: 'failure', code: DatErrorCode.UnclosedElement, detail: 'a', line: 3 },
      { kind: 'failure', code: DatErrorCode.NoRoot, detail: '', line: 1 },
      { kind: 'failure', code: DatErrorCode.NoRoot, detail: '', line: 1 }
    ]);
  });

  it('stops after a failure from the tokenizer', async () => {
    // Arrange
    const text = '<a>&bad;</a><b>';

    // Act
    const events = await check(text);

    // Assert
    expect(events.map((event) => event.kind)).toEqual(['open', 'failure']);
  });
});
