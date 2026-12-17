import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../dat/datErrorCode';
import { EncodingSource } from '../dat/encodingSource';
import { TextEncoding } from '../dat/textEncoding';
import { createDatClient } from './createDatClient';
import { createDatWorker } from './createDatWorker';

describe('createDatClient', () => {
  it('reads a DAT in a real worker', async () => {
    // Arrange
    const readDat = createDatClient(createDatWorker());
    const file = new File(['<datafile><game name="a"/></datafile>'], 'a.dat');

    // Act
    const result = await readDat(file, null);

    // Assert
    expect(result).toMatchObject({ ok: true, dat: { games: [{ name: 'a' }] } });
  });

  it('asks the worker to read in the chosen encoding', async () => {
    // Arrange
    const readDat = createDatClient(createDatWorker());
    const bytes = [
      ...new TextEncoder().encode('game ( name "'),
      0x83,
      0x5c,
      ...new TextEncoder().encode('" )')
    ];
    const file = new File([new Uint8Array(bytes)], 'a.dat');

    // Act
    const result = await readDat(file, TextEncoding.ShiftJis);

    // Assert
    expect(result).toMatchObject({
      ok: true,
      decoding: { encoding: TextEncoding.ShiftJis, source: EncodingSource.Chosen },
      dat: { games: [{ name: 'ソ' }] }
    });
  });

  it('passes on a DAT the worker could not read', async () => {
    // Arrange
    const readDat = createDatClient(createDatWorker());
    const file = new File(['<datafile>'], 'a.dat');

    // Act
    const result = await readDat(file, null);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.UnclosedElement, line: 1, detail: 'datafile' },
      decoding: { encoding: TextEncoding.Utf8, source: EncodingSource.Detected }
    });
  });

  it('ignores replies that do not carry a DAT result', async () => {
    // Arrange
    const fake = new EventTarget();
    const worker = Object.assign(fake, {
      postMessage: (message: unknown) => {
        const id = (message as { readonly id: number }).id;
        [
          { id, ok: true, value: 'text' },
          { id, ok: true, value: { ok: true, dat: {} } }
        ].forEach((data) => {
          fake.dispatchEvent(new MessageEvent('message', { data }));
        });
      }
    });
    const readDat = createDatClient(worker);

    // Act
    const result = await readDat(new File([''], 'a.dat'), null);

    // Assert
    expect(result).toEqual({ ok: true, dat: {} });
  });
});
