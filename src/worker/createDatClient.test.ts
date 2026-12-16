import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../dat/datErrorCode';
import { createDatClient } from './createDatClient';
import { createDatWorker } from './createDatWorker';

describe('createDatClient', () => {
  it('reads a DAT in a real worker', async () => {
    // Arrange
    const readDat = createDatClient(createDatWorker());
    const file = new File(['<datafile><game name="a"/></datafile>'], 'a.dat');

    // Act
    const result = await readDat(file);

    // Assert
    expect(result).toMatchObject({ ok: true, dat: { games: [{ name: 'a' }] } });
  });

  it('passes on a DAT the worker could not read', async () => {
    // Arrange
    const readDat = createDatClient(createDatWorker());
    const file = new File(['<datafile>'], 'a.dat');

    // Act
    const result = await readDat(file);

    // Assert
    expect(result).toEqual({
      ok: false,
      error: { code: DatErrorCode.UnclosedElement, line: 1, detail: 'datafile' }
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
    const result = await readDat(new File([''], 'a.dat'));

    // Assert
    expect(result).toEqual({ ok: true, dat: {} });
  });
});
