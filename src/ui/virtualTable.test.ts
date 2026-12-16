import '../styles/main.css';
import { afterEach, describe, expect, it } from 'vitest';

import type { DatRow } from '../dat/types';
import { virtualTable } from './virtualTable';
import type { VirtualTable } from './virtualTable';

interface Harness {
  readonly region: HTMLElement;
  readonly table: HTMLElement;
  readonly body: HTMLElement;
  readonly frames: (() => void)[];
  readonly resizes: (() => void)[];
}

const harness = (): Harness => {
  const region = document.createElement('div');
  region.style.setProperty('height', '360px');
  region.style.setProperty('overflow', 'auto');
  const table = document.createElement('div');
  const body = document.createElement('div');
  body.classList.add('table-body');
  table.append(body);
  region.append(table);
  document.body.append(region);
  return { region, table, body, frames: [], resizes: [] };
};

const rows = (count: number): readonly DatRow[] =>
  Array.from({ length: count }, (_unused, index) => ({
    game: `Game ${String(index)}`,
    item: `game${String(index)}.bin`,
    size: index,
    crc: '',
    md5: '',
    sha1: '',
    key: ''
  }));

const start = (parts: Harness): VirtualTable =>
  virtualTable({
    region: parts.region,
    table: parts.table,
    body: parts.body,
    requestFrame: (draw) => {
      parts.frames.splice(parts.frames.length, 0, draw);
    },
    observeResize: (_element, listener) => {
      parts.resizes.splice(parts.resizes.length, 0, listener);
    }
  });

const runFrames = (parts: Harness): void => {
  parts.frames.splice(0).forEach((draw) => {
    draw();
  });
};

const shownIndexes = (body: HTMLElement): readonly string[] =>
  [...body.children].map((row) => row.getAttribute('aria-rowindex') ?? '');

describe('virtualTable', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('draws only the rows in view, in one frame however often it is asked', () => {
    // Arrange
    const parts = harness();
    const table = start(parts);

    // Act
    table.setRows(rows(100_000));
    table.setFormat(new Intl.NumberFormat('en'));
    runFrames(parts);

    // Assert
    expect(parts.table.getAttribute('aria-rowcount')).toBe('100001');
    expect(parts.body.getBoundingClientRect().height).toBe(3_600_000);
    expect(shownIndexes(parts.body)).toHaveLength(26);
    expect(shownIndexes(parts.body)[0]).toBe('2');
    expect(parts.region.style.getPropertyValue('--row-height')).toBe('36px');
  });

  it('follows scrolling and resizing', () => {
    // Arrange
    const parts = harness();
    const table = start(parts);
    table.setRows(rows(1000));
    runFrames(parts);
    parts.region.scrollTo({ top: 3600 });
    parts.region.dispatchEvent(new Event('scroll'));
    runFrames(parts);
    parts.region.style.setProperty('height', '720px');

    // Act
    parts.resizes.forEach((listener) => {
      listener();
    });
    runFrames(parts);

    // Assert
    expect(shownIndexes(parts.body)[0]).toBe('94');
    expect(shownIndexes(parts.body)).toHaveLength(36);
  });

  it('reaches the last of 840,000 rows inside a spacer every engine can scroll', () => {
    // Arrange
    const parts = harness();
    const table = start(parts);
    table.setRows(rows(840_000));
    runFrames(parts);

    // Act
    parts.region.scrollTo({ top: parts.region.scrollHeight });
    parts.region.dispatchEvent(new Event('scroll'));
    runFrames(parts);

    // Assert
    const last = parts.body.lastElementChild;
    expect(parts.body.getBoundingClientRect().height).toBe(8_000_000);
    expect(last?.getAttribute('aria-rowindex')).toBe('840001');
    expect(
      Math.round(
        (last?.getBoundingClientRect().bottom ?? 0) - parts.region.getBoundingClientRect().top
      )
    ).toBe(360);
  });

  it('formats sizes with the format it was last given', () => {
    // Arrange
    const parts = harness();
    const table = start(parts);
    table.setRows(rows(2000).slice(1234, 1235));

    // Act
    table.setFormat(new Intl.NumberFormat('pt-BR'));
    runFrames(parts);

    // Assert
    expect(parts.body.querySelector('[role="cell"]:nth-child(3)')?.textContent).toBe('1.234');
  });
});
