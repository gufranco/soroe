import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { EMPTY_HEADER } from '../logiqx/emptyHeader';
import { dosCenterHeader } from './dosCenterHeader';

describe('dosCenterHeader', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('maps every DOSCenter header key to the DAT header', () => {
    // Arrange
    const values = {
      name: faker.company.name(),
      description: faker.lorem.sentence(),
      version: faker.system.semver(),
      date: faker.date.past().toISOString().slice(0, 10),
      author: faker.person.fullName(),
      homepage: faker.internet.url(),
      comment: faker.lorem.sentence()
    };

    // Act
    const header = dosCenterHeader(values);

    // Assert
    expect(header).toEqual({ ...EMPTY_HEADER, ...values });
  });

  it('leaves every field empty when the DAT has no header', () => {
    // Arrange
    const values = {};

    // Act
    const header = dosCenterHeader(values);

    // Assert
    expect(header).toEqual(EMPTY_HEADER);
  });
});
