import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { chunksOf } from '../../../tests/fixtures/chunksOf';
import { fakeGames } from '../../../tests/fixtures/fakeGames';
import { offlineListXml } from '../../../tests/fixtures/offlineListXml';
import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import type { DatResult } from '../types';
import { checkWellFormed } from '../xml/checkWellFormed';
import { readXmlEvents } from '../xml/readXmlEvents';
import { readOfflineList } from './readOfflineList';

const read = (chunks: readonly string[]): Promise<DatResult> =>
  readOfflineList(checkWellFormed(readXmlEvents(chunksOf(chunks))));

describe('readOfflineList', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('reads the configuration and every game of an OfflineList DAT split across chunks', async () => {
    // Arrange
    const dat = {
      name: faker.company.name(),
      version: String(faker.number.int({ min: 1, max: 9999 })),
      clrmamepro: '',
      games: fakeGames(4, 2)
    };
    const text = offlineListXml(dat);
    const chunks = [text.slice(0, 90), text.slice(90, 420), text.slice(420)];

    // Act
    const result = await read(chunks);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      dat: {
        header: {
          name: dat.name,
          description: dat.name,
          category: 'Nintendo Game Boy Advance',
          version: dat.version
        },
        games: dat.games.map((game) => ({
          name: game.name,
          description: game.name,
          manufacturer: 'soroe fixture',
          roms: game.roms.map((rom, index) => ({
            name: `${game.name}.${index === 0 ? 'gba' : 'sav'}`,
            size: game.roms[0]?.size,
            crc: rom.crc
          }))
        }))
      }
    });
  });

  it('stops at the first game it cannot read and names its line', async () => {
    // Arrange
    const text = '<dat>\n<games>\n<game>\n<romSize>1</romSize>\n</game>\n</games>\n</dat>';

    // Act
    const result = await read([text]);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.MissingAttribute, line: 3, detail: 'game title' }
    });
  });

  it('passes on a failure from the XML reader', async () => {
    // Arrange
    const text = '<dat>\n<games>\n';

    // Act
    const result = await read([text]);

    // Assert
    expect(result).toMatchObject({ ok: false, error: { code: DatErrorCode.UnclosedElement } });
  });
});
