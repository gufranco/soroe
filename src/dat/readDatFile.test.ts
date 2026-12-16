import { describe, expect, it } from 'vitest';

import { DatErrorCode } from './datErrorCode';
import { readDatFile } from './readDatFile';

describe('readDatFile', () => {
  it('reads a DAT from a file', async () => {
    // Arrange
    const file = new File(['<datafile><game name="a"/></datafile>'], 'a.dat');

    // Act
    const result = await readDatFile(file);

    // Assert
    expect(result).toMatchObject({ ok: true, dat: { games: [{ name: 'a' }] } });
  });

  it('reports a file the browser cannot read', async () => {
    // Arrange
    const unreadable = {
      size: 10,
      slice: (): Blob =>
        Object.assign(new Blob(), {
          arrayBuffer: () => Promise.reject(new Error('NotReadableError: the file was moved'))
        })
    };

    // Act
    const result = await readDatFile(unreadable);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: {
        code: DatErrorCode.ReadFailed,
        line: 0,
        detail: 'NotReadableError: the file was moved'
      }
    });
  });
});
