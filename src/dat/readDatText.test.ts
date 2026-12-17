import { describe, expect, it } from 'vitest';

import { chunksOf } from '../../tests/fixtures/chunksOf';

import { DatErrorCode } from './datErrorCode';
import { readDatText } from './readDatText';

describe('readDatText', () => {
  it('reads a Logiqx DAT delivered in pieces', async () => {
    // Arrange
    const chunks = [
      '<datafile><header><name>N',
      'ES</name></header><game name="a"><rom name="a.n',
      'es" size="16"/></game></datafile>'
    ];

    // Act
    const result = await readDatText(chunksOf(chunks));

    // Assert
    expect(result).toMatchObject({
      ok: true,
      dat: { header: { name: 'NES' }, games: [{ name: 'a', roms: [{ name: 'a.nes', size: 16 }] }] }
    });
  });

  it('reads a ClrMamePro text DAT that starts after blank chunks', async () => {
    // Arrange
    const chunks = [
      '',
      '\n\t',
      '\nclrmamepro (\n\tname "NES"\n)\ngame ( name a',
      ' rom ( name a.nes size 16 ) )\n'
    ];

    // Act
    const result = await readDatText(chunksOf(chunks));

    // Assert
    expect(result).toMatchObject({
      ok: true,
      dat: { header: { name: 'NES' }, games: [{ name: 'a', roms: [{ name: 'a.nes', size: 16 }] }] }
    });
  });

  it('reads a RomCenter DAT that starts after blank lines and names lines from the file start', async () => {
    // Arrange
    const chunks = [
      '\r\n',
      '[EMULATOR]\r\nrefname=NES\r\n[GAMES]\r\n',
      '\u00ACa\u00AC\u00ACa\u00AC\u00ACa.nes\u00AC\u00AC16\u00AC\u00AC\u00AC\r\n'
    ];

    // Act
    const result = await readDatText(chunksOf(chunks));

    // Assert
    expect(result).toMatchObject({
      ok: true,
      dat: { header: { name: 'NES' }, games: [{ name: 'a', roms: [{ name: 'a.nes', size: 16 }] }] }
    });
  });

  it('reads a DOSCenter DAT that starts after blank lines and names lines from the file start', async () => {
    // Arrange
    const chunks = [
      '\r\n',
      'doscenter (\r\nName: DOS\r\n)\r\ngame (\r\nname a.zip\r\n',
      'file ( name A.EXE size 16 crc 0000abcd )\r\n)\r\n'
    ];

    // Act
    const result = await readDatText(chunksOf(chunks));

    // Assert
    expect(result).toMatchObject({
      ok: true,
      dat: {
        header: { name: 'DOS' },
        games: [{ name: 'a.zip', roms: [{ name: 'A.EXE', size: 16, crc: '0000abcd' }] }]
      }
    });
  });

  it('reads an empty file as XML and says it has no element', async () => {
    // Arrange
    const chunks = [' \n'];

    // Act
    const result = await readDatText(chunksOf(chunks));

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.NoRoot, line: 1, detail: '' }
    });
  });
});
