import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import { gameEntry } from '../logiqx/gameEntry';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import { DosCenterBlock } from './dosCenterBlock';
import { dosCenterStep } from './dosCenterStep';
import type { DosCenterState } from './types';

const START: DosCenterState = { block: null, header: {}, game: null };

const inBlock = (kind: DosCenterBlock, key: string): DosCenterState => ({
  ...START,
  block: { kind, key, line: 4 },
  game: kind === DosCenterBlock.Game ? gameEntry.read({}) : null
});

describe('dosCenterStep', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('skips blank lines and lines starting with #', () => {
    // Arrange
    const lines = ['   ', `# ${faker.lorem.words(3)}`];

    // Act
    const steps = lines.map((text, index) => dosCenterStep(START, { text, line: index + 1 }));

    // Assert
    expect(steps).toEqual([
      { state: START, item: null },
      { state: START, item: null }
    ]);
  });

  it('opens the header block and a game block with an empty game', () => {
    // Arrange
    const lines = [
      { text: '  DOSCenter (', line: 1 },
      { text: 'game (', line: 9 }
    ];

    // Act
    const steps = lines.map((line) => dosCenterStep(START, line));

    // Assert
    expect(steps.map((step) => step.state)).toEqual([
      { ...START, block: { kind: DosCenterBlock.Header, key: 'DOSCenter', line: 1 } },
      {
        ...START,
        block: { kind: DosCenterBlock.Game, key: 'game', line: 9 },
        game: gameEntry.read({})
      }
    ]);
  });

  it('stops at a line outside any block that does not open one', () => {
    // Arrange
    const text = `name ${faker.word.noun()}`;

    // Act
    const step = dosCenterStep(START, { text, line: 2 });

    // Assert
    expect(step.item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.MalformedDosCenterLine, line: 2, detail: text }
    });
  });

  it('keeps the first value of each header key', () => {
    // Arrange
    const state = inBlock(DosCenterBlock.Header, 'DOSCenter');
    const first = faker.company.name();
    const once = dosCenterStep(state, { text: `Name: ${first}`, line: 5 });

    // Act
    const twice = dosCenterStep(once.state, { text: `Name: ${faker.word.noun()}`, line: 6 });

    // Assert
    expect(twice).toEqual({ state: { ...state, header: { name: first } }, item: null });
  });

  it('stops at a header line that is not a key and a value', () => {
    // Arrange
    const state = inBlock(DosCenterBlock.Header, 'DOSCenter');
    const text = faker.lorem.words(2);

    // Act
    const step = dosCenterStep(state, { text, line: 6 });

    // Assert
    expect(step.item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.MalformedDosCenterLine, line: 6, detail: text }
    });
  });

  it('reads the lines of a game and emits the game when its block closes', () => {
    // Arrange
    const name = faker.commerce.productName();
    const state = inBlock(DosCenterBlock.Game, 'game');
    const named = dosCenterStep(state, { text: `name ${name}`, line: 5 });

    // Act
    const closed = dosCenterStep(named.state, { text: ')', line: 6 });

    // Assert
    expect(closed).toEqual({
      state: START,
      item: { kind: LogiqxItemKind.Game, game: { ...gameEntry.read({}), name } }
    });
  });

  it('stops at the opening line of a game that closes without a name', () => {
    // Arrange
    const state = inBlock(DosCenterBlock.Game, 'game');

    // Act
    const step = dosCenterStep(state, { text: ')', line: 8 });

    // Assert
    expect(step.item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.MissingAttribute, line: 4, detail: 'game name' }
    });
  });

  it('closes the header block and skips every line of a block it does not know', () => {
    // Arrange
    const header = inBlock(DosCenterBlock.Header, 'DOSCenter');
    const other = inBlock(DosCenterBlock.Other, faker.word.noun());
    const cases = [
      { state: header, text: ')' },
      { state: other, text: faker.lorem.words(4) },
      { state: other, text: ')' }
    ];

    // Act
    const steps = cases.map((input) => dosCenterStep(input.state, { text: input.text, line: 7 }));

    // Assert
    expect(steps).toEqual([
      { state: START, item: null },
      { state: other, item: null },
      { state: START, item: null }
    ]);
  });
});
