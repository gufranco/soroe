import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import { ROM_CENTER_SEPARATOR } from './romCenterSeparator';
import { RomCenterSection } from './romCenterSection';
import { romCenterStep } from './romCenterStep';
import type { RomCenterState } from './types';

const START: RomCenterState = { section: null, values: {}, game: null };

const at = (section: RomCenterSection, values: RomCenterState['values'] = {}): RomCenterState => ({
  ...START,
  section,
  values
});

const romText = (game: string, parent = game, flags: readonly string[] = ['', '']): string =>
  [
    '',
    parent,
    faker.commerce.productName(),
    game,
    faker.commerce.productName(),
    `${faker.word.noun()}.bin`,
    faker.string.hexadecimal({ length: 8, prefix: '', casing: 'lower' }),
    String(faker.number.int({ min: 1, max: 65_536 })),
    ...flags,
    ''
  ].join(ROM_CENTER_SEPARATOR);

const line = (text: string): { readonly text: string; readonly line: number } => ({
  text,
  line: faker.number.int({ min: 1, max: 9999 })
});

describe('romCenterStep', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('skips blank lines and comments', () => {
    // Arrange
    const lines = ['', '   ', `; ${faker.lorem.sentence()}`].map(line);

    // Act
    const steps = lines.map((each) => romCenterStep(START, each));

    // Assert
    expect(steps).toEqual(lines.map(() => ({ state: START, item: null })));
  });

  it('enters the section a header line names', () => {
    // Arrange
    const header = line(' [EMULATOR] ');

    // Act
    const step = romCenterStep(START, header);

    // Assert
    expect(step).toEqual({ state: at(RomCenterSection.Emulator), item: null });
  });

  it('refuses a line before any section header', () => {
    // Arrange
    const text = line(`${faker.word.noun()}=${faker.word.noun()}`);

    // Act
    const step = romCenterStep(START, text);

    // Assert
    expect(step.item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.OutsideSection, line: text.line, detail: text.text }
    });
  });

  it('stores a setting under its section with the key in lower case, the last value winning', () => {
    // Arrange
    const author = faker.person.fullName();
    const state = at(RomCenterSection.Credits, {
      [RomCenterSection.Credits]: { author: faker.person.fullName() }
    });

    // Act
    const step = romCenterStep(state, line(`Author = ${author} `));

    // Assert
    expect(step).toEqual({
      state: at(RomCenterSection.Credits, { [RomCenterSection.Credits]: { author } }),
      item: null
    });
  });

  it('refuses a setting without an equals sign and a split or merge flag it cannot read', () => {
    // Arrange
    const word = faker.word.noun();
    const texts = [line(word), line(`split=${word}`), line(`merge=${word}`)];
    const states = [RomCenterSection.Credits, RomCenterSection.Dat, RomCenterSection.Dat].map(
      (section) => at(section)
    );

    // Act
    const items = texts.map((text, index) => romCenterStep(states[index] ?? START, text).item);

    // Assert
    expect(items).toEqual([
      {
        kind: LogiqxItemKind.Failure,
        error: { code: DatErrorCode.MalformedSetting, line: texts[0]?.line, detail: word }
      },
      {
        kind: LogiqxItemKind.Failure,
        error: {
          code: DatErrorCode.InvalidValue,
          line: texts[1]?.line,
          detail: `DAT split="${word}"`
        }
      },
      {
        kind: LogiqxItemKind.Failure,
        error: {
          code: DatErrorCode.InvalidValue,
          line: texts[2]?.line,
          detail: `DAT merge="${word}"`
        }
      }
    ]);
  });

  it('ignores the lines of a section it does not know', () => {
    // Arrange
    const state = at(RomCenterSection.Other);

    // Act
    const step = romCenterStep(state, line(faker.lorem.sentence()));

    // Assert
    expect(step).toEqual({ state, item: null });
  });

  it('opens a game and hands back the finished one when the next game starts', () => {
    // Arrange
    const first = faker.word.noun();
    const second = `${first}x`;
    const opened = romCenterStep(at(RomCenterSection.Games), line(romText(first))).state;
    const again = romCenterStep(opened, line(romText(first))).state;

    // Act
    const step = romCenterStep(again, line(romText(second)));

    // Assert
    expect(opened.game).toMatchObject({ name: first, roms: { length: 1 } });
    expect(step.item).toMatchObject({
      kind: LogiqxItemKind.Game,
      game: { name: first, roms: { length: 2 } }
    });
    expect(step.state.game).toMatchObject({ name: second, roms: { length: 1 } });
  });

  it('reads resources as BIOS sets and the flags of a 1.x DAT', () => {
    // Arrange
    const parent = faker.word.noun();
    const legacy = { [RomCenterSection.Dat]: { version: '1.92' } };

    // Act
    const steps = [
      romCenterStep(at(RomCenterSection.Resources), line(romText(parent))),
      romCenterStep(
        at(RomCenterSection.Games, legacy),
        line(romText(`${parent}x`, parent, ['N', 'N']))
      )
    ];

    // Assert
    expect(steps.map((step) => step.state.game)).toMatchObject([
      { isBios: true },
      { cloneOf: parent, romOf: parent, isBios: false }
    ]);
  });

  it('hands back the error of a ROM line it cannot read', () => {
    // Arrange
    const text = line(faker.word.noun());

    // Act
    const step = romCenterStep(at(RomCenterSection.Games), text);

    // Assert
    expect(step.item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.MalformedRomLine, line: text.line, detail: text.text }
    });
  });
});
