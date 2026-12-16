import { faker } from '@faker-js/faker';

import type { FixtureGame, FixtureRom } from './logiqxXml';

const MAX_SIZE = 4_194_304;
const REGIONS = ['USA', 'Europe', 'Japan', 'World'] as const;

const fakeRom = (title: string, index: number): FixtureRom => ({
  name: `${title} (Track ${String(index + 1)}).bin`,
  size: faker.number.int({ min: 1, max: MAX_SIZE }),
  crc: faker.string.hexadecimal({ length: 8, prefix: '', casing: 'lower' }),
  md5: faker.string.hexadecimal({ length: 32, prefix: '', casing: 'lower' }),
  sha1: faker.string.hexadecimal({ length: 40, prefix: '', casing: 'lower' })
});

export const fakeGames = (count: number, romsPerGame: number): readonly FixtureGame[] =>
  Array.from({ length: count }, (_unused, index) => {
    const title = `${faker.commerce.productName()} ${String(index)} (${faker.helpers.arrayElement(REGIONS)})`;
    return {
      name: title,
      description: title,
      roms: Array.from({ length: romsPerGame }, (_rom, romIndex) => fakeRom(title, romIndex))
    };
  });
