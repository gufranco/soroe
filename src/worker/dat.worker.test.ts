import { describe, expect, it } from 'vitest';

describe('dat.worker', () => {
  it('stays idle when loaded on the page instead of in a worker', async () => {
    // Arrange
    const before = document.title;

    // Act
    const loaded = await import('./dat.worker');

    // Assert
    expect(Object.keys(loaded)).toEqual([]);
    expect(document.title).toBe(before);
  });
});
