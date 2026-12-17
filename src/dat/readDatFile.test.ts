import { describe, expect, it } from 'vitest';

import { DatErrorCode } from './datErrorCode';
import { readDatFile } from './readDatFile';
import { TextEncoding } from './textEncoding';

const utf8 = (text: string): number[] => [...new TextEncoder().encode(text)];

const utf16 = (text: string, littleEndian: boolean): number[] => {
  const view = new DataView(new ArrayBuffer(text.length * 2));
  Array.from({ length: text.length }, (_, index) => index).forEach((index) => {
    view.setUint16(index * 2, text.charCodeAt(index), littleEndian);
  });
  return [...new Uint8Array(view.buffer)];
};

const utf16le = (text: string): number[] => utf16(text, true);
const utf16be = (text: string): number[] => utf16(text, false);

describe('readDatFile', () => {
  it('reads a DAT from a file', async () => {
    // Arrange
    const file = new File(['<datafile><game name="a"/></datafile>'], 'a.dat');

    // Act
    const result = await readDatFile(file);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      dat: { encoding: TextEncoding.Utf8, games: [{ name: 'a' }] }
    });
  });

  it.each([
    {
      label: 'UTF-8 with a byte order mark',
      bytes: [0xef, 0xbb, 0xbf, ...utf8('<datafile><game name="Pokémon"/></datafile>')],
      encoding: TextEncoding.Utf8,
      name: 'Pokémon'
    },
    {
      label: 'UTF-16 LE with a byte order mark',
      bytes: [0xff, 0xfe, ...utf16le('<datafile><game name="ポケモン"/></datafile>')],
      encoding: TextEncoding.Utf16Le,
      name: 'ポケモン'
    },
    {
      label: 'UTF-16 LE without a byte order mark',
      bytes: utf16le('game ( name "Pokémon" )'),
      encoding: TextEncoding.Utf16Le,
      name: 'Pokémon'
    },
    {
      label: 'UTF-16 BE with a byte order mark',
      bytes: [0xfe, 0xff, ...utf16be('<datafile><game name="ポケモン"/></datafile>')],
      encoding: TextEncoding.Utf16Be,
      name: 'ポケモン'
    }
  ])('reads a DAT saved as $label', async ({ bytes, encoding, name }) => {
    // Arrange
    const file = new File([new Uint8Array(bytes)], 'a.dat');

    // Act
    const result = await readDatFile(file);

    // Assert
    expect(result).toMatchObject({ ok: true, dat: { encoding, games: [{ name }] } });
  });

  it('reads a DAT that is not UTF-8 again as Windows-1252, a UTF-8 mark included', async () => {
    // Arrange
    const text = [...utf8('<datafile><game name="Pok'), 0xe9, ...utf8('mon"/></datafile>')];
    const files = [text, [0xef, 0xbb, 0xbf, ...text]].map(
      (bytes) => new File([new Uint8Array(bytes)], 'a.dat')
    );

    // Act
    const results = await Promise.all(files.map(readDatFile));

    // Assert
    expect(
      results.map((result) => result.ok && [result.dat.encoding, result.dat.games[0]?.name])
    ).toEqual([
      [TextEncoding.Windows1252, 'Pokémon'],
      [TextEncoding.Windows1252, 'Pokémon']
    ]);
  });

  it('reports a file that stops being readable after its first bytes', async () => {
    // Arrange
    const moved = (): Blob =>
      Object.assign(new Blob(), {
        arrayBuffer: () => Promise.reject(new Error('NotReadableError: the file was moved'))
      });
    const body = Object.assign(new Blob(['x'.repeat(10)]), { slice: moved });
    const file = {
      size: 10,
      slice: (_start?: number, end?: number): Blob =>
        end === undefined ? body : new Blob(['game'])
    };

    // Act
    const result = await readDatFile(file);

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
