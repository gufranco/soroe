import { describe, expect, it } from 'vitest';

import { EN } from './en';

describe('EN', () => {
  it('fills every message with text', () => {
    // Arrange
    const values = (Object.keys(EN) as (keyof typeof EN)[]).map((key) => EN[key]);

    // Act
    const empty = values.filter((value) => value.trim() === '');

    // Assert
    expect(empty).toHaveLength(0);
  });

  it('names the version in the footer through a placeholder', () => {
    // Arrange
    const message = EN.footerVersion;

    // Act
    const placeholders = message.match(/\{[a-z]+\}/g);

    // Assert
    expect(placeholders).toEqual(['{version}']);
  });
});
