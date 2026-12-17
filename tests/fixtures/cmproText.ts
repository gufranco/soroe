import type { FixtureDat, FixtureRom } from './logiqxXml';

const quote = (text: string): string => `"${text}"`;

const SETTING = /(\w+)="([^"]*)"/g;

const romText = (rom: FixtureRom): string =>
  `\trom ( name ${quote(rom.name)} size ${String(rom.size)} crc ${rom.crc} md5 ${rom.md5} sha1 ${rom.sha1} )`;

export const cmproText = (dat: FixtureDat): string =>
  [
    'clrmamepro (',
    `\tname ${quote(dat.name)}`,
    `\tdescription ${quote(dat.name)}`,
    `\tversion ${quote(dat.version)}`,
    '\tauthor "soroe fixture"',
    `\t${dat.clrmamepro.replaceAll(SETTING, '$1 "$2"')}`,
    ')',
    ...dat.games.flatMap((game) => [
      '',
      'game (',
      `\tname ${quote(game.name)}`,
      `\tdescription ${quote(game.description)}`,
      ...game.roms.map(romText),
      ')'
    ]),
    ''
  ].join('\n');
