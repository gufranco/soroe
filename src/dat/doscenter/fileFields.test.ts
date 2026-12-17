import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { fileFields } from './fileFields';

const crc32 = (): string => faker.string.hexadecimal({ length: 8, prefix: '', casing: 'upper' });

describe('fileFields', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('reads an unquoted name with spaces, the size, a date with its time and the CRC32', () => {
    // Arrange
    const name = `${faker.word.noun()} ${faker.word.noun()}\\${faker.word.noun().toUpperCase()}.EXE`;
    const size = String(faker.number.int({ min: 1, max: 1_000_000 }));
    const crc = crc32();
    const line = `file ( name ${name} size ${size} date 1996/03/14 12:30:00 crc ${crc} )`;

    // Act
    const fields = fileFields(line);

    // Assert
    expect(fields).toEqual({ name, size, date: '1996/03/14 12:30:00', crc });
  });

  it('reads a quoted name, keys in any letter case, a SHA-1 and a date without a time', () => {
    // Arrange
    const name = `${faker.word.noun()} date ${faker.word.noun()}.txt`;
    const sha1 = faker.string.hexadecimal({ length: 40, prefix: '', casing: 'lower' });
    const line = `FILE( NAME "${name}" SIZE 1 DATE 1996/03/14 SHA1 ${sha1} )`;

    // Act
    const fields = fileFields(line);

    // Assert
    expect(fields).toEqual({ name, size: '1', date: '1996/03/14', sha1 });
  });

  it('keeps the word date inside a name when no date value follows it', () => {
    // Arrange
    const first = faker.word.noun();
    const crc = crc32();
    const lines = [`file ( name ${first} date crc ${crc} )`, `file ( name ${first} date )`];

    // Act
    const fields = lines.map(fileFields);

    // Assert
    expect(fields).toEqual([{ name: `${first} date`, crc }, { name: `${first} date` }]);
  });

  it('reads a key with no value as empty and an empty block as no fields', () => {
    // Arrange
    const lines = ['file ( size )', 'file ( )'];

    // Act
    const fields = lines.map(fileFields);

    // Assert
    expect(fields).toEqual([{ size: '' }, {}]);
  });

  it('answers null for a line that is not a one-line file block', () => {
    // Arrange
    const lines = [`name ${faker.word.noun()}`, 'file (', `rom ( name ${faker.word.noun()} )`];

    // Act
    const fields = lines.map(fileFields);

    // Assert
    expect(fields).toEqual([null, null, null]);
  });
});
