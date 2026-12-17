import { afterEach, describe, expect, it } from 'vitest';

import packageJson from '../../package.json' with { type: 'json' };
import { browserDeps } from './browserDeps';

const DELIBERATE_LOG = 'browserDeps logs this on purpose';

describe('browserDeps', () => {
  afterEach(() => {
    window.history.replaceState(null, '', window.location.pathname);
  });

  it('reads and replaces the address hash without adding history', () => {
    // Arrange
    const deps = browserDeps(window);
    const before = window.history.length;

    // Act
    deps.replaceHash('#l=ja');

    // Assert
    expect(deps.readHash()).toBe('#l=ja');
    expect(window.history.length).toBe(before);
  });

  it('removes the hash entirely when asked for an empty one', () => {
    // Arrange
    const deps = browserDeps(window);
    deps.replaceHash('#l=ja');

    // Act
    deps.replaceHash('');

    // Assert
    expect(window.location.href.includes('#')).toBe(false);
  });

  it('calls back when the address hash changes', async () => {
    // Arrange
    const deps = browserDeps(window);
    const changed = new Promise<string>((resolve) => {
      deps.onHashChange(() => {
        resolve(window.location.hash);
      });
    });

    // Act
    window.location.hash = '#l=pt-BR';

    // Assert
    await expect(changed).resolves.toBe('#l=pt-BR');
  });

  it('hands the page, its languages and the package version to the app', () => {
    // Arrange
    const win = window;

    // Act
    const deps = browserDeps(win);

    // Assert
    expect(deps.doc).toBe(win.document);
    expect(deps.languages).toEqual(win.navigator.languages);
    expect(deps.version).toBe(packageJson.version);
  });

  it('reports logged errors to the page error handlers', () => {
    // Arrange
    const deps = browserDeps(window);
    const seen: string[] = [];
    const listen = (event: ErrorEvent): void => {
      seen.splice(seen.length, 0, event.message);
    };
    window.addEventListener('error', listen);

    // Act
    deps.logger.error({ step: 'test' }, DELIBERATE_LOG);

    // Assert
    window.removeEventListener('error', listen);
    expect(seen).toHaveLength(1);
    expect(seen[0]).toContain(DELIBERATE_LOG);
  });

  it('reads a DAT in a worker it starts on first use', async () => {
    // Arrange
    const deps = browserDeps(window);
    const file = new File(['<datafile><game name="a"/></datafile>'], 'a.dat');
    await deps.readDat(file, null);

    // Act
    const result = await deps.readDat(file, null);

    // Assert
    expect(result).toMatchObject({ ok: true, dat: { games: [{ name: 'a' }] } });
  });

  it('draws on the next animation frame and reports the size of an observed element', async () => {
    // Arrange
    const deps = browserDeps(window);
    const element = document.createElement('div');
    document.body.append(element);

    // Act
    const done = Promise.all([
      new Promise<string>((resolve) => {
        deps.requestFrame(() => {
          resolve('drawn');
        });
      }),
      new Promise<string>((resolve) => {
        deps.observeResize(element, () => {
          resolve('observed');
        });
      })
    ]);

    // Assert
    await expect(done).resolves.toEqual(['drawn', 'observed']);
  });
});
