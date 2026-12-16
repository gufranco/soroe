import type { DatRow } from '../dat/types';
import { tableRow } from './tableRow';

interface TableInput {
  readonly region: HTMLElement;
  readonly table: HTMLElement;
  readonly body: HTMLElement;
  readonly requestFrame: (draw: () => void) => void;
  readonly observeResize: (element: Element, listener: () => void) => void;
}

export interface VirtualTable {
  readonly setRows: (rows: readonly DatRow[]) => void;
  readonly setFormat: (format: Intl.NumberFormat) => void;
}

const ROW_HEIGHT = 36;
const OVERSCAN = 8;
const HEADER_ROWS = 1;

const visibleRange = (region: HTMLElement): { readonly first: number; readonly count: number } => ({
  first: Math.max(0, Math.floor(region.scrollTop / ROW_HEIGHT) - OVERSCAN),
  count: Math.ceil(region.clientHeight / ROW_HEIGHT) + OVERSCAN * 2
});

export const virtualTable = (input: TableInput): VirtualTable => {
  let rows: readonly DatRow[] = [];
  let format = new Intl.NumberFormat();
  let pending = false;
  const draw = (): void => {
    pending = false;
    const { first, count } = visibleRange(input.region);
    input.table.setAttribute('aria-rowcount', String(rows.length + HEADER_ROWS));
    input.body.style.setProperty('height', `${String(rows.length * ROW_HEIGHT)}px`);
    input.body.replaceChildren(
      ...rows.slice(first, first + count).map((row, offset) =>
        tableRow({
          doc: input.body.ownerDocument,
          row,
          index: first + offset,
          rowHeight: ROW_HEIGHT,
          format
        })
      )
    );
  };
  const schedule = (): void => {
    if (!pending) {
      pending = true;
      input.requestFrame(draw);
    }
  };
  input.region.style.setProperty('--row-height', `${String(ROW_HEIGHT)}px`);
  input.region.addEventListener('scroll', schedule);
  input.observeResize(input.region, schedule);
  return {
    setRows: (next) => {
      rows = next;
      input.region.scrollTo({ top: 0 });
      schedule();
    },
    setFormat: (next) => {
      format = next;
      schedule();
    }
  };
};
