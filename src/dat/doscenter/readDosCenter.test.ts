import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { chunksOf } from '../../../tests/fixtures/chunksOf';
import { dosCenterText } from '../../../tests/fixtures/dosCenterText';
import { fakeGames } from '../../../tests/fixtures/fakeGames';
import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import { textLines } from '../textLines';
import type { DatResult } from '../types';
import { readDosCenter } from './readDosCenter';

const read = (chunks: readonly string[]): Promise<DatResult> =>
  readDosCenter(textLines(chunksOf(chunks)));

describe('readDosCenter', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('reads the header, every game and every file of a DOSCenter DAT split across chunks', async () => {
    // Arrange
    const dat = {
      name: faker.company.name(),
      version: faker.date.past().toISOString().slice(0, 10),
      clrmamepro: '',
      games: fakeGames(4, 3)
    };
    const text = dosCenterText(dat);
    const chunks = [text.slice(0, 61), text.slice(61, 333), text.slice(333)];

    // Act
    const result = await read(chunks);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      dat: {
        header: {
          name: dat.name,
          description: dat.name,
          version: dat.version,
          author: 'soroe fixture'
        },
        games: dat.games.map((game) => ({
          name: game.name,
          roms: game.roms.map((rom) => ({
            name: rom.name,
            size: rom.size,
            crc: rom.crc,
            date: '1996/03/14 12:30:00'
          }))
        }))
      }
    });
  });

  it('stops at the first line it cannot read and names it', async () => {
    // Arrange
    const word = faker.word.noun();

    // Act
    const result = await read([`DOSCenter (\nName: ${faker.company.name()}\n`, `${word}\n)\n`]);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.MalformedDosCenterLine, line: 3, detail: word }
    });
  });

  it('names the block that is still open when the file ends', async () => {
    // Arrange
    const text = `DOSCenter (\n)\n\ngame (\nname ${faker.word.noun()}\n`;

    // Act
    const result = await read([text]);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.UnclosedBlock, line: 4, detail: 'game' }
    });
  });
});
