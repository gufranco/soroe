import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import { gameEntry } from '../logiqx/gameEntry';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import { RomStatus } from '../romStatus';
import { offlineListGame } from './offlineListGame';

const crc32 = (): string => faker.string.hexadecimal({ length: 8, prefix: '', casing: 'upper' });

describe('offlineListGame', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('names each ROM after the title and its extension, with the game size', () => {
    // Arrange
    const title = faker.commerce.productName();
    const publisher = faker.company.name();
    const comment = faker.lorem.sentence();
    const crcs = [crc32(), crc32(), crc32()];
    const game = {
      line: 4,
      fields: { title, publisher, comment, romSize: '33554432', releaseNumber: '0042' },
      roms: [
        { extension: '.gba', crc: crcs[0] ?? '', line: 9 },
        { extension: 'sav', crc: crcs[1] ?? '', line: 10 },
        { extension: '', crc: crcs[2] ?? '', line: 11 }
      ]
    };

    // Act
    const item = offlineListGame(game);

    // Assert
    const rom = { size: 33_554_432, md5: '', sha1: '', sha256: '', merge: '', date: '' };
    expect(item).toEqual({
      kind: LogiqxItemKind.Game,
      game: {
        ...gameEntry.read({ name: title }),
        description: title,
        manufacturer: publisher,
        comments: [comment],
        roms: [
          { ...rom, name: `${title}.gba`, crc: crcs[0]?.toLowerCase(), status: RomStatus.Good },
          { ...rom, name: `${title}.sav`, crc: crcs[1]?.toLowerCase(), status: RomStatus.Good },
          { ...rom, name: title, crc: crcs[2]?.toLowerCase(), status: RomStatus.Good }
        ]
      }
    });
  });

  it('leaves the size unknown and the comments empty when the game gives neither', () => {
    // Arrange
    const title = faker.commerce.productName();
    const game = {
      line: 2,
      fields: { title },
      roms: [{ extension: '.nes', crc: crc32(), line: 3 }]
    };

    // Act
    const item = offlineListGame(game);

    // Assert
    expect(item).toMatchObject({
      kind: LogiqxItemKind.Game,
      game: { comments: [], manufacturer: '', roms: [{ name: `${title}.nes`, size: null }] }
    });
  });

  it('stops at the opening line of a game without a title', () => {
    // Arrange
    const game = { line: 6, fields: { romSize: '1' }, roms: [] };

    // Act
    const item = offlineListGame(game);

    // Assert
    expect(item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.MissingAttribute, line: 6, detail: 'game title' }
    });
  });

  it('stops at a romSize that is not a number', () => {
    // Arrange
    const romSize = faker.word.noun();
    const game = { line: 6, fields: { title: faker.word.noun(), romSize }, roms: [] };

    // Act
    const item = offlineListGame(game);

    // Assert
    expect(item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.InvalidValue, line: 6, detail: `game romSize="${romSize}"` }
    });
  });

  it('stops at the line of a romCRC that is not a CRC32', () => {
    // Arrange
    const crc = faker.word.noun();
    const game = {
      line: 6,
      fields: { title: faker.word.noun() },
      roms: [
        { extension: '.gb', crc: crc32(), line: 8 },
        { extension: '.gb', crc, line: 9 }
      ]
    };

    // Act
    const item = offlineListGame(game);

    // Assert
    expect(item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.InvalidValue, line: 9, detail: `romCRC crc="${crc}"` }
    });
  });
});
