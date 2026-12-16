import type { DatCounts, DatGame } from './types';

export const countDat = (games: readonly DatGame[]): DatCounts => ({
  games: games.length,
  roms: games.reduce((total, game) => total + game.roms.length, 0),
  disks: games.reduce((total, game) => total + game.disks.length, 0)
});
