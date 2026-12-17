import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { blockOpening } from './blockOpening';
import { DosCenterBlock } from './dosCenterBlock';

describe('blockOpening', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('reads the header and game blocks in any letter case, with or without a space', () => {
    // Arrange
    const lines = ['DOSCenter (', 'doscenter(', 'game (', 'GAME('];

    // Act
    const blocks = lines.map(blockOpening);

    // Assert
    expect(blocks).toEqual([
      DosCenterBlock.Header,
      DosCenterBlock.Header,
      DosCenterBlock.Game,
      DosCenterBlock.Game
    ]);
  });

  it('files a block it does not know under other', () => {
    // Arrange
    const line = `${faker.word.noun()}x (`;

    // Act
    const block = blockOpening(line);

    // Assert
    expect(block).toBe(DosCenterBlock.Other);
  });

  it('answers null for a line that does not open a block', () => {
    // Arrange
    const lines = [`name ${faker.word.noun()}`, 'file ( name a size 1 )', '(', 'two words ('];

    // Act
    const blocks = lines.map(blockOpening);

    // Assert
    expect(blocks).toEqual([null, null, null, null]);
  });
});
