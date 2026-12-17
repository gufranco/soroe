import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { RomCenterSection } from './romCenterSection';
import { sectionHeader } from './sectionHeader';

describe('sectionHeader', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('reads each RomCenter section in any letter case', () => {
    // Arrange
    const lines = ['[CREDITS]', '[dat]', '[Emulator]', '[GAMES]', '[RESOURCES]'];

    // Act
    const sections = lines.map(sectionHeader);

    // Assert
    expect(sections).toEqual([
      RomCenterSection.Credits,
      RomCenterSection.Dat,
      RomCenterSection.Emulator,
      RomCenterSection.Games,
      RomCenterSection.Resources
    ]);
  });

  it('files a section it does not know under other', () => {
    // Arrange
    const line = `[${faker.word.noun().toUpperCase()}X]`;

    // Act
    const section = sectionHeader(line);

    // Assert
    expect(section).toBe(RomCenterSection.Other);
  });

  it('answers null for a line that is not a section header', () => {
    // Arrange
    const lines = [`${faker.word.noun()}=${faker.word.noun()}`, '[GAMES', 'GAMES]'];

    // Act
    const sections = lines.map(sectionHeader);

    // Assert
    expect(sections).toEqual([null, null, null]);
  });
});
