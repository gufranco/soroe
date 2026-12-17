import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../datErrorCode';
import { cmproStep } from './cmproStep';
import { CmproTokenKind } from './cmproTokenKind';
import type { CmproBlock, CmproState, CmproStep, CmproTextToken } from './types';

const START: CmproState = { open: null, parents: [], pending: null };

const token = (text: string, line = 1): CmproTextToken => {
  const kinds = new Map<string, CmproTextToken['kind']>([
    ['(', CmproTokenKind.Open],
    [')', CmproTokenKind.Close]
  ]);
  return { kind: kinds.get(text) ?? CmproTokenKind.Word, text, line };
};

const run = (texts: readonly string[]): readonly CmproStep[] =>
  texts.reduce<readonly CmproStep[]>(
    (steps, text) => [
      ...steps,
      cmproStep(steps.at(-1)?.state ?? START, token(text, steps.length + 1))
    ],
    []
  );

const block = (key: string, line: number, fill: Partial<CmproBlock> = {}): CmproBlock => ({
  key,
  line,
  values: [],
  blocks: [],
  ...fill
});

describe('cmproStep', () => {
  it('finishes a top-level block holding values and a nested block', () => {
    // Arrange
    const texts = ['game', '(', 'name', 'a', 'rom', '(', 'size', '4', 'nodump', ')', ')'];

    // Act
    const steps = run(texts);

    // Assert
    expect(steps.map((step) => step.error)).toEqual(texts.map(() => null));
    expect(steps.at(-1)?.block).toEqual(
      block('game', 1, {
        values: [{ key: 'name', value: 'a' }],
        blocks: [
          block('rom', 5, {
            values: [
              { key: 'size', value: '4' },
              { key: 'nodump', value: '' }
            ]
          })
        ]
      })
    );
    expect(steps.at(-1)?.state).toEqual(START);
  });

  it('reads nodump as a key waiting for its value outside a block', () => {
    // Arrange
    const texts = ['nodump'];

    // Act
    const steps = run(texts);

    // Assert
    expect(steps.at(-1)?.state.pending).toEqual({ key: 'nodump', line: 1 });
  });

  it.each([
    { texts: ['game', 'name'], detail: 'name', line: 2 },
    { texts: ['('], detail: '(', line: 1 },
    { texts: [')'], detail: ')', line: 1 },
    { texts: ['game', '(', 'name', ')'], detail: ')', line: 4 }
  ])('rejects "$detail" where it cannot stand', ({ texts, detail, line }) => {
    // Arrange
    const expected = { code: DatErrorCode.OutOfPlace, line, detail };

    // Act
    const steps = run(texts);

    // Assert
    expect(steps.at(-1)?.error).toEqual(expected);
  });
});
