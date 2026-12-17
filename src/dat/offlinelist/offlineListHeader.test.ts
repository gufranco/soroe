import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { EMPTY_HEADER } from '../logiqx/emptyHeader';
import { offlineListHeader } from './offlineListHeader';

describe('offlineListHeader', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('names the DAT after datName, files it under its system and keeps datVersion', () => {
    // Arrange
    const configuration = {
      datName: faker.company.name(),
      datVersion: String(faker.number.int({ min: 1, max: 9999 })),
      system: faker.commerce.productName(),
      imFolder: faker.word.noun()
    };

    // Act
    const header = offlineListHeader(configuration);

    // Assert
    expect(header).toEqual({
      ...EMPTY_HEADER,
      name: configuration.datName,
      description: configuration.datName,
      category: configuration.system,
      version: configuration.datVersion
    });
  });

  it('leaves every field empty when the DAT has no configuration', () => {
    // Arrange
    const configuration = {};

    // Act
    const header = offlineListHeader(configuration);

    // Assert
    expect(header).toEqual(EMPTY_HEADER);
  });
});
