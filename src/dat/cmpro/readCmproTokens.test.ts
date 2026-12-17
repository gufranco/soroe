import { describe, expect, it } from 'vitest';

import { chunksOf } from '../../../tests/fixtures/chunksOf';

import { DatErrorCode } from '../datErrorCode';
import { CmproTokenKind } from './cmproTokenKind';
import { readCmproTokens } from './readCmproTokens';

const LONG = 70_000;

describe('readCmproTokens', () => {
  it('joins tokens split across chunk boundaries and keeps counting lines', async () => {
    // Arrange
    const chunks = ['game (\n\tna', 'me "Pac', ' Land"\n', ')'];

    // Act
    const tokens = (await Array.fromAsync(readCmproTokens(chunksOf(chunks)))).flat();

    // Assert
    expect(tokens).toEqual([
      { kind: CmproTokenKind.Word, text: 'game', line: 1 },
      { kind: CmproTokenKind.Open, text: '(', line: 1 },
      { kind: CmproTokenKind.Word, text: 'name', line: 2 },
      { kind: CmproTokenKind.Word, text: 'Pac Land', line: 2 },
      { kind: CmproTokenKind.Close, text: ')', line: 3 }
    ]);
  });

  it('stops at a failure without reading further chunks', async () => {
    // Arrange
    const chunks = [`name "${'x'.repeat(LONG)}`, 'game ('];

    // Act
    const batches = await Array.fromAsync(readCmproTokens(chunksOf(chunks)));

    // Assert
    expect(batches.flat().map((token) => token.kind)).toEqual([
      CmproTokenKind.Word,
      CmproTokenKind.Failure
    ]);
  });

  it('reports a quoted value the input never closes', async () => {
    // Arrange
    const chunks = ['game (\n', 'name "never'];

    // Act
    const tokens = (await Array.fromAsync(readCmproTokens(chunksOf(chunks)))).flat();

    // Assert
    expect(tokens.at(-1)).toEqual({
      kind: CmproTokenKind.Failure,
      error: { code: DatErrorCode.UnterminatedString, line: 2, detail: '"never' }
    });
  });
});
