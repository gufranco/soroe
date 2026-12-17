import { describe, expect, it } from 'vitest';

import { blockValues } from './blockValues';
import type { CmproBlock } from './types';

const BLOCK: CmproBlock = {
  key: 'game',
  line: 1,
  values: [
    { key: 'name', value: 'first' },
    { key: 'sample', value: 'a.wav' },
    { key: 'name', value: 'second' },
    { key: 'sample', value: 'b.wav' }
  ],
  blocks: []
};

describe('blockValues', () => {
  it('keeps the first value of each key', () => {
    // Arrange
    const block = BLOCK;

    // Act
    const first = blockValues.first(block);

    // Assert
    expect(first).toEqual({ name: 'first', sample: 'a.wav' });
  });

  it('lists every value of one key in order', () => {
    // Arrange
    const block = BLOCK;

    // Act
    const samples = blockValues.all(block, 'sample');

    // Assert
    expect(samples).toEqual(['a.wav', 'b.wav']);
  });
});
