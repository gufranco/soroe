import { ForceMerging } from '../dat/forceMerging';
import { SetMode } from '../dat/setMode';
import type { DatCounts, DatFile, Decoding } from '../dat/types';
import type { MessageKey } from '../i18n/types';
import { ENCODING_NAMES } from './encodingNames';

interface SummaryInput {
  readonly list: HTMLElement;
  readonly dat: DatFile;
  readonly decoding: Decoding;
  readonly counts: DatCounts;
  readonly format: Intl.NumberFormat;
}

type SummaryValue = { readonly text: string } | { readonly key: MessageKey };

const MERGING_KEYS: Readonly<Record<ForceMerging, MessageKey>> = {
  [ForceMerging.None]: 'mergingNone',
  [ForceMerging.Split]: 'mergingSplit',
  [ForceMerging.Full]: 'mergingFull'
};

const text = (value: string): SummaryValue => (value === '' ? { key: 'notSet' } : { text: value });

const SET_MODE_KEYS: Readonly<Record<SetMode, MessageKey>> = {
  [SetMode.Unmerged]: 'mergingNone',
  [SetMode.Split]: 'mergingSplit',
  [SetMode.Merged]: 'mergingFull'
};

const merging = (dat: DatFile): SummaryValue => {
  const { clrmamepro, romcenter } = dat.header;
  if (clrmamepro !== null) {
    return { key: MERGING_KEYS[clrmamepro.forceMerging] };
  }
  return romcenter === null ? { key: 'notSet' } : { key: SET_MODE_KEYS[romcenter.romMode] };
};

const entries = (input: SummaryInput): readonly (readonly [MessageKey, SummaryValue])[] => [
  ['summaryName', text(input.dat.header.name)],
  ['summaryDescription', text(input.dat.header.description)],
  ['summaryVersion', text(input.dat.header.version)],
  ['summaryAuthor', text(input.dat.header.author)],
  ['summaryGames', { text: input.format.format(input.counts.games) }],
  ['summaryRoms', { text: input.format.format(input.counts.roms) }],
  ['summaryDisks', { text: input.format.format(input.counts.disks) }],
  ['summaryMerging', merging(input.dat)],
  ['summaryHeaderRule', text(input.dat.header.clrmamepro?.header ?? '')],
  ['summaryEncoding', { text: ENCODING_NAMES[input.decoding.encoding] }]
];

const entryElement = (doc: Document, label: MessageKey, value: SummaryValue): HTMLElement => {
  const entry = doc.createElement('div');
  const term = doc.createElement('dt');
  const detail = doc.createElement('dd');
  term.setAttribute('data-i18n', label);
  if ('key' in value) {
    detail.setAttribute('data-i18n', value.key);
  } else {
    detail.append(value.text);
  }
  entry.append(term, detail);
  return entry;
};

export const renderSummary = (input: SummaryInput): void => {
  const doc = input.list.ownerDocument;
  input.list.replaceChildren(
    ...entries(input).map(([label, value]) => entryElement(doc, label, value))
  );
};
