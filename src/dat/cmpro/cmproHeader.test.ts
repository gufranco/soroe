import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../datErrorCode';
import { ForceMerging } from '../forceMerging';
import { ForceNodump } from '../forceNodump';
import { ForcePacking } from '../forcePacking';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import { cmproHeader } from './cmproHeader';
import type { CmproBlock } from './types';

const header = (values: Readonly<Record<string, string>>): CmproBlock => ({
  key: 'clrmamepro',
  line: 3,
  values: Object.entries(values).map(([key, value]) => ({ key, value })),
  blocks: []
});

describe('cmproHeader', () => {
  it('reads every header field and the clrmamepro settings', () => {
    // Arrange
    const block = header({
      name: 'Arcade',
      description: 'Arcade sets',
      category: 'Arcade',
      version: '20261217',
      date: '2026-12-17',
      author: 'Someone',
      email: 'dats@invalid.test',
      homepage: 'Home',
      url: 'https://invalid.test/',
      comment: 'Note',
      header: 'nes.xml',
      forcemerging: 'full',
      forcenodump: 'required',
      forcezipping: 'no'
    });

    // Act
    const item = cmproHeader(block);

    // Assert
    expect(item).toEqual({
      kind: LogiqxItemKind.Header,
      header: {
        name: 'Arcade',
        description: 'Arcade sets',
        category: 'Arcade',
        version: '20261217',
        date: '2026-12-17',
        author: 'Someone',
        email: 'dats@invalid.test',
        homepage: 'Home',
        url: 'https://invalid.test/',
        comment: 'Note',
        clrmamepro: {
          header: 'nes.xml',
          forceMerging: ForceMerging.Full,
          forceNodump: ForceNodump.Required,
          forcePacking: ForcePacking.Unzip
        },
        romcenter: null
      }
    });
  });

  it('uses the format defaults for settings a header leaves out', () => {
    // Arrange
    const block = header({ name: 'NES', forcezipping: 'yes' });

    // Act
    const item = cmproHeader(block);

    // Assert
    expect(item).toMatchObject({
      header: {
        clrmamepro: {
          header: '',
          forceMerging: ForceMerging.Split,
          forceNodump: ForceNodump.Obsolete,
          forcePacking: ForcePacking.Zip
        }
      }
    });
  });

  it('has no clrmamepro settings when the header sets none', () => {
    // Arrange
    const block = header({ name: 'NES' });

    // Act
    const item = cmproHeader(block);

    // Assert
    expect(item).toMatchObject({ header: { name: 'NES', clrmamepro: null } });
  });

  it('rejects a merging mode the format does not define', () => {
    // Arrange
    const block = header({ forcemerging: 'all' });

    // Act
    const item = cmproHeader(block);

    // Assert
    expect(item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.InvalidValue, line: 3, detail: 'clrmamepro forcemerging="all"' }
    });
  });
});
