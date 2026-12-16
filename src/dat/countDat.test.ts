import { describe, expect, it } from 'vitest';

import { chunksOf } from '../../tests/fixtures/chunksOf';

import { countDat } from './countDat';
import { readDatText } from './readDatText';

describe('countDat', () => {
  it('counts games, ROMs and disks', async () => {
    // Arrange
    const xml =
      '<datafile><game name="a"><rom name="1" size="1"/><rom name="2" size="1"/><disk name="d"/></game><game name="b"/></datafile>';
    const result = await readDatText(chunksOf([xml]));
    const games = result.ok ? result.dat.games : [];

    // Act
    const counts = countDat(games);

    // Assert
    expect(counts).toEqual({ games: 2, roms: 2, disks: 1 });
  });
});
