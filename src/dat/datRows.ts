import type { DatDisk, DatGame, DatRom, DatRow } from './types';

type RowFields = Omit<DatRow, 'key'>;

const withKey = (fields: RowFields): DatRow => ({
  ...fields,
  key: [fields.game, fields.item, fields.crc, fields.md5, fields.sha1].join('\n').toLowerCase()
});

const romRow = (game: string, rom: DatRom): DatRow =>
  withKey({ game, item: rom.name, size: rom.size, crc: rom.crc, md5: rom.md5, sha1: rom.sha1 });

const diskRow = (game: string, disk: DatDisk): DatRow =>
  withKey({ game, item: disk.name, size: null, crc: '', md5: disk.md5, sha1: disk.sha1 });

const gameRows = (game: DatGame): readonly DatRow[] => {
  const rows = [
    ...game.roms.map((rom) => romRow(game.name, rom)),
    ...game.disks.map((disk) => diskRow(game.name, disk))
  ];
  return rows.length > 0
    ? rows
    : [withKey({ game: game.name, item: '', size: null, crc: '', md5: '', sha1: '' })];
};

export const datRows = (games: readonly DatGame[]): readonly DatRow[] => games.flatMap(gameRows);
