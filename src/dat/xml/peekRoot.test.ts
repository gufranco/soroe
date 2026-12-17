import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import { peekRoot } from './peekRoot';
import type { XmlEvent } from './types';
import { XmlEventKind } from './xmlEventKind';

const batchesOf = async function* (
  batches: readonly (readonly XmlEvent[])[]
): AsyncGenerator<readonly XmlEvent[], void, undefined> {
  for (const batch of batches) {
    yield await Promise.resolve(batch);
  }
};

const open = (name: string, line: number): XmlEvent => ({
  kind: XmlEventKind.Open,
  name,
  attributes: {},
  line
});

describe('peekRoot', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('names the first element and replays every batch it read', async () => {
    // Arrange
    const name = faker.word.noun();
    const text: XmlEvent = { kind: XmlEventKind.Text, text: '\n', line: 1 };
    const batches = [[text], [open(name, 2)], [open('game', 3)]];

    // Act
    const peeked = await peekRoot(batchesOf(batches));

    // Assert
    expect(peeked.root).toBe(name);
    expect(await Array.fromAsync(peeked.batches)).toEqual(batches);
  });

  it('answers no root when a failure comes before any element', async () => {
    // Arrange
    const failure: XmlEvent = {
      kind: XmlEventKind.Failure,
      code: DatErrorCode.TextOutsideRoot,
      detail: faker.word.noun(),
      line: 1
    };
    const batches = [[failure], [open('datafile', 2)]];

    // Act
    const peeked = await peekRoot(batchesOf(batches));

    // Assert
    expect(peeked.root).toBeNull();
    expect(await Array.fromAsync(peeked.batches)).toEqual(batches);
  });

  it('answers no root for events with no element at all', async () => {
    // Arrange
    const batches = [[{ kind: XmlEventKind.Text, text: ' ', line: 1 } satisfies XmlEvent]];

    // Act
    const peeked = await peekRoot(batchesOf(batches));

    // Assert
    expect(peeked.root).toBeNull();
    expect(await Array.fromAsync(peeked.batches)).toEqual(batches);
  });
});
