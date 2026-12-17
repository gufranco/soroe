import { faker } from '@faker-js/faker';
import { beforeEach, describe, expect, it } from 'vitest';

import { seedFromName } from '../../../tests/fixtures/seedFromName';
import { DatErrorCode } from '../datErrorCode';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import { stepResult } from './stepResult';
import type { DosCenterState } from './types';

const START: DosCenterState = { block: null, header: {}, game: null };

describe('stepResult', () => {
  beforeEach((context) => {
    faker.seed(seedFromName(context.task.name));
  });

  it('moves to the next state without an item', () => {
    // Arrange
    const state = { ...START, header: { name: faker.word.noun() } };

    // Act
    const step = stepResult.next(state);

    // Assert
    expect(step).toEqual({ state, item: null });
  });

  it('keeps the state and carries a failure', () => {
    // Arrange
    const error = { code: DatErrorCode.MissingAttribute, line: 3, detail: 'game name' };

    // Act
    const step = stepResult.failed(START, error);

    // Assert
    expect(step).toEqual({ state: START, item: { kind: LogiqxItemKind.Failure, error } });
  });

  it('names a line it cannot read as a malformed DOSCenter line', () => {
    // Arrange
    const line = { text: faker.lorem.words(3), line: faker.number.int({ min: 1, max: 99 }) };

    // Act
    const step = stepResult.malformed(START, line);

    // Assert
    expect(step.item).toEqual({
      kind: LogiqxItemKind.Failure,
      error: { code: DatErrorCode.MalformedDosCenterLine, line: line.line, detail: line.text }
    });
  });
});
