import type { FixtureDat } from './logiqxXml';

export const dosCenterText = (dat: FixtureDat): string =>
  [
    'DOSCenter (',
    `\tName: ${dat.name}`,
    `\tDescription: ${dat.name}`,
    `\tVersion: ${dat.version}`,
    '\tAuthor: soroe fixture',
    ')',
    '',
    ...dat.games.flatMap((game) => [
      'game (',
      `\tname ${game.name}`,
      ...game.roms.map(
        (rom) =>
          `\tfile ( name ${rom.name} size ${String(rom.size)} date 1996/03/14 12:30:00 crc ${rom.crc} )`
      ),
      ')',
      ''
    ])
  ].join('\r\n');
