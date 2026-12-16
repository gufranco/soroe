import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { chunksOf } from '../../../tests/fixtures/chunksOf';

import { fakeGames } from '../../../tests/fixtures/fakeGames';
import { logiqxXml } from '../../../tests/fixtures/logiqxXml';
import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import { ForceMerging } from '../forceMerging';
import { RomStatus } from '../romStatus';
import type { DatResult } from '../types';
import { checkWellFormed } from '../xml/checkWellFormed';
import { readXmlEvents } from '../xml/readXmlEvents';
import { readLogiqx } from './readLogiqx';

const read = (text: string): Promise<DatResult> =>
  readLogiqx(checkWellFormed(readXmlEvents(chunksOf([text]))));

const FULL_DTD = `<?xml version="1.0"?>
<datafile build="1.0" debug="yes">
  <header>
    <name>Arcade</name>
    <description>Arcade sets</description>
    <category>Arcade</category>
    <version>20261216</version>
    <date>2026-12-16</date>
    <author>Someone</author>
    <email>dats@invalid.test</email>
    <homepage>Home</homepage>
    <url>https://invalid.test/</url>
    <comment>Note</comment>
    <romcenter plugin="arcade.dll" rommode="merged"/>
  </header>
  <game name="neogeo" isbios="yes">
    <description>Neo-Geo BIOS</description>
    <biosset name="euro" description="Europe MVS" default="yes"/>
    <rom name="sp-s2.sp1" size="131072" crc="9036d879" status="verified"/>
  </game>
  <game name="kof98" romof="neogeo" sourcefile="neogeo.cpp" board="MVS" rebuildto="kof98">
    <comment>First</comment>
    <comment>Second</comment>
    <description>The King of Fighters '98</description>
    <year>1998</year>
    <manufacturer>SNK</manufacturer>
    <release name="KOF 98" region="JPN" language="ja" date="1998-07-23" default="yes"/>
    <rom name="242-p1.p1" size="2097152" crc="8893df89" merge="p1.bin"/>
    <disk name="kof98" sha1="0123456789abcdef0123456789abcdef01234567" status="nodump"/>
    <sample name="hit"/>
    <archive name="kof98"/>
  </game>
</datafile>
`;

describe('readLogiqx', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('reads the header, every game and every ROM of a generated DAT', async () => {
    // Arrange
    const games = fakeGames(25, 3);
    const text = logiqxXml({
      name: faker.company.name(),
      version: '20261216-000000',
      clrmamepro: 'header="No-Intro_NES.xml" forcemerging="full"',
      games
    });

    // Act
    const result = await read(text);

    // Assert
    const dat = result.ok ? result.dat : null;
    expect(dat?.header.version).toBe('20261216-000000');
    expect(dat?.header.clrmamepro?.forceMerging).toBe(ForceMerging.Full);
    expect(dat?.header.clrmamepro?.header).toBe('No-Intro_NES.xml');
    expect(dat?.games.map((game) => game.name)).toEqual(games.map((game) => game.name));
    expect(dat?.games.flatMap((game) => game.roms.map((rom) => rom.crc))).toEqual(
      games.flatMap((game) => game.roms.map((rom) => rom.crc))
    );
  });

  it('reads every element and attribute of the DTD', async () => {
    // Arrange
    const text = FULL_DTD;

    // Act
    const result = await read(text);

    // Assert
    const dat = result.ok ? result.dat : null;
    expect(dat?.build).toBe('1.0');
    expect(dat?.debug).toBe(true);
    expect(dat?.header).toMatchObject({
      name: 'Arcade',
      category: 'Arcade',
      date: '2026-12-16',
      email: 'dats@invalid.test',
      homepage: 'Home',
      url: 'https://invalid.test/',
      comment: 'Note',
      clrmamepro: null,
      romcenter: { plugin: 'arcade.dll' }
    });
    expect(dat?.games[0]).toMatchObject({ isBios: true, biosSets: [{ name: 'euro' }] });
    expect(dat?.games[0]?.roms[0]?.status).toBe(RomStatus.Verified);
    expect(dat?.games[1]).toMatchObject({
      romOf: 'neogeo',
      sourceFile: 'neogeo.cpp',
      board: 'MVS',
      rebuildTo: 'kof98',
      comments: ['First', 'Second'],
      description: "The King of Fighters '98",
      year: '1998',
      manufacturer: 'SNK',
      releases: [{ region: 'JPN', language: 'ja', isDefault: true }],
      disks: [{ name: 'kof98', status: RomStatus.NoDump }],
      samples: ['hit'],
      archives: ['kof98']
    });
  });

  it('reads machines under a MAME root and a DAT without a header', async () => {
    // Arrange
    const text =
      '<mame build="0.270"><machine name="pacman"><description>Pac-Man</description></machine></mame>';

    // Act
    const result = await read(text);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      dat: {
        build: '0.270',
        header: { name: '' },
        games: [{ name: 'pacman', description: 'Pac-Man' }]
      }
    });
  });

  it('fails with the line of the first invalid element', async () => {
    // Arrange
    const text = '<datafile>\n<game name="a">\n<rom name="b" size="big"/>\n</game>\n</datafile>';

    // Act
    const result = await read(text);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.InvalidValue, line: 3, detail: 'rom size="big"' }
    });
  });

  it('fails on a root element that is not a DAT', async () => {
    // Arrange
    const text = '<html><body/></html>';

    // Act
    const result = await read(text);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.UnsupportedRoot, line: 1, detail: 'html' }
    });
  });
});
