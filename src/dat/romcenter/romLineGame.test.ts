import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import { romLineGame } from './romLineGame';
import type { RomLine } from './types';

interface FakeRom {
  readonly parent: string;
  readonly name: string;
  readonly description: string;
  readonly rom: string;
  readonly crc: string;
  readonly size: string;
  readonly romOf: string;
  readonly merge: string;
}

const fakeRom = (overrides: Partial<FakeRom> = {}): FakeRom => {
  const name = faker.word.noun();
  return {
    parent: name,
    name,
    description: faker.commerce.productName(),
    rom: `${faker.word.noun()}.bin`,
    crc: faker.string.hexadecimal({ length: 8, prefix: '', casing: 'lower' }),
    size: String(faker.number.int({ min: 1, max: 4_194_304 })),
    romOf: '',
    merge: '',
    ...overrides
  };
};

const romLine = (rom: FakeRom, options: Partial<RomLine> = {}): RomLine => ({
  fields: [
    '',
    rom.parent,
    faker.commerce.productName(),
    rom.name,
    rom.description,
    rom.rom,
    rom.crc,
    rom.size,
    rom.romOf,
    rom.merge,
    ''
  ],
  line: faker.number.int({ min: 1, max: 9999 }),
  legacy: false,
  resource: false,
  ...options
});

describe('romLineGame', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('starts a game from a parent ROM line', () => {
    // Arrange
    const rom = fakeRom();

    // Act
    const result = romLineGame(romLine(rom), null);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      game: {
        name: rom.name,
        description: rom.description,
        cloneOf: '',
        romOf: '',
        isBios: false,
        roms: [{ name: rom.rom, crc: rom.crc, size: Number(rom.size), merge: '' }]
      }
    });
  });

  it('reads the parent, romof and merge name of a clone ROM line', () => {
    // Arrange
    const parent = faker.word.noun();
    const rom = fakeRom({ parent, romOf: parent, merge: `${faker.word.noun()}.bin` });

    // Act
    const result = romLineGame(romLine(rom), null);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      game: { cloneOf: parent, romOf: parent, roms: [{ merge: rom.merge }] }
    });
  });

  it('adds the ROM to the open game when the line names the same game', () => {
    // Arrange
    const first = fakeRom();
    const second = fakeRom({ parent: first.name, name: first.name });
    const open = romLineGame(romLine(first), null);
    const game = open.ok ? open.game : null;

    // Act
    const result = romLineGame(romLine(second), game);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      game: { name: first.name, roms: [{ name: first.rom }, { name: second.rom }] }
    });
  });

  it('marks a game from the resources section as a BIOS', () => {
    // Arrange
    const rom = fakeRom();

    // Act
    const result = romLineGame(romLine(rom, { resource: true }), null);

    // Assert
    expect(result).toMatchObject({ ok: true, game: { isBios: true } });
  });

  it('reads the flags of the old format: a clone takes its parent and N merges the ROM', () => {
    // Arrange
    const parent = faker.word.noun();
    const merged = fakeRom({ parent, romOf: 'N', merge: 'N' });
    const own = fakeRom({ romOf: 'N', merge: 'O' });

    // Act
    const results = [merged, own].map((rom) => romLineGame(romLine(rom, { legacy: true }), null));

    // Assert
    expect(results).toMatchObject([
      { ok: true, game: { cloneOf: parent, romOf: parent, roms: [{ merge: merged.rom }] } },
      { ok: true, game: { cloneOf: '', romOf: '', roms: [{ merge: '' }] } }
    ]);
  });

  it('leaves out a missing CRC or size instead of failing', () => {
    // Arrange
    const rom = fakeRom({ crc: '', size: '' });

    // Act
    const result = romLineGame(romLine(rom), null);

    // Assert
    expect(result).toMatchObject({ ok: true, game: { roms: [{ crc: '', size: null }] } });
  });

  it('names the line of a ROM line without its leading separator or with too few fields', () => {
    // Arrange
    const rom = fakeRom();
    const line = romLine(rom);
    const lines = [
      { ...line, fields: [rom.parent, ...line.fields] },
      { ...line, fields: line.fields.slice(0, 9) }
    ];

    // Act
    const results = lines.map((each) => romLineGame(each, null));

    // Assert
    expect(results).toEqual(
      lines.map((each) => ({
        ok: false,
        error: {
          code: DatErrorCode.MalformedRomLine,
          line: each.line,
          detail: each.fields.join('¬')
        }
      }))
    );
  });

  it('refuses a ROM line without a game name, a ROM name, or with a size that is not a number', () => {
    // Arrange
    const size = faker.word.noun();
    const lines = [fakeRom({ name: '' }), fakeRom({ rom: '' }), fakeRom({ size })].map((rom) =>
      romLine(rom)
    );

    // Act
    const results = lines.map((line) => romLineGame(line, null));

    // Assert
    expect(results).toEqual([
      {
        ok: false,
        error: { code: DatErrorCode.MissingAttribute, line: lines[0]?.line, detail: 'game name' }
      },
      {
        ok: false,
        error: { code: DatErrorCode.MissingAttribute, line: lines[1]?.line, detail: 'rom name' }
      },
      {
        ok: false,
        error: {
          code: DatErrorCode.InvalidValue,
          line: lines[2]?.line,
          detail: `rom size="${size}"`
        }
      }
    ]);
  });
});
