import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { headerSetting } from './headerSetting';

describe('headerSetting', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('reads a key in any letter case and the rest of the line as its value', () => {
    // Arrange
    const name = faker.company.name();
    const homepage = faker.internet.url();
    const lines = [`Name: ${name}`, `HOMEPAGE:   ${homepage}  `];

    // Act
    const settings = lines.map(headerSetting);

    // Assert
    expect(settings).toEqual([
      { key: 'name', value: name },
      { key: 'homepage', value: homepage }
    ]);
  });

  it('reads a value written right after the colon and an empty value', () => {
    // Arrange
    const author = faker.person.fullName();
    const lines = [`Author:${author}`, 'Comment:'];

    // Act
    const settings = lines.map(headerSetting);

    // Assert
    expect(settings).toEqual([
      { key: 'author', value: author },
      { key: 'comment', value: '' }
    ]);
  });

  it('answers null for a line with no key before a colon', () => {
    // Arrange
    const lines = [faker.word.noun(), `${faker.word.noun()} ${faker.word.noun()}: x`, ': x'];

    // Act
    const settings = lines.map(headerSetting);

    // Assert
    expect(settings).toEqual([null, null, null]);
  });
});
