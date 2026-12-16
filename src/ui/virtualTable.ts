import type { DatRow } from '../dat/types';
import { scrollWindow } from './scrollWindow';
import { TABLE_GEOMETRY } from './tableGeometry';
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

const HEADER_ROWS = 1;

export const virtualTable = (input: TableInput): VirtualTable => {
  let rows: readonly DatRow[] = [];
  let format = new Intl.NumberFormat();
  let pending = false;
  const draw = (): void => {
    pending = false;
    const { first, count, spacer, shift } = scrollWindow({
      scrollTop: input.region.scrollTop,
      viewport: input.region.clientHeight,
      rows: rows.length
    });
    input.table.setAttribute('aria-rowcount', String(rows.length + HEADER_ROWS));
    input.body.style.setProperty('height', `${String(spacer)}px`);
    input.body.replaceChildren(
      ...rows.slice(first, first + count).map((row, offset) =>
        tableRow({
          doc: input.body.ownerDocument,
          row,
          index: first + offset,
          top: (first + offset) * TABLE_GEOMETRY.rowHeight + shift,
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
  input.region.style.setProperty('--row-height', `${String(TABLE_GEOMETRY.rowHeight)}px`);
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
