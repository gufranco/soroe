import { describe, expect, it } from 'vitest';

import { readDatFile } from '../dat/readDatFile';
import { TextEncoding } from '../dat/textEncoding';
import type { DatRead } from '../dat/types';
import { Locale } from '../i18n/locale';
import { applyTranslations } from './applyTranslations';
import { datPanel } from './datPanel';
import type { DatPanel } from './datPanel';
import { panelElements } from './panelElements';
import { shellHtml } from './shellHtml';
import type { AppDeps } from './types';

interface Harness {
  readonly doc: Document;
  readonly panel: DatPanel;
  readonly logged: string[];
}

const XML = `<datafile>
  <header><name>Test set</name></header>
  <game name="Alpha"><rom name="alpha.bin" size="1234" crc="00000001"/></game>
  <game name="Beta"><rom name="beta.bin" size="5" crc="00000002"/></game>
</datafile>`;

const harness = (readDat: AppDeps['readDat'] = readDatFile): Harness => {
  const doc = document.implementation.createHTMLDocument('panel');
  const root = doc.createElement('div');
  root.innerHTML = shellHtml();
  doc.body.append(root);
  const logged: string[] = [];
  const deps: AppDeps = {
    doc,
    languages: ['en'],
    readHash: () => '',
    replaceHash: () => undefined,
    onHashChange: () => undefined,
    readDat,
    requestFrame: (draw) => {
      draw();
    },
    observeResize: () => undefined,
    logger: {
      error: (_context, message) => {
        logged.splice(logged.length, 0, message);
      }
    },
    version: '1.0.0'
  };
  const panel = datPanel({
    elements: panelElements(root),
    deps,
    retranslate: (locale) => {
      applyTranslations(doc, locale, deps.version);
    }
  });
  panel.setLocale(Locale.En);
  return { doc, panel, logged };
};

const drop = (doc: Document, files: readonly File[]): Event => {
  const transfer = new DataTransfer();
  files.forEach((file) => {
    transfer.items.add(file);
  });
  const event = new DragEvent('drop', { dataTransfer: transfer, cancelable: true });
  doc.dispatchEvent(event);
  return event;
};

const text = (doc: Document, selector: string): string | null | undefined =>
  doc.querySelector(selector)?.textContent;

const SO_SHIFT_JIS = [0x83, 0x5c];
const SONIC_SHIFT_JIS = [0x83, 0x5c, 0x83, 0x6a, 0x83, 0x62, 0x83, 0x4e];

const shiftJisDat = (name: readonly number[]): File => {
  const ascii = (text: string): number[] => [...new TextEncoder().encode(text)];
  const bytes = [
    ...ascii('game ( name "'),
    ...name,
    ...ascii('" rom ( name "a.bin" size 1 crc 00000001 ) )')
  ];
  return new File([new Uint8Array(bytes)], 'sonic.dat');
};

const choose = (doc: Document, value: string): void => {
  const picker = doc.querySelector<HTMLSelectElement>('#encoding');
  if (picker !== null) {
    picker.value = value;
    picker.dispatchEvent(new Event('change'));
  }
};

const hintShown = (doc: Document): boolean =>
  doc.querySelector('#encoding-hint')?.hasAttribute('hidden') === false;

const search = (doc: Document, query: string): void => {
  const input = doc.querySelector<HTMLInputElement>('#search');
  input?.setAttribute('value', query);
  input?.dispatchEvent(new Event('input'));
};

