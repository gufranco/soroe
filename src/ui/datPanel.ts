import { countDat } from '../dat/countDat';
import { datRows } from '../dat/datRows';
import { filterRows } from '../dat/filterRows';
import type { DatCounts, DatFile, DatResult, DatRow } from '../dat/types';
import { Locale } from '../i18n/locale';
import { toError } from '../logging/toError';
import { panelStatus } from './panelStatus';
import type { PanelStatus } from './panelStatus';
import { renderSummary } from './renderSummary';
import { showMessage } from './showMessage';
import type { AppDeps, PanelElements } from './types';
import { virtualTable } from './virtualTable';
import type { VirtualTable } from './virtualTable';

interface PanelInput {
  readonly elements: PanelElements;
  readonly deps: AppDeps;
  readonly retranslate: (locale: Locale) => void;
}

export interface DatPanel {
  readonly setLocale: (locale: Locale) => void;
}

interface Loaded {
  readonly dat: DatFile;
  readonly counts: DatCounts;
  readonly rows: readonly DatRow[];
}

interface PanelState {
  readonly locale: Locale;
  readonly status: PanelStatus;
  readonly loaded: Loaded | null;
  readonly visible: readonly DatRow[];
  readonly reads: number;
}

interface Context extends PanelInput {
  readonly table: VirtualTable;
}

const paintLoaded = (context: Context, loaded: Loaded, state: PanelState): void => {
  const format = new Intl.NumberFormat(state.locale);
  renderSummary({ list: context.elements.summary, dat: loaded.dat, counts: loaded.counts, format });
  showMessage(context.elements.rowCount, 'rowCount', {
    shown: format.format(state.visible.length),
    total: format.format(loaded.rows.length)
  });
  context.table.setFormat(format);
};

const paint = (context: Context, previous: PanelState, state: PanelState): void => {
  const { elements } = context;
  showMessage(
    elements.status,
    state.status.key,
    state.status.args(new Intl.NumberFormat(state.locale))
  );
  elements.view.toggleAttribute('hidden', state.loaded === null);
  if (state.loaded !== null) {
    paintLoaded(context, state.loaded, state);
  }
  if (previous.visible !== state.visible) {
    context.table.setRows(state.visible);
  }
  context.retranslate(state.locale);
};

const visibleRows = (loaded: Loaded | null, query: string): readonly DatRow[] =>
  loaded === null ? [] : filterRows(loaded.rows, query);

const afterRead = (name: string, result: DatResult, query: string): Partial<PanelState> => {
  if (!result.ok) {
    return { status: panelStatus.failed(name, result.error), loaded: null, visible: [] };
  }
  const loaded: Loaded = {
    dat: result.dat,
    counts: countDat(result.dat.games),
    rows: datRows(result.dat.games)
  };
  return {
    status: panelStatus.loaded(name, loaded.counts),
    loaded,
    visible: visibleRows(loaded, query)
  };
};

const filesOf = (list: FileList | null | undefined): readonly File[] => (list ? [...list] : []);

const listenForFiles = (
  context: Context,
  read: (file: File) => void,
  tooMany: () => void
): void => {
  const take = (files: readonly File[]): void => {
    const [first, ...rest] = files;
    if (first === undefined) {
      return;
    }
    if (rest.length > 0) {
      tooMany();
      return;
    }
    read(first);
  };
  const { fileInput } = context.elements;
  fileInput.addEventListener('change', () => {
    take(filesOf(fileInput.files));
  });
  context.deps.doc.addEventListener('dragover', (event) => {
    event.preventDefault();
  });
  context.deps.doc.addEventListener('drop', (event) => {
    event.preventDefault();
    take(filesOf(event.dataTransfer?.files));
  });
};

interface Store {
  readonly get: () => PanelState;
  readonly update: (next: Partial<PanelState>) => void;
}

const INITIAL_STATE: PanelState = {
  locale: Locale.En,
  status: panelStatus.empty,
  loaded: null,
  visible: [],
  reads: 0
};

const createStore = (context: Context): Store => {
  let state = INITIAL_STATE;
  return {
    get: () => state,
    update: (next) => {
      const previous = state;
      state = { ...state, ...next };
      paint(context, previous, state);
    }
  };
};

const readFile = (context: Context, store: Store, file: File): void => {
  const reads = store.get().reads + 1;
  const current = (): boolean => store.get().reads === reads;
  store.update({ reads, status: panelStatus.reading(file.name) });
  context.deps
    .readDat(file)
    .then((result) => {
      if (current()) {
        store.update(afterRead(file.name, result, context.elements.search.value));
      }
    })
    .catch((error: unknown) => {
      context.deps.logger.error({ err: error }, 'the DAT reader failed');
      if (current()) {
        store.update({ status: panelStatus.crashed(toError(error).message) });
      }
    });
};

export const datPanel = (input: PanelInput): DatPanel => {
  const { elements, deps } = input;
  const context: Context = { ...input, table: virtualTable({ ...elements, ...deps }) };
  const store = createStore(context);
  listenForFiles(
    context,
    (file) => {
      readFile(context, store, file);
    },
    () => {
      store.update({ status: panelStatus.tooMany });
    }
  );
  elements.search.addEventListener('input', () => {
    store.update({ visible: visibleRows(store.get().loaded, elements.search.value) });
  });
  return {
    setLocale: (locale) => {
      store.update({ locale });
    }
  };
};
