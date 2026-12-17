import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { chunksOf } from '../../../tests/fixtures/chunksOf';
import { fakeGames } from '../../../tests/fixtures/fakeGames';
import { romCenterText } from '../../../tests/fixtures/romCenterText';
import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import { SetMode } from '../setMode';
import { textLines } from '../textLines';
import type { DatResult } from '../types';
import { readRomCenter } from './readRomCenter';

const read = (chunks: readonly string[]): Promise<DatResult> =>
  readRomCenter(textLines(chunksOf(chunks)));

describe('readRomCenter', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('reads the header, every game and every ROM of a RomCenter DAT split across chunks', async () => {
    // Arrange
    const dat = {
      name: faker.company.name(),
      version: faker.date.past().toISOString().slice(0, 10),
      clrmamepro: '',
      games: fakeGames(4, 3)
    };
    const text = romCenterText(dat);
    const chunks = [text.slice(0, 77), text.slice(77, 301), text.slice(301)];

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
          author: 'soroe fixture',
          romcenter: { plugin: 'arcade.dll', romMode: SetMode.Unmerged }
        },
        games: dat.games.map((game) => ({
          name: game.name,
          description: game.description,
          roms: game.roms.map((rom) => ({ name: rom.name, size: rom.size, crc: rom.crc }))
        }))
      }
    });
  });

  it('reads a DAT with no games', async () => {
    // Arrange
    const refname = faker.word.noun();

    // Act
    const result = await read([`[EMULATOR]\nrefname=${refname}\n`]);

    // Assert
    expect(result).toMatchObject({ ok: true, dat: { header: { name: refname }, games: [] } });
  });

  it('stops at the first line it cannot read and names it', async () => {
    // Arrange
    const word = faker.word.noun();

    // Act
    const result = await read([
      `[CREDITS]\nauthor=${faker.person.fullName()}\n`,
      `${word}\n[GAMES]\n`
    ]);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.MalformedSetting, line: 3, detail: word }
    });
  });
});
