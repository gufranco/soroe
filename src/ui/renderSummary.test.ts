import { describe, expect, it } from 'vitest';

import { EncodingSource } from '../dat/encodingSource';
import { ForceMerging } from '../dat/forceMerging';
import { ForceNodump } from '../dat/forceNodump';
import { ForcePacking } from '../dat/forcePacking';
import { SampleMode } from '../dat/sampleMode';
import { SetMode } from '../dat/setMode';
import { TextEncoding } from '../dat/textEncoding';
import type { DatFile, Decoding } from '../dat/types';
import { EMPTY_HEADER } from '../dat/logiqx/emptyHeader';
import { renderSummary } from './renderSummary';

const pairs = (list: HTMLElement): readonly (readonly string[])[] =>
  [...list.querySelectorAll('div')].map((entry) =>
    [...entry.children].map((child) => child.getAttribute('data-i18n') ?? child.textContent)
  );

const DECODING: Decoding = { encoding: TextEncoding.Windows1252, source: EncodingSource.Guessed };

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
      decoding: DECODING,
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
      ['summaryHeaderRule', 'No-Intro_NES.xml'],
      ['summaryEncoding', 'Windows-1252']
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
        decoding: DECODING,
        counts: { games: 0, roms: 0, disks: 0 },
        format: new Intl.NumberFormat('en')
      });
      return pairs(list).slice(-3, -1);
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

  it('names the set mode of a DAT that has RomCenter settings and no clrmamepro element', () => {
    // Arrange
    const modes = [SetMode.Unmerged, SetMode.Split, SetMode.Merged];

    // Act
    const values = modes.map((romMode) => {
      const list = document.createElement('dl');
      const romcenter = {
        plugin: 'arcade.dll',
        romMode,
        biosMode: SetMode.Split,
        sampleMode: SampleMode.Merged,
        lockRomMode: false,
        lockBiosMode: false,
        lockSampleMode: false
      };
      renderSummary({
        list,
        dat: { ...DAT, header: { ...DAT.header, clrmamepro: null, romcenter } },
        decoding: DECODING,
        counts: { games: 0, roms: 0, disks: 0 },
        format: new Intl.NumberFormat('en')
      });
      return pairs(list).at(-3);
    });

    // Assert
    expect(values).toEqual([
      ['summaryMerging', 'mergingNone'],
      ['summaryMerging', 'mergingSplit'],
      ['summaryMerging', 'mergingFull']
    ]);
  });

  it.each([
    [TextEncoding.Utf8, 'UTF-8'],
    [TextEncoding.Utf16Le, 'UTF-16 LE'],
    [TextEncoding.Utf16Be, 'UTF-16 BE'],
    [TextEncoding.Windows1252, 'Windows-1252'],
    [TextEncoding.ShiftJis, 'Shift_JIS'],
    [TextEncoding.MacCyrillic, 'Mac OS Cyrillic']
  ])('names the %s text encoding', (encoding, name) => {
    // Arrange
    const list = document.createElement('dl');

    // Act
    renderSummary({
      list,
      dat: DAT,
      decoding: { encoding, source: EncodingSource.Declared },
      counts: { games: 0, roms: 0, disks: 0 },
      format: new Intl.NumberFormat('en')
    });

    // Assert
    expect(pairs(list).at(-1)).toEqual(['summaryEncoding', name]);
  });
});
