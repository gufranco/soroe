import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { chunksOf } from '../../tests/fixtures/chunksOf';
import { seedFromName } from '../../tests/fixtures/seedFromName';
import { textLines } from './textLines';

const linesOf = async (chunks: readonly string[]): Promise<readonly unknown[]> =>
  (await Array.fromAsync(textLines(chunksOf(chunks)))).flat();

describe('textLines', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('numbers each line and drops the carriage return of Windows line ends', async () => {
    // Arrange
    const first = faker.word.noun();
    const second = faker.word.noun();
    const third = faker.word.noun();

    // Act
    const lines = await linesOf([`${first}\r\n${second}\n\n${third}`]);

    // Assert
    expect(lines).toEqual([
      { text: first, line: 1 },
      { text: second, line: 2 },
      { text: '', line: 3 },
      { text: third, line: 4 }
    ]);
  });

  it('joins a line split across chunks and keeps counting from the last chunk', async () => {
    // Arrange
    const word = faker.word.noun();
    const tail = faker.word.noun();

    // Act
    const lines = await linesOf([word.slice(0, 2), `${word.slice(2)}\r`, `\n${tail}\n`]);

    // Assert
    expect(lines).toEqual([
      { text: word, line: 1 },
      { text: tail, line: 2 }
    ]);
  });

  it('yields nothing for empty input', async () => {
    // Arrange
    const chunks: readonly string[] = [];

    // Act
    const lines = await linesOf(chunks);

    // Assert
    expect(lines).toEqual([]);
  });
});
