import { describe, expect, it } from 'vitest';

import { blobText } from './blobText';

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
    const parts = await Array.fromAsync(blobText(blob, 4));

    // Assert
    expect(parts.join('')).toBe('Pokémon ポケモン');
  });

  it('never asks the file for more than one slice of bytes at a time', async () => {
    // Arrange
    const recorded = recordSlices(new Blob(['x'.repeat(10)]));

    // Act
    const parts = await Array.fromAsync(blobText(recorded.blob, 4));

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
    const parts = await Array.fromAsync(blobText(blob, 4));

    // Assert
    expect(parts).toEqual([]);
  });
});
