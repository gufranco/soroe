import { describe, expect, it } from 'vitest';

import { DatErrorCode } from './datErrorCode';
import { EncodingSource } from './encodingSource';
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

const SONIC_SHIFT_JIS = [0x83, 0x5c, 0x83, 0x6a, 0x83, 0x62, 0x83, 0x4e];
const NOT_UTF8 = [...utf8('<datafile><game name="Pok'), 0xe9, ...utf8('mon"/></datafile>')];

const fileOf = (bytes: readonly number[]): File => new File([new Uint8Array(bytes)], 'a.dat');

describe('readDatFile', () => {
  it('reads a DAT from a file', async () => {
    // Arrange
    const file = new File(['<datafile><game name="a"/></datafile>'], 'a.dat');

    // Act
    const result = await readDatFile(file, null);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      decoding: { encoding: TextEncoding.Utf8, source: EncodingSource.Detected },
      dat: { games: [{ name: 'a' }] }
    });
  });

  it.each([
    {
      label: 'UTF-8 with a byte order mark',
      bytes: [0xef, 0xbb, 0xbf, ...utf8('<datafile><game name="Pokémon"/></datafile>')],
      encoding: TextEncoding.Utf8,
      source: EncodingSource.Marked,
      name: 'Pokémon'
    },
    {
      label: 'UTF-16 LE with a byte order mark',
      bytes: [0xff, 0xfe, ...utf16le('<datafile><game name="ポケモン"/></datafile>')],
      encoding: TextEncoding.Utf16Le,
      source: EncodingSource.Marked,
      name: 'ポケモン'
    },
    {
      label: 'UTF-16 LE without a byte order mark',
      bytes: utf16le('game ( name "Pokémon" )'),
      encoding: TextEncoding.Utf16Le,
      source: EncodingSource.Detected,
      name: 'Pokémon'
    },
    {
      label: 'UTF-16 BE with a byte order mark',
      bytes: [0xfe, 0xff, ...utf16be('<datafile><game name="ポケモン"/></datafile>')],
      encoding: TextEncoding.Utf16Be,
      source: EncodingSource.Marked,
      name: 'ポケモン'
    },
    {
      label: 'Shift_JIS, as its XML declaration says',
      bytes: [
        ...utf8('<?xml version="1.0" encoding="Shift_JIS"?><datafile><game name="'),
        ...SONIC_SHIFT_JIS,
        ...utf8('"/></datafile>')
      ],
      encoding: TextEncoding.ShiftJis,
      source: EncodingSource.Declared,
      name: 'ソニック'
    }
  ])('reads a DAT saved as $label', async ({ bytes, encoding, source, name }) => {
    // Arrange
    const file = fileOf(bytes);

    // Act
    const result = await readDatFile(file, null);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      decoding: { encoding, source },
      dat: { games: [{ name }] }
    });
  });

  it.each([
    { label: 'no mark', bytes: NOT_UTF8 },
    { label: 'a UTF-8 mark', bytes: [0xef, 0xbb, 0xbf, ...NOT_UTF8] },
    {
      label: 'a UTF-8 declaration',
      bytes: [...utf8('<?xml version="1.0" encoding="UTF-8"?>'), ...NOT_UTF8]
    }
  ])('guesses Windows-1252 for a DAT that is not UTF-8 despite $label', async ({ bytes }) => {
    // Arrange
    const file = fileOf(bytes);

    // Act
    const result = await readDatFile(file, null);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      decoding: { encoding: TextEncoding.Windows1252, source: EncodingSource.Guessed },
      dat: { games: [{ name: 'Pokémon' }] }
    });
  });

  it('reads a DAT in the encoding the user chose', async () => {
    // Arrange
    const file = fileOf([...utf8('game ( name "'), ...SONIC_SHIFT_JIS, ...utf8('" )')]);

    // Act
    const result = await readDatFile(file, TextEncoding.ShiftJis);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      decoding: { encoding: TextEncoding.ShiftJis, source: EncodingSource.Chosen },
      dat: { games: [{ name: 'ソニック' }] }
    });
  });

  it('keeps a chosen UTF-8 and marks the bytes it cannot decode', async () => {
    // Arrange
    const file = fileOf(NOT_UTF8);

    // Act
    const result = await readDatFile(file, TextEncoding.Utf8);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      decoding: { encoding: TextEncoding.Utf8, source: EncodingSource.Chosen },
      dat: { games: [{ name: 'Pok\uFFFDmon' }] }
    });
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
    const result = await readDatFile(file, null);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: {
        code: DatErrorCode.ReadFailed,
        line: 0,
        detail: 'NotReadableError: the file was moved'
      },
      decoding: { encoding: TextEncoding.Utf8, source: EncodingSource.Detected }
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
    const result = await readDatFile(unreadable, null);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: {
        code: DatErrorCode.ReadFailed,
        line: 0,
        detail: 'NotReadableError: the file was moved'
      },
      decoding: null
    });
  });
});
