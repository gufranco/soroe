import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { RomStatus } from '../romStatus';
import type { DatGame } from '../types';
import { gameEntry } from './gameEntry';
import { GAME_CHILDREN } from './gameChildren';

const add = (
  element: string,
  attributes: Readonly<Record<string, string>>
): DatGame | undefined => {
  const game = gameEntry.read({ name: faker.word.noun() });
  return GAME_CHILDREN.get(element)?.read(attributes, game);
};

describe('GAME_CHILDREN', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('appends a rom with every DTD attribute and lowercase digests', () => {
    // Arrange
    const name = `${faker.word.noun()}.bin`;
    const attributes = {
      name,
      size: '1024',
      crc: 'ABCDEF01',
      md5: faker.string.hexadecimal({ length: 32, prefix: '', casing: 'upper' }),
      sha1: faker.string.hexadecimal({ length: 40, prefix: '' }),
      sha256: faker.string.hexadecimal({ length: 64, prefix: '' }),
      merge: 'parent.bin',
      status: 'baddump',
      date: '1996-01-01'
    };

    // Act
    const game = add('rom', attributes);

    // Assert
    expect(game?.roms).toEqual([
      {
        name,
        size: 1024,
        crc: 'abcdef01',
        md5: attributes.md5.toLowerCase(),
        sha1: attributes.sha1.toLowerCase(),
        sha256: attributes.sha256.toLowerCase(),
        merge: 'parent.bin',
        status: RomStatus.BadDump,
        date: '1996-01-01'
      }
    ]);
  });

  it('appends a disk, a release, a BIOS set, a sample and an archive', () => {
    // Arrange
    const attributes = { name: faker.word.noun(), region: 'USA', description: 'BIOS v2' };

    // Act
    const games = ['disk', 'release', 'biosset', 'sample', 'archive'].map((element) =>
      add(element, attributes)
    );

    // Assert
    expect(games.map((game) => game?.disks)[0]).toEqual([
      { name: attributes.name, md5: '', sha1: '', merge: '', status: RomStatus.Good }
    ]);
    expect(games.map((game) => game?.releases)[1]).toEqual([
      { name: attributes.name, region: 'USA', language: '', date: '', isDefault: false }
    ]);
    expect(games.map((game) => game?.biosSets)[2]).toEqual([
      { name: attributes.name, description: 'BIOS v2', isDefault: false }
    ]);
    expect(games.map((game) => game?.samples)[3]).toEqual([attributes.name]);
    expect(games.map((game) => game?.archives)[4]).toEqual([attributes.name]);
  });
});
