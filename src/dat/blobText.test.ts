import { describe, expect, it } from 'vitest';

import { blobText } from './blobText';
import { NotUtf8Error } from './notUtf8Error';
import { TextEncoding } from './textEncoding';

interface Recorded {
  readonly blob: Pick<Blob, 'size' | 'slice'>;
  readonly slices: (readonly [number, number])[];
}

const recordSlices = (blob: Blob): Recorded => {
  const slices: (readonly [number, number])[] = [];
  return {
    slices,
    blob: {
      size: blob.size,
      slice: (start?: number, end?: number) => {
        slices.splice(slices.length, 0, [start ?? 0, end ?? blob.size]);
        return blob.slice(start, end);
      }
    }
  };
};

describe('blobText', () => {
  it('decodes UTF-8 split across slices and drops a byte order mark', async () => {
    // Arrange
    const blob = new Blob(['﻿Pokémon ポケモン']);

    // Act
    const parts = await Array.fromAsync(
      blobText(blob, 4, { encoding: TextEncoding.Utf8, fatal: true })
    );

    // Assert
    expect(parts.join('')).toBe('Pokémon ポケモン');
  });

  it('never asks the file for more than one slice of bytes at a time', async () => {
    // Arrange
    const recorded = recordSlices(new Blob(['x'.repeat(10)]));

    // Act
    const parts = await Array.fromAsync(
      blobText(recorded.blob, 4, { encoding: TextEncoding.Utf8, fatal: true })
    );

    // Assert
    expect(recorded.slices).toEqual([
      [0, 4],
      [4, 8],
      [8, 12]
    ]);
    expect(parts).toEqual(['xxxx', 'xxxx', 'xx']);
  });

  it('reads nothing from an empty file', async () => {
    // Arrange
    const blob = new Blob([]);

    // Act
    const parts = await Array.fromAsync(
      blobText(blob, 4, { encoding: TextEncoding.Utf8, fatal: true })
    );

    // Assert
    expect(parts).toEqual([]);
  });

  it('decodes UTF-16 split across slices in the middle of a character', async () => {
    // Arrange
    const blob = new Blob([new Uint8Array([0x50, 0x00, 0xdd, 0x30, 0xb1, 0x30])]);

    // Act
    const parts = await Array.fromAsync(
      blobText(blob, 3, { encoding: TextEncoding.Utf16Le, fatal: false })
    );

    // Assert
    expect(parts.join('')).toBe('Pポケ');
  });

  it('decodes bytes that are not UTF-8 as Windows-1252', async () => {
    // Arrange
    const blob = new Blob([new Uint8Array([0x50, 0x6f, 0x6b, 0xe9, 0x80])]);

    // Act
    const parts = await Array.fromAsync(
      blobText(blob, 4, { encoding: TextEncoding.Windows1252, fatal: false })
    );

    // Assert
    expect(parts.join('')).toBe('Poké€');
  });

  it('refuses bytes that are not UTF-8 when reading UTF-8', async () => {
    // Arrange
    const blob = new Blob([new Uint8Array([0x50, 0xe9, 0x41])]);

    // Act
    const reading = Array.fromAsync(
      blobText(blob, 4, { encoding: TextEncoding.Utf8, fatal: true })
    );

    // Assert
    await expect(reading).rejects.toBeInstanceOf(NotUtf8Error);
  });

  it('replaces bytes that are not UTF-8 when told not to refuse them', async () => {
    // Arrange
    const blob = new Blob([new Uint8Array([0x50, 0xe9, 0x41])]);

    // Act
    const parts = await Array.fromAsync(
      blobText(blob, 4, { encoding: TextEncoding.Utf8, fatal: false })
    );

    // Assert
    expect(parts.join('')).toBe('P\uFFFDA');
  });
});
