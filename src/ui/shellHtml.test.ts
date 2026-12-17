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

  it('labels the text encoding picker and keeps the guess hint hidden', () => {
    // Arrange
    const root = document.createElement('div');

    // Act
    root.innerHTML = shellHtml();

    // Assert
    expect(root.querySelector('label.encoding select#encoding')).toBeInstanceOf(HTMLSelectElement);
    expect(root.querySelector('label.encoding [data-i18n="encodingLabel"]')).toBeInstanceOf(
      HTMLElement
    );
    expect(root.querySelector('#encoding-hint')?.getAttribute('role')).toBe('status');
    expect(root.querySelector('#encoding-hint')?.hasAttribute('hidden')).toBe(true);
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

  it('offers a labelled DAT file input and a hidden view with a labelled table', () => {
    // Arrange
    const root = document.createElement('div');

    // Act
    root.innerHTML = shellHtml();

    // Assert
    expect(root.querySelector('input#dat-file')?.getAttribute('accept')).toBe('.dat,.xml');
    expect(root.querySelector('label[for="dat-file"]')?.getAttribute('data-i18n')).toBe(
      'chooseDat'
    );
    expect(root.querySelector('#dat-view')?.hasAttribute('hidden')).toBe(true);
    expect(root.querySelector('[role="region"]')?.getAttribute('tabindex')).toBe('0');
    expect(
      [...root.querySelectorAll('[role="columnheader"]')].map((cell) =>
        cell.getAttribute('data-i18n')
      )
    ).toEqual(['columnGame', 'columnItem', 'columnSize', 'columnCrc', 'columnMd5', 'columnSha1']);
  });
});
