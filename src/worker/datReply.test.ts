import { describe, expect, it } from 'vitest';

import { datReply } from './datReply';

describe('datReply', () => {
  it('answers a request with the DAT read from its file', async () => {
    // Arrange
    const request = { id: 7, file: new File(['<datafile><game name="a"/></datafile>'], 'a.dat') };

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
    const request = { id: 7, file: 'a.dat' };

    // Act
    const replying = datReply(request);

    // Assert
    await expect(replying).rejects.toThrow('file');
  });
});
