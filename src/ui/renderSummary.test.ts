import { describe, expect, it } from 'vitest';

import { ForceMerging } from '../dat/forceMerging';
import { ForceNodump } from '../dat/forceNodump';
import { ForcePacking } from '../dat/forcePacking';
import type { DatFile } from '../dat/types';
import { EMPTY_HEADER } from '../dat/logiqx/emptyHeader';
import { renderSummary } from './renderSummary';

const pairs = (list: HTMLElement): readonly (readonly string[])[] =>
  [...list.querySelectorAll('div')].map((entry) =>
    [...entry.children].map((child) => child.getAttribute('data-i18n') ?? child.textContent)
  );

const DAT: DatFile = {
  build: '',
  debug: false,
  header: {
    ...EMPTY_HEADER,
    name: 'Nintendo - NES',
    version: '20261216',
    clrmamepro: {
      header: 'No-Intro_NES.xml',
      forceMerging: ForceMerging.Full,
      forceNodump: ForceNodump.Obsolete,
      forcePacking: ForcePacking.Zip
    }
  },
  games: []
};

describe('renderSummary', () => {
  it('lists the header and counts, marking empty values as not set', () => {
    // Arrange
    const list = document.createElement('dl');

    // Act
    renderSummary({
      list,
      dat: DAT,
      counts: { games: 12345, roms: 2, disks: 0 },
      format: new Intl.NumberFormat('en')
    });

    // Assert
    expect(pairs(list)).toEqual([
      ['summaryName', 'Nintendo - NES'],
      ['summaryDescription', 'notSet'],
      ['summaryVersion', '20261216'],
      ['summaryAuthor', 'notSet'],
      ['summaryGames', '12,345'],
      ['summaryRoms', '2'],
      ['summaryDisks', '0'],
      ['summaryMerging', 'mergingFull'],
      ['summaryHeaderRule', 'No-Intro_NES.xml']
    ]);
  });

  it('names each merging mode and leaves merging unset without a clrmamepro element', () => {
    // Arrange
    const modes = [ForceMerging.None, ForceMerging.Split, null];

    // Act
    const values = modes.map((mode) => {
      const list = document.createElement('dl');
      const clrmamepro =
        mode === null || DAT.header.clrmamepro === null
          ? null
          : { ...DAT.header.clrmamepro, forceMerging: mode };
      renderSummary({
        list,
        dat: { ...DAT, header: { ...DAT.header, clrmamepro } },
        counts: { games: 0, roms: 0, disks: 0 },
        format: new Intl.NumberFormat('en')
      });
      return pairs(list).slice(-2);
    });

    // Assert
    expect(values).toEqual([
      [
        ['summaryMerging', 'mergingNone'],
        ['summaryHeaderRule', 'No-Intro_NES.xml']
      ],
      [
        ['summaryMerging', 'mergingSplit'],
        ['summaryHeaderRule', 'No-Intro_NES.xml']
      ],
      [
        ['summaryMerging', 'notSet'],
        ['summaryHeaderRule', 'notSet']
      ]
    ]);
  });
});
