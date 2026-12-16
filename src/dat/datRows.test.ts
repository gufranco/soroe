import { describe, expect, it } from 'vitest';

import { chunksOf } from '../../tests/fixtures/chunksOf';

import { readDatText } from './readDatText';
import { datRows } from './datRows';

const XML = `<datafile>
  <game name="Alpha (USA)">
    <rom name="Alpha (USA).nes" size="40976" crc="AABBCCDD" md5="00112233445566778899aabbccddeeff" sha1="0123456789abcdef0123456789abcdef01234567"/>
    <disk name="alpha" sha1="89abcdef0123456789abcdef0123456789abcdef"/>
  </game>
  <game name="Beta (Japan)"/>
</datafile>`;

describe('datRows', () => {
  it('makes one row per ROM and disk, and one for a game with neither', async () => {
    // Arrange
    const result = await readDatText(chunksOf([XML]));
    const games = result.ok ? result.dat.games : [];

    // Act
    const rows = datRows(games);

    // Assert
    expect(rows).toEqual([
      {
        game: 'Alpha (USA)',
        item: 'Alpha (USA).nes',
        size: 40976,
        crc: 'aabbccdd',
        md5: '00112233445566778899aabbccddeeff',
        sha1: '0123456789abcdef0123456789abcdef01234567',
        key: 'alpha (usa)\nalpha (usa).nes\naabbccdd\n00112233445566778899aabbccddeeff\n0123456789abcdef0123456789abcdef01234567'
      },
      {
        game: 'Alpha (USA)',
        item: 'alpha',
        size: null,
        crc: '',
        md5: '',
        sha1: '89abcdef0123456789abcdef0123456789abcdef',
        key: 'alpha (usa)\nalpha\n\n\n89abcdef0123456789abcdef0123456789abcdef'
      },
      {
        game: 'Beta (Japan)',
        item: '',
        size: null,
        crc: '',
        md5: '',
        sha1: '',
        key: 'beta (japan)\n\n\n\n'
      }
    ]);
  });
});
