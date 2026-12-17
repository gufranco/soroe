import { describe, expect, it } from 'vitest';

import { createDatClient } from './createDatClient';
import { createDatWorker } from './createDatWorker';

describe('createDatWorker', () => {
  it('starts a module worker that reads DATs', async () => {
    // Arrange
    const worker = createDatWorker();
    const file = new File(['<datafile><game name="a"/></datafile>'], 'a.dat');

    // Act
    const result = await createDatClient(worker)(file, null);

    // Assert
    expect(worker).toBeInstanceOf(Worker);
    expect(result).toMatchObject({ ok: true, dat: { games: [{ name: 'a' }] } });
    worker.terminate();
  });
});
