import { describe, expect, it } from 'vitest';

import { Locale } from '../i18n/locale';
import { applyTranslations } from './applyTranslations';

const page = (): Document => {
  const doc = document.implementation.createHTMLDocument('x');
  doc.head.innerHTML = '<title></title><meta name="description" content="">';
  doc.body.innerHTML =
    '<p id="label" data-i18n="languageLabel"></p><p id="version" data-i18n="footerVersion"></p>';
  return doc;
};

describe('applyTranslations', () => {
  it('writes text, title, description and lang in Portuguese', () => {
    // Arrange
    const doc = page();

    // Act
    applyTranslations(doc, Locale.PtBr, '1.0.0');

    // Assert
    expect(doc.querySelector('#label')?.textContent).toBe('Idioma');
    expect(doc.querySelector('#version')?.textContent).toBe('Versão 1.0.0');
    expect(doc.title).toBe('soroe: gerenciador de DATs e ROMs no navegador');
    expect(doc.documentElement.lang).toBe('pt-BR');
    expect(doc.querySelector('meta[name=description]')?.getAttribute('content')).toContain(
      'navegador'
    );
  });

  it('still sets the language on a page with no title or description', () => {
    // Arrange
    const doc = page();
    doc.head.replaceChildren();

    // Act
    applyTranslations(doc, Locale.Ja, '1.0.0');

    // Assert
    expect(doc.documentElement.lang).toBe('ja');
    expect(doc.querySelector('title')).toBeNull();
  });

  it('fills placeholders from the arguments stored on each element', () => {
    // Arrange
    const doc = page();
    doc.body.innerHTML =
      '<p data-i18n="errorInvalidValue" data-arg-name="a.dat" data-arg-line="12" data-arg-detail="rom size=&quot;x&quot;"></p>';

    // Act
    applyTranslations(doc, Locale.En, '1.0.0');

    // Assert
    expect(doc.querySelector('p')?.textContent).toBe('a.dat, line 12: invalid value: rom size="x"');
  });

  it('clears an element that names an unknown message', () => {
    // Arrange
    const doc = page();
    doc.body.innerHTML = '<p data-i18n="nope">stale</p>';

    // Act
    applyTranslations(doc, Locale.En, '1.0.0');

    // Assert
    expect(doc.querySelector('p')?.textContent).toBe('');
  });
});
