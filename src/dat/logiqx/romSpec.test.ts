import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { RomStatus } from '../romStatus';
import { gameEntry } from './gameEntry';
import { ROM_SPEC } from './romSpec';

describe('ROM_SPEC', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('appends a ROM with its digests in lower case and a good status by default', () => {
    // Arrange
    const game = gameEntry.read({ name: faker.word.noun() });
    const crc = faker.string.hexadecimal({ length: 8, prefix: '', casing: 'upper' });
    const name = `${faker.word.noun()}.bin`;

    // Act
    const read = ROM_SPEC.read({ name, size: '16', crc }, game);

    // Assert
    expect(read.roms).toEqual([
      {
        name,
        size: 16,
        crc: crc.toLowerCase(),
        md5: '',
        sha1: '',
        sha256: '',
        merge: '',
        status: RomStatus.Good,
        date: ''
      }
    ]);
  });
});
