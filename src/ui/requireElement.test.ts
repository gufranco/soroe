import { describe, expect, it } from 'vitest';

import { requireElement } from './requireElement';

const container = (markup: string): HTMLElement => {
  const element = document.createElement('div');
  element.innerHTML = markup;
  return element;
};

describe('requireElement', () => {
  it('returns the element matching the selector and type', () => {
    // Arrange
    const parent = container('<select id="pick"></select>');

    // Act
    const element = requireElement(parent, '#pick', HTMLSelectElement);

    // Assert
    expect(element.id).toBe('pick');
  });

  it('throws when no element matches', () => {
    // Arrange
    const parent = container('<p></p>');

    // Act
    const find = (): HTMLElement => requireElement(parent, '#pick', HTMLSelectElement);

    // Assert
    expect(find).toThrow('#pick is missing or not a HTMLSelectElement');
  });

  it('throws when the element has another type', () => {
    // Arrange
    const parent = container('<p id="pick"></p>');

    // Act
    const find = (): HTMLElement => requireElement(parent, '#pick', HTMLSelectElement);

    // Assert
    expect(find).toThrow('#pick is missing or not a HTMLSelectElement');
  });
});
