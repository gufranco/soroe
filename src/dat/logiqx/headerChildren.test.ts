import { describe, expect, it } from 'vitest';

import { ForceMerging } from '../forceMerging';
import { ForceNodump } from '../forceNodump';
import { ForcePacking } from '../forcePacking';
import { SampleMode } from '../sampleMode';
import { SetMode } from '../setMode';
import { EMPTY_HEADER } from './emptyHeader';
import { HEADER_CHILDREN } from './headerChildren';

describe('HEADER_CHILDREN', () => {
  it('reads every clrmamepro attribute and applies the DTD defaults', () => {
    // Arrange
    const spec = HEADER_CHILDREN.get('clrmamepro');
    const full = {
      header: 'No-Intro_NES.xml',
      forcemerging: 'full',
      forcenodump: 'required',
      forcepacking: 'unzip'
    };

    // Act
    const headers = [spec?.read(full, EMPTY_HEADER), spec?.read({}, EMPTY_HEADER)];

    // Assert
    expect(headers.map((header) => header?.clrmamepro)).toEqual([
      {
        header: 'No-Intro_NES.xml',
        forceMerging: ForceMerging.Full,
        forceNodump: ForceNodump.Required,
        forcePacking: ForcePacking.Unzip
      },
      {
        header: '',
        forceMerging: ForceMerging.Split,
        forceNodump: ForceNodump.Obsolete,
        forcePacking: ForcePacking.Zip
      }
    ]);
  });

  it('reads every romcenter attribute and applies the DTD defaults', () => {
    // Arrange
    const spec = HEADER_CHILDREN.get('romcenter');
    const full = {
      plugin: 'arcade.dll',
      rommode: 'merged',
      biosmode: 'unmerged',
      samplemode: 'unmerged',
      lockrommode: 'yes',
      lockbiosmode: 'yes',
      locksamplemode: 'yes'
    };

    // Act
    const headers = [spec?.read(full, EMPTY_HEADER), spec?.read({}, EMPTY_HEADER)];

    // Assert
    expect(headers.map((header) => header?.romcenter)).toEqual([
      {
        plugin: 'arcade.dll',
        romMode: SetMode.Merged,
        biosMode: SetMode.Unmerged,
        sampleMode: SampleMode.Unmerged,
        lockRomMode: true,
        lockBiosMode: true,
        lockSampleMode: true
      },
      {
        plugin: '',
        romMode: SetMode.Split,
        biosMode: SetMode.Split,
        sampleMode: SampleMode.Merged,
        lockRomMode: false,
        lockBiosMode: false,
        lockSampleMode: false
      }
    ]);
  });
});
