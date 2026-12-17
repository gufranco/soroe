import { describe, expect, it } from 'vitest';

import { collectDat } from './collectDat';
import { DatErrorCode } from './datErrorCode';
import { EMPTY_HEADER } from './logiqx/emptyHeader';
import { gameEntry } from './logiqx/gameEntry';
import { LogiqxItemKind } from './logiqx/logiqxItemKind';
import type { LogiqxItem } from './logiqx/types';
import { TextEncoding } from './textEncoding';

const items = (list: readonly LogiqxItem[]): AsyncIterable<LogiqxItem> => ({
  [Symbol.asyncIterator]: () => {
    const values = list.values();
    return { next: () => Promise.resolve(values.next()) };
  }
});

describe('collectDat', () => {
  it('builds one DAT from the root, header and games in order', async () => {
    // Arrange
    const header = { ...EMPTY_HEADER, name: 'NES' };
    const game = gameEntry.read({ name: 'a' });
    const list: readonly LogiqxItem[] = [
      { kind: LogiqxItemKind.Root, build: '0.270', debug: true },
      { kind: LogiqxItemKind.Header, header },
      { kind: LogiqxItemKind.Game, game }
    ];

    // Act
    const result = await collectDat(items(list));

    // Assert
    expect(result).toEqual({
      ok: true,
      dat: { encoding: TextEncoding.Utf8, build: '0.270', debug: true, header, games: [game] }
    });
  });

  it('returns the failure instead of a DAT', async () => {
    // Arrange
    const error = { code: DatErrorCode.NoRoot, line: 4, detail: '' };
    const list: readonly LogiqxItem[] = [
      { kind: LogiqxItemKind.Game, game: gameEntry.read({ name: 'a' }) },
      { kind: LogiqxItemKind.Failure, error }
    ];

    // Act
    const result = await collectDat(items(list));

    // Assert
    expect(result).toEqual({ ok: false, error });
  });

  it('reads nothing as an empty DAT', async () => {
    // Arrange
    const list: readonly LogiqxItem[] = [];

    // Act
    const result = await collectDat(items(list));

    // Assert
    expect(result).toEqual({
      ok: true,
      dat: { encoding: TextEncoding.Utf8, build: '', debug: false, header: EMPTY_HEADER, games: [] }
    });
  });
});
