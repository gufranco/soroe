import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import { EMPTY_HEADER } from '../logiqx/emptyHeader';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import { XmlEventKind } from '../xml/xmlEventKind';
import { offlineListStep } from './offlineListStep';
import type { OfflineListState, OpenGame } from './types';

const START: OfflineListState = {
  path: [],
  text: '',
  extension: '',
  configuration: {},
  game: null
};

const at = (path: readonly string[], extra: Partial<OfflineListState> = {}): OfflineListState => ({
  ...START,
  path,
  ...extra
});

const emptyGame = (line: number): OpenGame => ({ line, fields: {}, roms: [] });

const crc32 = (): string => faker.string.hexadecimal({ length: 8, prefix: '', casing: 'upper' });

describe('offlineListStep', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('opens a game at its line inside games', () => {
    // Arrange
    const state = at(['dat', 'games'], { text: '\n  ' });

    // Act
    const step = offlineListStep(state, {
      kind: XmlEventKind.Open,
      name: 'game',
      attributes: {},
      line: 7
    });

    // Assert
    expect(step).toEqual({
      state: at(['dat', 'games', 'game'], { game: emptyGame(7) }),
      item: null
    });
  });

  it('keeps the extension of a romCRC, or none when it has no extension', () => {
    // Arrange
    const state = at(['dat', 'games', 'game', 'files'], { game: emptyGame(2) });
    const opens = [{ extension: '.gba' }, {}].map((attributes) => ({
      kind: XmlEventKind.Open as const,
      name: 'romCRC',
      attributes,
      line: 5
    }));

    // Act
    const steps = opens.map((event) => offlineListStep(state, event));

    // Assert
    expect(steps.map((step) => step.state.extension)).toEqual(['.gba', '']);
  });

  it('adds a closed romCRC to the game with its extension, trimmed text and line', () => {
    // Arrange
    const crc = crc32();
    const path = ['dat', 'games', 'game', 'files', 'romCRC'];
    const state = at(path, { text: ` ${crc} `, extension: '.nds', game: emptyGame(2) });

    // Act
    const step = offlineListStep(state, { kind: XmlEventKind.Close, name: 'romCRC', line: 9 });

    // Assert
    expect(step).toEqual({
      state: at(path.slice(0, -1), {
        extension: '.nds',
        game: { ...emptyGame(2), roms: [{ extension: '.nds', crc, line: 9 }] }
      }),
      item: null
    });
  });

  it('records the text of a game element and skips deeper elements', () => {
    // Arrange
    const title = faker.commerce.productName();
    const titled = at(['dat', 'games', 'game', 'title'], { text: title, game: emptyGame(2) });
    const deeper = at(['dat', 'games', 'game', 'files', 'other'], { game: emptyGame(2) });

    // Act
    const steps = [
      { state: titled, name: 'title' },
      { state: deeper, name: 'other' }
    ].map((input) =>
      offlineListStep(input.state, { kind: XmlEventKind.Close, name: input.name, line: 3 })
    );

    // Assert
    expect(steps.map((step) => step.state.game)).toEqual([
      { ...emptyGame(2), fields: { title } },
      emptyGame(2)
    ]);
  });

  it('emits the game when its element closes', () => {
    // Arrange
    const title = faker.commerce.productName();
    const game = { line: 2, fields: { title }, roms: [] };
    const state = at(['dat', 'games', 'game'], { game });

    // Act
    const step = offlineListStep(state, { kind: XmlEventKind.Close, name: 'game', line: 20 });

    // Assert
    expect(step.state).toEqual(at(['dat', 'games']));
    expect(step.item).toMatchObject({ kind: LogiqxItemKind.Game, game: { name: title } });
  });

  it('records configuration elements and skips any other element outside games', () => {
    // Arrange
    const datName = faker.company.name();
    const cases = [
      { path: ['dat', 'configuration', 'datName'], text: ` ${datName}\n` },
      { path: ['dat', 'configuration', 'infos', 'title'], text: 'x' },
      { path: ['dat', 'gui', 'images'], text: 'y' }
    ];

    // Act
    const steps = cases.map((input) =>
      offlineListStep(at(input.path, { text: input.text }), {
        kind: XmlEventKind.Close,
        name: input.path.at(-1) ?? '',
        line: 3
      })
    );

    // Assert
    expect(steps.map((step) => step.state.configuration)).toEqual([{ datName }, {}, {}]);
  });

  it('emits the header when the root closes', () => {
    // Arrange
    const datName = faker.company.name();
    const state = at(['dat'], { configuration: { datName } });

    // Act
    const step = offlineListStep(state, { kind: XmlEventKind.Close, name: 'dat', line: 30 });

    // Assert
    expect(step).toEqual({
      state: at([], { configuration: { datName } }),
      item: {
        kind: LogiqxItemKind.Header,
        header: { ...EMPTY_HEADER, name: datName, description: datName }
      }
    });
  });

  it('gathers text that arrives in pieces', () => {
    // Arrange
    const state = at(['dat', 'configuration', 'datName'], { text: 'Nin' });

    // Act
    const step = offlineListStep(state, { kind: XmlEventKind.Text, text: 'tendo', line: 3 });

    // Assert
    expect(step.state.text).toBe('Nintendo');
  });

  it('passes on a failure from the XML reader', () => {
    // Arrange
    const detail = faker.word.noun();

    // Act
    const step = offlineListStep(START, {
      kind: XmlEventKind.Failure,
      code: DatErrorCode.UnclosedElement,
      detail,
      line: 12
    });

    // Assert
    expect(step).toEqual({
      state: START,
      item: {
        kind: LogiqxItemKind.Failure,
        error: { code: DatErrorCode.UnclosedElement, line: 12, detail }
      }
    });
  });
});
