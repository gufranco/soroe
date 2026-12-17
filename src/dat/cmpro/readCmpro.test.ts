import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { chunksOf } from '../../../tests/fixtures/chunksOf';
import { cmproText } from '../../../tests/fixtures/cmproText';
import { fakeGames } from '../../../tests/fixtures/fakeGames';
import { logiqxXml } from '../../../tests/fixtures/logiqxXml';
import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import { readLogiqx } from '../logiqx/readLogiqx';
import type { DatResult } from '../types';
import { checkWellFormed } from '../xml/checkWellFormed';
import { readXmlEvents } from '../xml/readXmlEvents';
import { readCmpro } from './readCmpro';
import { readCmproTokens } from './readCmproTokens';

const read = (chunks: readonly string[]): Promise<DatResult> =>
  readCmpro(readCmproTokens(chunksOf(chunks)));

describe('readCmpro', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('reads the same DAT from ClrMamePro text as from Logiqx XML', async () => {
    // Arrange
    const dat = {
      name: faker.company.name(),
      version: faker.date.past().toISOString().slice(0, 10),
      clrmamepro: 'header="No-Intro_NES.xml" forcemerging="full"',
      games: fakeGames(5, 3)
    };
    const fromXml = await readLogiqx(checkWellFormed(readXmlEvents(chunksOf([logiqxXml(dat)]))));
    const text = cmproText(dat);
    const chunks = [text.slice(0, 101), text.slice(101, 333), text.slice(333)];

    // Act
    const result = await read(chunks);

    // Assert
    expect(result).toEqual(fromXml);
    expect(result).toMatchObject({ ok: true, dat: { games: { length: 5 } } });
  });

  it('skips top-level blocks that hold no header or game', async () => {
    // Arrange
    const chunks = ['emulator (\n\tname x\n)\ngame ( name a )\n'];

    // Act
    const result = await read(chunks);

    // Assert
    expect(result).toMatchObject({ ok: true, dat: { games: [{ name: 'a' }] } });
  });

  it('names the block the file ends inside', async () => {
    // Arrange
    const chunks = ['game ( name a )\n\ngame (\n\tname b\n\trom ( name b.bin size 1 )\n'];

    // Act
    const result = await read(chunks);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.UnclosedBlock, line: 3, detail: 'game' }
    });
  });

  it('names a word left without a block at the end of the file', async () => {
    // Arrange
    const chunks = ['game ( name a )\ntrailing'];

    // Act
    const result = await read(chunks);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.OutOfPlace, line: 2, detail: 'trailing' }
    });
  });

  it('stops at an invalid value and reads no further', async () => {
    // Arrange
    const chunks = ['game ( name a rom ( name a.bin size big ) )\n', 'game ( name b )'];

    // Act
    const result = await read(chunks);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.InvalidValue, line: 1, detail: 'rom size="big"' }
    });
  });

  it('reports a quoted value the file never closes', async () => {
    // Arrange
    const chunks = ['game ( name "a'];

    // Act
    const result = await read(chunks);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.UnterminatedString, line: 1, detail: '"a' }
    });
  });

  it('reads an empty file as a DAT with no games', async () => {
    // Arrange
    const chunks: readonly string[] = [];

    // Act
    const result = await read(chunks);

    // Assert
    expect(result).toMatchObject({ ok: true, dat: { games: [] } });
  });
});
