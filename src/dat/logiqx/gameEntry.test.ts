import { describe, expect, it } from 'vitest';

import { AttributeRule } from './attributeRule';
import { gameEntry } from './gameEntry';

describe('gameEntry', () => {
  it('reads every game attribute of the DTD and starts with no children', () => {
    // Arrange
    const attributes = {
      name: 'pacmanf',
      sourcefile: 'pacman.cpp',
      isbios: 'no',
      cloneof: 'puckman',
      romof: 'puckman',
      sampleof: 'pacman',
      board: 'Namco Pac-Man',
      rebuildto: 'pacman'
    };

    // Act
    const game = gameEntry.read(attributes);

    // Assert
    expect(game).toEqual({
      name: 'pacmanf',
      sourceFile: 'pacman.cpp',
      isBios: false,
      cloneOf: 'puckman',
      romOf: 'puckman',
      sampleOf: 'pacman',
      board: 'Namco Pac-Man',
      rebuildTo: 'pacman',
      comments: [],
      description: '',
      year: '',
      manufacturer: '',
      releases: [],
      biosSets: [],
      roms: [],
      disks: [],
      samples: [],
      archives: []
    });
    expect(gameEntry.rules).toEqual({ name: AttributeRule.Required, isbios: AttributeRule.YesNo });
  });
});
