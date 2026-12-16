import type { DatResult } from '../dat/types';
import { createLogger } from '../logging/createLogger';
import { createDatClient } from '../worker/createDatClient';
import { createDatWorker } from '../worker/createDatWorker';
import type { AppDeps } from './types';

type ReadDat = (file: Blob) => Promise<DatResult>;

const lazyDatReader = (): ReadDat => {
  let client: ReadDat | null = null;
  return (file) => {
    client ??= createDatClient(createDatWorker());
    return client(file);
  };
};

export const browserDeps = (win: Window & typeof globalThis): AppDeps => ({
  doc: win.document,
  languages: win.navigator.languages,
  readHash: () => win.location.hash,
  replaceHash: (hash) => {
    win.history.replaceState(
      null,
      '',
      hash === '' ? `${win.location.pathname}${win.location.search}` : hash
    );
  },
  onHashChange: (listener) => {
    win.addEventListener('hashchange', listener);
  },
  readDat: lazyDatReader(),
  requestFrame: (draw) => {
    win.requestAnimationFrame(() => {
      draw();
    });
  },
  observeResize: (element, listener) => {
    new win.ResizeObserver(() => {
      listener();
    }).observe(element);
  },
  logger: createLogger((error) => {
    win.reportError(error);
  }),
  version: __APP_VERSION__
});
