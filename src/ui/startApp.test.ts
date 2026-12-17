import { describe, expect, it } from 'vitest';

import { readDatFile } from '../dat/readDatFile';
import type { Logger } from '../logging/createLogger';
import { startApp } from './startApp';
import type { AppDeps } from './types';

interface Harness {
  readonly deps: AppDeps;
  readonly hashes: string[];
  readonly logged: string[];
  readonly hashListeners: (() => void)[];
}

const harness = (hash: string, languages: readonly string[] = ['en-US']): Harness => {
  const doc = document.implementation.createHTMLDocument('x');
  doc.body.innerHTML = '<div id="app"></div>';
  const hashes: string[] = [hash];
  const logged: string[] = [];
  const hashListeners: (() => void)[] = [];
  const logger: Logger = {
    error: (_context, message) => {
      logged.splice(logged.length, 0, message);
    }
  };
  return {
    hashes,
    logged,
    hashListeners,
    deps: {
      doc,
      languages,
      readHash: () => hashes.at(-1) ?? '',
      replaceHash: (next) => {
        hashes.splice(hashes.length, 0, next);
      },
      onHashChange: (listener) => {
        hashListeners.splice(hashListeners.length, 0, listener);
      },
      readDat: readDatFile,
      requestFrame: (draw) => {
        draw();
      },
      observeResize: () => undefined,
      logger,
      version: '9.9.9'
    }
  };
};

const choose = (doc: Document, value: string): void => {
  const select = doc.querySelector<HTMLSelectElement>('#language');
  if (select === null) {
    throw new Error('no language picker');
  }
  select.value = value;
  select.dispatchEvent(new Event('change'));
};

describe('startApp', () => {
  it('renders the shell in the browser language with the version', () => {
    // Arrange
    const { deps } = harness('', ['pt-BR']);

    // Act
    startApp(deps);

    // Assert
    expect(deps.doc.querySelector('#language')).toHaveProperty('value', 'pt-BR');
    expect(deps.doc.querySelector('[data-i18n="footerVersion"]')?.textContent).toBe('Versão 9.9.9');
    expect(deps.doc.documentElement.lang).toBe('pt-BR');
  });

  it('honours the language saved in the link over the browser language', () => {
    // Arrange
    const { deps } = harness('#l=ja');

    // Act
    startApp(deps);

    // Assert
    expect(deps.doc.querySelector('#language')).toHaveProperty('value', 'ja');
    expect(deps.doc.querySelector('[data-i18n="languageLabel"]')?.textContent).toBe('言語');
  });

  it('saves a chosen language in the link', () => {
    // Arrange
    const { deps, hashes } = harness('');
    startApp(deps);

    // Act
    choose(deps.doc, 'ja');

    // Assert
    expect(hashes.at(-1)).toBe('#l=ja');
    expect(deps.doc.documentElement.lang).toBe('ja');
  });

  it('drops the saved language when the browser language is chosen again', () => {
    // Arrange
    const { deps, hashes } = harness('#l=ja');
    startApp(deps);

    // Act
    choose(deps.doc, 'en');

    // Assert
    expect(hashes.at(-1)).toBe('');
    expect(deps.doc.documentElement.lang).toBe('en');
  });

  it('follows a language change made in the address', () => {
    // Arrange
    const { deps, hashes, hashListeners } = harness('');
    startApp(deps);
    hashes.splice(hashes.length, 0, '#l=pt-BR');

    // Act
    hashListeners.forEach((listener) => {
      listener();
    });

    // Assert
    expect(deps.doc.documentElement.lang).toBe('pt-BR');
    expect(deps.doc.querySelector('#language')).toHaveProperty('value', 'pt-BR');
  });

  it('logs and ignores a value that is not a supported language', () => {
    // Arrange
    const { deps, hashes, logged } = harness('');
    startApp(deps);
    deps.doc.querySelector('#language')?.append(new Option('Klingon', 'tlh'));

    // Act
    choose(deps.doc, 'tlh');

    // Assert
    expect(logged).toEqual(['unsupported language chosen']);
    expect(hashes).toEqual(['']);
    expect(deps.doc.documentElement.lang).toBe('en');
  });

  it('throws when the page has no app container', () => {
    // Arrange
    const { deps } = harness('');
    deps.doc.body.replaceChildren();

    // Act
    const start = (): void => {
      startApp(deps);
    };

    // Assert
    expect(start).toThrow('#app is missing or not a HTMLElement');
  });

  it('reads a DAT dropped on the page and shows it in the chosen language', async () => {
    // Arrange
    const { deps } = harness('#l=pt-BR');
    startApp(deps);
    const transfer = new DataTransfer();
    transfer.items.add(new File(['<datafile><game name="a"/></datafile>'], 'a.dat'));

    // Act
    deps.doc.dispatchEvent(new DragEvent('drop', { dataTransfer: transfer }));

    // Assert
    await expect
      .poll(() => deps.doc.querySelector('#status')?.textContent)
      .toBe('a.dat carregado. Jogos: 1, ROMs: 0.');
  });
});