describe('datPanel', () => {
  it('shows the summary, the rows and the counts of a dropped DAT', async () => {
    // Arrange
    const { doc } = harness();

    // Act
    const event = drop(doc, [new File([XML], 'test.dat')]);

    // Assert
    await expect.poll(() => text(doc, '#status')).toBe('test.dat loaded. Games: 2, ROMs: 2.');
    expect(event.defaultPrevented).toBe(true);
    expect(doc.querySelector('#dat-view')?.hasAttribute('hidden')).toBe(false);
    expect(text(doc, '#summary dd')).toBe('Test set');
    expect(text(doc, '#row-count')).toBe('Rows: 2 of 2');
    expect(
      [...doc.querySelectorAll('#table-body [role="row"]')].map((row) => row.textContent)
    ).toEqual(['Alphaalpha.bin1,23400000001', 'Betabeta.bin500000002']);
  });

  it('filters the rows as the search text changes', async () => {
    // Arrange
    const { doc } = harness();
    drop(doc, [new File([XML], 'test.dat')]);
    await expect.poll(() => text(doc, '#row-count')).toBe('Rows: 2 of 2');

    // Act
    search(doc, '00000002');

    // Assert
    expect(text(doc, '#row-count')).toBe('Rows: 1 of 2');
    expect(text(doc, '#table-body [role="cell"]')).toBe('Beta');
  });

  it('keeps the search when a new DAT arrives and reformats numbers on a language change', async () => {
    // Arrange
    const { doc, panel } = harness();
    search(doc, 'alpha');
    drop(doc, [new File([XML], 'test.dat')]);
    await expect.poll(() => text(doc, '#row-count')).toBe('Rows: 1 of 2');

    // Act
    panel.setLocale(Locale.PtBr);

    // Assert
    expect(text(doc, '#row-count')).toBe('Linhas: 1 de 2');
    expect(text(doc, '#table-body [role="cell"]:nth-child(3)')).toBe('1.234');
  });

  it('names the line of a DAT it cannot read and hides the last view', async () => {
    // Arrange
    const { doc } = harness();
    drop(doc, [new File([XML], 'test.dat')]);
    await expect.poll(() => text(doc, '#row-count')).toBe('Rows: 2 of 2');

    // Act
    drop(doc, [new File(['<datafile>\n<game/>\n</datafile>'], 'bad.dat')]);

    // Assert
    await expect
      .poll(() => text(doc, '#status'))
      .toBe('bad.dat, line 2: required attribute missing: game name');
    expect(doc.querySelector('#dat-view')?.hasAttribute('hidden')).toBe(true);
  });

  it('asks for one file when several are dropped, and ignores drops without files', () => {
    // Arrange
    const { doc } = harness();
    doc.dispatchEvent(new DragEvent('drop'));
    doc.querySelector('#dat-file')?.dispatchEvent(new Event('change'));
    const before = text(doc, '#status');

    // Act
    drop(doc, [new File([XML], 'a.dat'), new File([XML], 'b.dat')]);

    // Assert
    expect(before).toBe('No DAT loaded yet.');
    expect(text(doc, '#status')).toBe('Drop one DAT file at a time.');
  });

  it('lets a file be dragged over the page', () => {
    // Arrange
    const { doc } = harness();
    const event = new DragEvent('dragover', { cancelable: true });

    // Act
    doc.dispatchEvent(event);

    // Assert
    expect(event.defaultPrevented).toBe(true);
  });

  it('shows only the answer to the latest read', async () => {
    // Arrange
    const first = Promise.withResolvers<DatRead>();
    const second = Promise.withResolvers<DatRead>();
    const answers = [first.promise, second.promise].values();
    const { doc } = harness(() => answers.next().value ?? Promise.reject(new Error('extra read')));
    drop(doc, [new File([XML], 'old.dat')]);
    drop(doc, [new File([XML], 'new.dat')]);

    // Act
    second.resolve(await readDatFile(new File([XML], 'new.dat'), null));
    await expect.poll(() => text(doc, '#status')).toBe('new.dat loaded. Games: 2, ROMs: 2.');
    first.resolve(await readDatFile(new File(['<datafile/>'], 'old.dat'), null));
    await first.promise;

    // Assert
    expect(text(doc, '#status')).toBe('new.dat loaded. Games: 2, ROMs: 2.');
  });

  it('logs a reader that stops and says so unless a newer read is under way', async () => {
    // Arrange
    const first = Promise.withResolvers<DatRead>();
    const second = Promise.withResolvers<DatRead>();
    const answers = [first.promise, second.promise].values();
    const { doc, logged } = harness(
      () => answers.next().value ?? Promise.reject(new Error('extra read'))
    );
    drop(doc, [new File([XML], 'old.dat')]);
    drop(doc, [new File([XML], 'new.dat')]);

    // Act
    first.reject(new Error('stale worker'));
    second.reject(new Error('worker gone'));

    // Assert
    await expect.poll(() => text(doc, '#status')).toBe('The DAT reader stopped: worker gone');
    expect(logged).toEqual(['the DAT reader failed', 'the DAT reader failed']);
  });

  it('says when the encoding was a guess and reads the file again in the chosen one', async () => {
    // Arrange
    const { doc } = harness();
    drop(doc, [shiftJisDat(SO_SHIFT_JIS)]);
    await expect.poll(() => hintShown(doc)).toBe(true);
    const guessed = text(doc, '#status');

    // Act
    choose(doc, TextEncoding.ShiftJis);

    // Assert
    await expect.poll(() => text(doc, '#status')).toBe('sonic.dat loaded. Games: 1, ROMs: 1.');
    expect(guessed).toContain('sonic.dat, line 1:');
    expect(hintShown(doc)).toBe(false);
    expect(text(doc, '#table-body [role="cell"]')).toBe('ソ');
    expect([...doc.querySelectorAll('#summary dd')].at(-1)?.textContent).toBe('Shift_JIS');
  });

  it('reads the first DAT in an encoding picked before it and reads nothing until it arrives', async () => {
    // Arrange
    const encodings: (TextEncoding | null)[] = [];
    const { doc } = harness((file, encoding) => {
      encodings.splice(encodings.length, 0, encoding);
      return readDatFile(file, encoding);
    });
    choose(doc, TextEncoding.ShiftJis);
    const before = [...encodings];

    // Act
    drop(doc, [shiftJisDat(SONIC_SHIFT_JIS)]);

    // Assert
    await expect.poll(() => text(doc, '#table-body [role="cell"]')).toBe('ソニック');
    expect(before).toEqual([]);
    expect(encodings).toEqual([TextEncoding.ShiftJis]);
    expect(doc.querySelector<HTMLSelectElement>('#encoding')?.value).toBe('shift_jis');
    expect(hintShown(doc)).toBe(false);
  });

  it('detects the encoding of a new DAT after one was picked for the open DAT', async () => {
    // Arrange
    const encodings: (TextEncoding | null)[] = [];
    const { doc } = harness((file, encoding) => {
      encodings.splice(encodings.length, 0, encoding);
      return readDatFile(file, encoding);
    });
    drop(doc, [shiftJisDat(SONIC_SHIFT_JIS)]);
    await expect.poll(() => hintShown(doc)).toBe(true);
    choose(doc, TextEncoding.ShiftJis);
    await expect.poll(() => text(doc, '#table-body [role="cell"]')).toBe('ソニック');
    const accented =
      '<datafile><game name="Pokémon"><rom name="a.bin" size="1" crc="00000001"/></game></datafile>';

    // Act
    drop(doc, [new File([accented], 'utf8.dat')]);

    // Assert
    await expect.poll(() => text(doc, '#table-body [role="cell"]')).toBe('Pokémon');
    expect(encodings).toEqual([null, TextEncoding.ShiftJis, null]);
    expect(doc.querySelector<HTMLSelectElement>('#encoding')?.value).toBe('');
    expect([...doc.querySelectorAll('#summary dd')].at(-1)?.textContent).toBe('UTF-8');
    expect(hintShown(doc)).toBe(false);
  });

  it('goes back to automatic detection when the user picks it', async () => {
    // Arrange
    const { doc } = harness();
    choose(doc, TextEncoding.ShiftJis);
    drop(doc, [shiftJisDat(SONIC_SHIFT_JIS)]);
    await expect.poll(() => text(doc, '#table-body [role="cell"]')).toBe('ソニック');

    // Act
    choose(doc, '');

    // Assert
    await expect.poll(() => hintShown(doc)).toBe(true);
    expect([...doc.querySelectorAll('#summary dd')].at(-1)?.textContent).toBe('Windows-1252');
  });

  it('logs an encoding the picker does not offer and reads nothing', () => {
    // Arrange
    const encodings: (TextEncoding | null)[] = [];
    const { doc, logged } = harness((file, encoding) => {
      encodings.splice(encodings.length, 0, encoding);
      return readDatFile(file, encoding);
    });
    doc.querySelector('#encoding')?.append(new Option('Klingon', 'klingon'));

    // Act
    choose(doc, 'klingon');

    // Assert
    expect(logged).toEqual(['unsupported text encoding chosen']);
    expect(encodings).toEqual([]);
  });

  it('names the picker groups in the language shown', () => {
    // Arrange
    const { doc, panel } = harness();

    // Act
    panel.setLocale(Locale.Ja);

    // Assert
    expect(doc.querySelector('#encoding option')?.textContent).toBe('自動判別');
    expect(doc.querySelector('#encoding optgroup')?.getAttribute('label')).toBe('Unicode');
    expect(
      [...doc.querySelectorAll('#encoding optgroup')].map((group) => group.getAttribute('label'))
    ).toContain('日本語');
  });
});
