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

  it('names line 1 for a ClrMamePro text DAT, which is not XML', async () => {
    // Arrange
    const chunks = ['clrmamepro (\n\tname "NES"\n)\n'];

    // Act
    const result = await readDatText(chunksOf(chunks));

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.TextOutsideRoot, line: 1, detail: 'clrmamepro (' }
    });
  });
});
