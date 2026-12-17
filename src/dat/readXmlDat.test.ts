import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { chunksOf } from '../../tests/fixtures/chunksOf';
import { seedFromName } from '../../tests/fixtures/seedFromName';
import { DatErrorCode } from './datErrorCode';
import { readXmlDat } from './readXmlDat';
import type { DatResult } from './types';
import { checkWellFormed } from './xml/checkWellFormed';
import { readXmlEvents } from './xml/readXmlEvents';

const read = (text: string): Promise<DatResult> =>
  readXmlDat(checkWellFormed(readXmlEvents(chunksOf([text]))));

describe('readXmlDat', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('reads a DAT whose root is dat as OfflineList', async () => {
    // Arrange
    const title = faker.commerce.productName();
    const text = `<dat><games><game><title>${title}</title><files><romCRC extension=".gb">0000ABCD</romCRC></files></game></games></dat>`;

    // Act
    const result = await read(text);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      dat: { games: [{ name: title, roms: [{ name: `${title}.gb`, crc: '0000abcd' }] }] }
    });
  });

  it('reads any other root as Logiqx', async () => {
    // Arrange
    const name = faker.word.noun();
    const text = `<datafile><game name="${name}"><rom name="a.bin" size="1"/></game></datafile>`;

    // Act
    const result = await read(text);

    // Assert
    expect(result).toMatchObject({ ok: true, dat: { games: [{ name }] } });
  });

  it('lets the Logiqx reader report a file with no element', async () => {
    // Arrange
    const text = '   ';

    // Act
    const result = await read(text);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.NoRoot, line: 1, detail: '' }
    });
  });
});
