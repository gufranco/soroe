import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../datErrorCode';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import { RomStatus } from '../romStatus';
import { cmproGame } from './cmproGame';
import type { CmproBlock } from './types';

const block = (
  key: string,
  values: readonly (readonly [string, string])[],
  blocks: readonly CmproBlock[] = []
): CmproBlock => ({
  key,
  line: 2,
  values: values.map(([entryKey, value]) => ({ key: entryKey, value })),
  blocks
});

describe('cmproGame', () => {
  it('reads the game fields, its ROMs, disks, samples and comments', () => {
    // Arrange
    const game = block(
      'game',
      [
        ['name', 'astro2'],
        ['description', 'Astro Blaster II'],
        ['year', '1981'],
        ['manufacturer', 'Maker'],
        ['cloneof', 'astro'],
        ['romof', 'astro'],
        ['sampleof', 'astro'],
        ['comment', 'one'],
        ['comment', 'two'],
        ['sample', 'boom.wav']
      ],
      [
        block('rom', [
          ['name', 'a.bin'],
          ['size', '2048'],
          ['crc', 'ABCDEF01'],
          ['sha1', '0123456789abcdef0123456789abcdef01234567'],
          ['flags', 'baddump']
        ]),
        block('rom', [
          ['name', 'b.bin'],
          ['size', '1024'],
          ['nodump', '']
        ]),
        block('disk', [
          ['name', 'hd'],
          ['md5', '0123456789abcdef0123456789abcdef']
        ]),
        block('sample', [['name', 'zap.wav']]),
        block('chip', [['type', 'cpu']])
      ]
    );

    // Act
    const item = cmproGame(game);

    // Assert
    expect(item).toMatchObject({
      kind: LogiqxItemKind.Game,
      game: {
        name: 'astro2',
        isBios: false,
        description: 'Astro Blaster II',
        year: '1981',
        manufacturer: 'Maker',
        cloneOf: 'astro',
        romOf: 'astro',
        sampleOf: 'astro',
        comments: ['one', 'two'],
        samples: ['boom.wav', 'zap.wav'],
        roms: [
          { name: 'a.bin', size: 2048, crc: 'abcdef01', status: RomStatus.BadDump },
          { name: 'b.bin', size: 1024, crc: '', status: RomStatus.NoDump }
        ],
        disks: [{ name: 'hd', md5: '0123456789abcdef0123456789abcdef', status: RomStatus.Good }]
      }
    });
  });

  it('marks a resource block as a BIOS', () => {
    // Arrange
    const resource = block('resource', [['name', 'neogeo']]);

    // Act
    const item = cmproGame(resource);

    // Assert
    expect(item).toMatchObject({ game: { name: 'neogeo', isBios: true } });
  });

  it('rejects a game with no name', () => {
    // Arrange
    const game = block('game', [['description', 'Nameless']]);

    // Act
    const item = cmproGame(game);

    // Assert
    expect(item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.MissingAttribute, line: 2, detail: 'game name' }
    });
  });

  it('rejects a ROM flag the format does not define', () => {
    // Arrange
    const game = block(
      'game',
      [['name', 'a']],
      [
        block('rom', [
          ['name', 'a.bin'],
          ['size', '1'],
          ['flags', 'broken']
        ])
      ]
    );

    // Act
    const item = cmproGame(game);

    // Assert
    expect(item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.InvalidValue, line: 2, detail: 'rom flags="broken"' }
    });
  });
});
