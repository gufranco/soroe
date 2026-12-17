import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import { gameEntry } from '../logiqx/gameEntry';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import { RomStatus } from '../romStatus';
import { DosCenterBlock } from './dosCenterBlock';
import { gameLine } from './gameLine';
import type { DosCenterState } from './types';

const GAME = gameEntry.read({});

const openGame = (): DosCenterState => ({
  block: { kind: DosCenterBlock.Game, key: 'game', line: 1 },
  header: {},
  game: GAME
});

describe('gameLine', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('names the game with the rest of the line, dropping quotes', () => {
    // Arrange
    const state = openGame();
    const name = `${faker.commerce.productName()} (1994)(${faker.company.name()})`;

    // Act
    const step = gameLine(state, GAME, { text: `name "${name}"`, line: 2 });

    // Assert
    expect(step).toEqual({ state: { ...state, game: { ...GAME, name } }, item: null });
  });

  it('reads a bare name line as an empty name', () => {
    // Arrange
    const state = openGame();

    // Act
    const step = gameLine(state, GAME, { text: 'NAME', line: 2 });

    // Assert
    expect(step.state.game?.name).toBe('');
  });

  it('adds a file line to the game as a ROM with its date', () => {
    // Arrange
    const state = openGame();
    const crc = faker.string.hexadecimal({ length: 8, prefix: '', casing: 'upper' });
    const text = `file ( name SETUP.EXE size 2048 date 1995/07/01 09:15:00 crc ${crc} )`;

    // Act
    const step = gameLine(state, GAME, { text, line: 3 });

    // Assert
    expect(step.item).toBeNull();
    expect(step.state.game?.roms).toEqual([
      {
        name: 'SETUP.EXE',
        size: 2048,
        crc: crc.toLowerCase(),
        md5: '',
        sha1: '',
        sha256: '',
        merge: '',
        status: RomStatus.Good,
        date: '1995/07/01 09:15:00'
      }
    ]);
  });

  it('stops at a file line whose size is not a number', () => {
    // Arrange
    const state = openGame();
    const size = faker.word.noun();

    // Act
    const step = gameLine(state, GAME, { text: `file ( name A.EXE size ${size} )`, line: 7 });

    // Assert
    expect(step).toEqual({
      state,
      item: {
        kind: LogiqxItemKind.Failure,
        error: { code: DatErrorCode.InvalidValue, line: 7, detail: `file size="${size}"` }
      }
    });
  });

  it('stops at a file line that does not close on the same line', () => {
    // Arrange
    const state = openGame();
    const text = 'file ( name A.EXE size 1';

    // Act
    const step = gameLine(state, GAME, { text, line: 4 });

    // Assert
    expect(step.item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.MalformedDosCenterLine, line: 4, detail: text }
    });
  });

  it('skips any other line inside a game', () => {
    // Arrange
    const state = openGame();

    // Act
    const step = gameLine(state, GAME, { text: `description ${faker.lorem.words(2)}`, line: 5 });

    // Assert
    expect(step).toEqual({ state, item: null });
  });
});
