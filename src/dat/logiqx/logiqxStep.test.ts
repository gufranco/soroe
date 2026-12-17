import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../datErrorCode';
import type { XmlEvent } from '../xml/types';
import { XmlEventKind } from '../xml/xmlEventKind';
import { LogiqxItemKind } from './logiqxItemKind';
import { logiqxStep } from './logiqxStep';
import type { LogiqxItem, LogiqxState } from './types';

const START: LogiqxState = { path: [], header: null, game: null, text: '' };

const open = (name: string, attributes: Readonly<Record<string, string>> = {}): XmlEvent => ({
  kind: XmlEventKind.Open,
  name,
  attributes,
  line: 1
});
const close = (name: string): XmlEvent => ({ kind: XmlEventKind.Close, name, line: 1 });
const text = (value: string): XmlEvent => ({ kind: XmlEventKind.Text, text: value, line: 1 });

const run = (events: readonly XmlEvent[]): readonly LogiqxItem[] =>
  events.reduce<{ readonly state: LogiqxState; readonly items: readonly LogiqxItem[] }>(
    (done, event) => {
      const step = logiqxStep(done.state, event);
      return {
        state: step.state,
        items: step.item === null ? done.items : [...done.items, step.item]
      };
    },
    { state: START, items: [] }
  ).items;

describe('logiqxStep', () => {
  it('ignores elements outside the DTD at every depth', () => {
    // Arrange
    const events = [
      open('datafile'),
      open('notes'),
      text('free text'),
      close('notes'),
      open('game', { name: 'a' }),
      open('driver', { status: 'good' }),
      open('nested'),
      close('nested'),
      close('driver'),
      close('game'),
      close('datafile')
    ];

    // Act
    const items = run(events);

    // Assert
    expect(items.map((item) => item.kind)).toEqual([LogiqxItemKind.Root, LogiqxItemKind.Game]);
  });

  it('ignores children of an element it does not model', () => {
    // Arrange
    const events = [open('datafile'), open('notes'), open('rom', { name: 'x' }), close('rom')];

    // Act
    const items = run(events);

    // Assert
    expect(items.map((item) => item.kind)).toEqual([LogiqxItemKind.Root]);
  });

  it('turns a tokenizer failure into a failure item', () => {
    // Arrange
    const failure: XmlEvent = {
      kind: XmlEventKind.Failure,
      code: DatErrorCode.UnknownEntity,
      detail: '&x;',
      line: 4
    };

    // Act
    const step = logiqxStep(START, failure);

    // Assert
    expect(step.item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.UnknownEntity, line: 4, detail: '&x;' }
    });
  });

  it('refuses invalid attributes on the root, a game and a game child', () => {
    // Arrange
    const runs = [
      [open('datafile', { debug: 'maybe' })],
      [open('datafile'), open('game')],
      [open('datafile'), open('game', { name: 'a' }), open('rom', { name: 'b', size: 'big' })],
      [open('datafile'), open('header'), open('clrmamepro', { forcemerging: 'all' })]
    ];

    // Act
    const lasts = runs.map((events) => run(events).at(-1));

    // Assert
    expect(lasts).toEqual([
      {
        kind: LogiqxItemKind.Failure,
        error: { code: DatErrorCode.InvalidValue, line: 1, detail: 'datafile debug="maybe"' }
      },
      {
        kind: LogiqxItemKind.Failure,
        error: { code: DatErrorCode.MissingAttribute, line: 1, detail: 'game name' }
      },
      {
        kind: LogiqxItemKind.Failure,
        error: { code: DatErrorCode.InvalidValue, line: 1, detail: 'rom size="big"' }
      },
      {
        kind: LogiqxItemKind.Failure,
        error: {
          code: DatErrorCode.InvalidValue,
          line: 1,
          detail: 'clrmamepro forcemerging="all"'
        }
      }
    ]);
  });
});
