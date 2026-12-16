import { describe, expect, it } from 'vitest';

import { datRows } from './datRows';
import { RomStatus } from './romStatus';
import { filterRows } from './filterRows';
import type { DatGame } from './types';

const game = (name: string, crc: string): DatGame => ({
  name,
  sourceFile: '',
  isBios: false,
  cloneOf: '',
  romOf: '',
  sampleOf: '',
  board: '',
  rebuildTo: '',
  comments: [],
  description: '',
  year: '',
  manufacturer: '',
  releases: [],
  biosSets: [],
  roms: [
    {
      name: `${name}.bin`,
      size: 1,
      crc,
      md5: '',
      sha1: '',
      sha256: '',
      merge: '',
      status: RomStatus.Good,
      date: ''
    }
  ],
  disks: [],
  samples: [],
  archives: []
});

const ROWS = datRows([game('Zelda (USA)', '3fe1b2c0'), game('Mario (Japan)', '0a1b2c3d')]);

describe('filterRows', () => {
  it('matches game names, item names and checksums without regard to case', () => {
    // Arrange
    const queries = ['zelda', 'MARIO (JAPAN).BIN', '3FE1', '  '];

    // Act
    const matches = queries.map((query) => filterRows(ROWS, query).map((row) => row.game));

    // Assert
    expect(matches).toEqual([
      ['Zelda (USA)'],
      ['Mario (Japan)'],
      ['Zelda (USA)'],
      ['Zelda (USA)', 'Mario (Japan)']
    ]);
  });

  it('finds nothing for text no row holds', () => {
    // Arrange
    const query = 'sonic';

    // Act
    const matches = filterRows(ROWS, query);

    // Assert
    expect(matches).toEqual([]);
  });
});
