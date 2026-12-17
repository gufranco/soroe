import { describe, expect, it } from 'vitest';

import { datReply } from './datReply';

describe('datReply', () => {
  it('answers a request with the DAT read from its file', async () => {
    // Arrange
    const request = {
      id: 7,
      file: new File(['<datafile><game name="a"/></datafile>'], 'a.dat'),
      encoding: null
    };

    // Act
    const reply = await datReply(request);

    // Assert
    expect(reply.transfer).toEqual([]);
    expect(reply.message).toMatchObject({
      id: 7,
      ok: true,
      value: { ok: true, dat: { games: [{ name: 'a' }] } }
    });
  });

  it('refuses a request without a file', async () => {
    // Arrange
    const request = { id: 7, file: 'a.dat', encoding: null };

    // Act
    const replying = datReply(request);

    // Assert
    await expect(replying).rejects.toThrow('file');
  });

  it('reads the file in the encoding the request names, and refuses one it does not know', async () => {
    // Arrange
    const ascii = (text: string): number[] => [...new TextEncoder().encode(text)];
    const bytes = [...ascii('game ( name "'), 0xc0, ...ascii('" )')];
    const file = new File([new Uint8Array(bytes)], 'a.dat');
    const requests = [
      { id: 1, file, encoding: 'windows-1251' },
      { id: 2, file, encoding: 'klingon' }
    ];

    // Act
    const [read, refused] = await Promise.allSettled(requests.map(datReply));

    // Assert
    expect(read).toMatchObject({
      status: 'fulfilled',
      value: { message: { id: 1, value: { ok: true, dat: { games: [{ name: '\u0410' }] } } } }
    });
    expect(refused).toMatchObject({ status: 'rejected' });
  });
});
