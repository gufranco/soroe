import { describe, expect, it } from 'vitest';

import { shellHtml } from './shellHtml';

describe('shellHtml', () => {
  it('labels the language picker', () => {
    // Arrange
    const root = document.createElement('div');

    // Act
    root.innerHTML = shellHtml();

    // Assert
    expect(root.querySelector('label.language select#language')).toBeInstanceOf(HTMLSelectElement);
    expect(root.querySelector('label.language [data-i18n="languageLabel"]')).toBeInstanceOf(
      HTMLElement
    );
  });

  it('lays out a skip link to the main region, a status line and a footer', () => {
    // Arrange
    const root = document.createElement('div');

    // Act
    root.innerHTML = shellHtml();

    // Assert
    expect(root.querySelector('.skip-link')?.getAttribute('href')).toBe('#main');
    expect(root.querySelector('main#main')).toBeInstanceOf(HTMLElement);
    expect(root.querySelector('#status')?.getAttribute('role')).toBe('status');
    expect(root.querySelector('footer [data-i18n="footerVersion"]')).toBeInstanceOf(HTMLElement);
  });
});
