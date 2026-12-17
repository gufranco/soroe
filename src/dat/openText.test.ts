import { describe, expect, it } from 'vitest';

import { chunksOf } from '../../tests/fixtures/chunksOf';

import { openText } from './openText';

describe('openText', () => {
  it('gathers chunks up to the first one with text and replays every chunk once', async () => {
    // Arrange
    const chunks = [' ', '\n', 'game (', ' name a )'];

    // Act
    const opened = await openText(chunksOf(chunks));

    // Assert
    expect(opened.head).toBe(' \ngame (');
    expect((await Array.fromAsync(opened.chunks)).join('')).toBe(' \ngame ( name a )');
  });

  it('opens input that holds only whitespace', async () => {
    // Arrange
    const chunks = ['\n', ' '];

    // Act
    const opened = await openText(chunksOf(chunks));

    // Assert
    expect(opened.head).toBe('\n ');
    expect(await Array.fromAsync(opened.chunks)).toEqual(['\n ']);
  });
});
