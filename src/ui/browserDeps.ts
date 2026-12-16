import { createLogger } from '../logging/createLogger';
import type { AppDeps } from './types';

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
  logger: createLogger((error) => {
    win.reportError(error);
  }),
  version: __APP_VERSION__
});
