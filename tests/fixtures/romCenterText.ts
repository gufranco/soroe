import type { FixtureDat } from './logiqxXml';

const SEPARATOR = '¬';

export const romCenterText = (dat: FixtureDat): string =>
  [
    '[CREDITS]',
    'author=soroe fixture',
    `version=${dat.version}`,
    '[DAT]',
    'version=2.50',
    'plugin=arcade.dll',
    'split=0',
    'merge=0',
    '[EMULATOR]',
    `refname=${dat.name}`,
    `version=${dat.name}`,
    '[GAMES]',
    ...dat.games.flatMap((game) =>
      game.roms.map((rom) =>
        [
          '',
          game.name,
          game.description,
          game.name,
          game.description,
          rom.name,
          rom.crc,
          String(rom.size),
          '',
          '',
          ''
        ].join(SEPARATOR)
      )
    ),
    ''
  ].join('\r\n');
