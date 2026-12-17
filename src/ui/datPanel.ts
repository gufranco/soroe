import { z } from 'zod';

import { countDat } from '../dat/countDat';
import { datRows } from '../dat/datRows';
import { EncodingSource } from '../dat/encodingSource';
import { filterRows } from '../dat/filterRows';
import { TextEncoding } from '../dat/textEncoding';
import type { DatCounts, DatFile, DatRead, DatRow, Decoding } from '../dat/types';
import { Locale } from '../i18n/locale';
import { toError } from '../logging/toError';
import { encodingOptions } from './encodingOptions';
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

const AUTOMATIC = '';
const encodingSchema = z.enum(TextEncoding);

interface Loaded {
  readonly dat: DatFile;
  readonly decoding: Decoding;
  readonly counts: DatCounts;
  readonly rows: readonly DatRow[];
}

interface PanelState {
  readonly locale: Locale;
  readonly status: PanelStatus;
  readonly loaded: Loaded | null;
  readonly visible: readonly DatRow[];
  readonly reads: number;
  readonly file: File | null;
  readonly chosen: TextEncoding | null;
  readonly decoding: Decoding | null;
}

interface Context extends PanelInput {
  readonly table: VirtualTable;
}

const paintLoaded = (context: Context, loaded: Loaded, state: PanelState): void => {
  const format = new Intl.NumberFormat(state.locale);
  renderSummary({ list: context.elements.summary, ...loaded, format });
  showMessage(context.elements.rowCount, 'rowCount', {
    shown: format.format(state.visible.length),
    total: format.format(loaded.rows.length)
  });
  context.table.setFormat(format);
};

const paintEncoding = (context: Context, previous: PanelState, state: PanelState): void => {
  const { elements, deps } = context;
  if (previous.locale !== state.locale || previous.chosen !== state.chosen) {
    elements.encoding.replaceChildren(
      ...encodingOptions({ doc: deps.doc, locale: state.locale, chosen: state.chosen })
    );
  }
  elements.encodingHint.toggleAttribute(
    'hidden',
    state.decoding?.source !== EncodingSource.Guessed
  );
};

const paint = (context: Context, previous: PanelState, state: PanelState): void => {
  const { elements } = context;
  paintEncoding(context, previous, state);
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

const afterRead = (name: string, read: DatRead, query: string): Partial<PanelState> => {
  if (!read.ok) {
    const status = panelStatus.failed(name, read.error);
    return { status, loaded: null, visible: [], decoding: read.decoding };
  }
  const loaded: Loaded = {
    dat: read.dat,
    decoding: read.decoding,
    counts: countDat(read.dat.games),
    rows: datRows(read.dat.games)
  };
  return {
    status: panelStatus.loaded(name, loaded.counts),
    loaded,
    visible: visibleRows(loaded, query),
    decoding: read.decoding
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
  reads: 0,
  file: null,
  chosen: null,
  decoding: null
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

interface ReadRequest {
  readonly file: File;
  readonly chosen: TextEncoding | null;
}

const readFile = (context: Context, store: Store, { file, chosen }: ReadRequest): void => {
  const reads = store.get().reads + 1;
  const current = (): boolean => store.get().reads === reads;
  store.update({ reads, file, chosen, status: panelStatus.reading(file.name), decoding: null });
  context.deps
    .readDat(file, chosen)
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

const chosenEncoding = (value: string): TextEncoding | null | undefined => {
  const parsed = encodingSchema.safeParse(value);
  if (parsed.success) {
    return parsed.data;
  }
  return value === AUTOMATIC ? null : undefined;
};

const choiceForNewFile = (state: PanelState): TextEncoding | null =>
  state.file === null ? state.chosen : null;

const listenForEncoding = (context: Context, store: Store): void => {
  const { encoding } = context.elements;
  encoding.addEventListener('change', () => {
    const chosen = chosenEncoding(encoding.value);
    if (chosen === undefined) {
      context.deps.logger.error({ value: encoding.value }, 'unsupported text encoding chosen');
      return;
    }
    const { file } = store.get();
    if (file === null) {
      store.update({ chosen });
      return;
    }
    readFile(context, store, { file, chosen });
  });
};

export const datPanel = (input: PanelInput): DatPanel => {
  const { elements, deps } = input;
  const context: Context = { ...input, table: virtualTable({ ...elements, ...deps }) };
  const store = createStore(context);
  elements.encoding.replaceChildren(
    ...encodingOptions({ doc: deps.doc, locale: INITIAL_STATE.locale, chosen: null })
  );
  listenForEncoding(context, store);
  listenForFiles(
    context,
    (file) => {
      readFile(context, store, { file, chosen: choiceForNewFile(store.get()) });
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
