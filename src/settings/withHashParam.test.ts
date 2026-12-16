import { describe, expect, it } from 'vitest';

import { withHashParam } from './withHashParam';

describe('withHashParam', () => {
  it('adds a value to an empty hash', () => {
    // Arrange
    const hash = '';

    // Act
    const next = withHashParam(hash, 'l', 'pt-BR');

    // Assert
    expect(next).toBe('#l=pt-BR');
  });

  it('replaces an existing value and keeps the others', () => {
    // Arrange
    const hash = '#a=1&l=ja';

    // Act
    const next = withHashParam(hash, 'l', 'en');

    // Assert
    expect(next).toBe('#a=1&l=en');
  });

  it('removes the key when the value is null', () => {
    // Arrange
    const hash = '#l=ja&a=1';

    // Act
    const next = withHashParam(hash, 'l', null);

    // Assert
    expect(next).toBe('#a=1');
  });

  it('returns an empty string when nothing is left', () => {
    // Arrange
    const hash = '#l=ja';

    // Act
    const next = withHashParam(hash, 'l', null);

    // Assert
    expect(next).toBe('');
  });
});
