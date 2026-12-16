export interface FixtureRom {
  readonly name: string;
  readonly size: number;
  readonly crc: string;
  readonly md5: string;
  readonly sha1: string;
}

export interface FixtureGame {
  readonly name: string;
  readonly description: string;
  readonly roms: readonly FixtureRom[];
}

export interface FixtureDat {
  readonly name: string;
  readonly version: string;
  readonly clrmamepro: string;
  readonly games: readonly FixtureGame[];
}

const escape = (text: string): string =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

const romXml = (rom: FixtureRom): string =>
  `\t\t<rom name="${escape(rom.name)}" size="${String(rom.size)}" crc="${rom.crc}" md5="${rom.md5}" sha1="${rom.sha1}"/>`;

const gameXml = (game: FixtureGame): string =>
  [
    `\t<game name="${escape(game.name)}">`,
    `\t\t<description>${escape(game.description)}</description>`,
    ...game.roms.map(romXml),
    '\t</game>'
  ].join('\n');

export const logiqxXml = (dat: FixtureDat): string =>
  [
    '<?xml version="1.0"?>',
    '<!DOCTYPE datafile PUBLIC "-//Logiqx//DTD ROM Management Datafile//EN" "http://www.logiqx.com/Dats/datafile.dtd">',
    '<datafile>',
    '\t<header>',
    `\t\t<name>${escape(dat.name)}</name>`,
    `\t\t<description>${escape(dat.name)}</description>`,
    `\t\t<version>${escape(dat.version)}</version>`,
    '\t\t<author>soroe fixture</author>',
    `\t\t<clrmamepro ${dat.clrmamepro}/>`,
    '\t</header>',
    ...dat.games.map(gameXml),
    '</datafile>',
    ''
  ].join('\n');
