import type { DatRow } from '../dat/types';

interface RowInput {
  readonly doc: Document;
  readonly row: DatRow;
  readonly index: number;
  readonly rowHeight: number;
  readonly format: Intl.NumberFormat;
}

const HEADER_ROWS = 1;

const cell = (doc: Document, text: string): HTMLElement => {
  const element = doc.createElement('span');
  element.setAttribute('role', 'cell');
  element.append(text);
  return element;
};

export const tableRow = (input: RowInput): HTMLElement => {
  const { doc, row } = input;
  const element = doc.createElement('div');
  element.classList.add('table-row');
  element.setAttribute('role', 'row');
  element.setAttribute('aria-rowindex', String(input.index + HEADER_ROWS + 1));
  element.style.setProperty('transform', `translateY(${String(input.index * input.rowHeight)}px)`);
  const size = row.size === null ? '' : input.format.format(row.size);
  element.append(
    ...[row.game, row.item, size, row.crc, row.md5, row.sha1].map((text) => cell(doc, text))
  );
  return element;
};
