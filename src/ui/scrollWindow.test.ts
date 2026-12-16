import { describe, expect, it } from 'vitest';

import { scrollWindow } from './scrollWindow';

describe('scrollWindow', () => {
  it('maps scrolling one to one while the rows fit under the spacer cap', () => {
    // Arrange
    const input = { scrollTop: 3600, viewport: 360, rows: 1000 };

    // Act
    const window = scrollWindow(input);

    // Assert
    expect(window).toEqual({ first: 92, count: 26, spacer: 36_000, shift: 0 });
  });

  it('scales scrolling when the rows are taller than the spacer cap', () => {
    // Arrange
    const input = { scrollTop: 1_000_000, viewport: 376, rows: 444_434 };

    // Act
    const window = scrollWindow(input);

    // Assert
    expect(window).toEqual({ first: 55_547, count: 27, spacer: 8_000_000, shift: -1_000_000 });
  });

  it('reaches the last row of 840,000 at the bottom of the capped spacer', () => {
    // Arrange
    const input = { scrollTop: 7_999_640, viewport: 360, rows: 840_000 };

    // Act
    const window = scrollWindow(input);

    // Assert
    expect(window).toEqual({
      first: 839_982,
      count: 26,
      spacer: 8_000_000,
      shift: -22_240_000
    });
  });

  it('starts at the first row when the rows are shorter than the view', () => {
    // Arrange
    const input = { scrollTop: 0, viewport: 360, rows: 3 };

    // Act
    const window = scrollWindow(input);

    // Assert
    expect(window).toEqual({ first: 0, count: 26, spacer: 108, shift: 0 });
  });
});
