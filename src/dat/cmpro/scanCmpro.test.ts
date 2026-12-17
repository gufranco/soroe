import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../datErrorCode';
import { CmproTokenKind } from './cmproTokenKind';
import { scanCmpro } from './scanCmpro';

const LONG = 70_000;

describe('scanCmpro', () => {
  it('reads words, quoted words and parentheses with the line each starts on', () => {
    // Arrange
    const buffer = 'game (\n\tname "Two\nLines" size 4 "("\n)';

    // Act
    const scanned = Array.from(scanCmpro({ buffer, line: 7, final: true }));

    // Assert
    expect(scanned.map((item) => item.token)).toEqual([
      { kind: CmproTokenKind.Word, text: 'game', line: 7 },
      { kind: CmproTokenKind.Open, text: '(', line: 7 },
      { kind: CmproTokenKind.Word, text: 'name', line: 8 },
      { kind: CmproTokenKind.Word, text: 'Two\nLines', line: 8 },
      { kind: CmproTokenKind.Word, text: 'size', line: 9 },
      { kind: CmproTokenKind.Word, text: '4', line: 9 },
      { kind: CmproTokenKind.Word, text: '(', line: 9 },
      { kind: CmproTokenKind.Close, text: ')', line: 10 }
    ]);
    expect(scanned.at(-1)).toMatchObject({ end: buffer.length, line: 10 });
  });

  it('reads escaped quotes and backslashes inside a quoted value', () => {
    // Arrange
    const buffer = String.raw`description "the \"best\" ending \\ part" next`;

    // Act
    const scanned = Array.from(scanCmpro({ buffer, line: 1, final: true }));

    // Assert
    expect(scanned.map((item) => item.token)).toEqual([
      { kind: CmproTokenKind.Word, text: 'description', line: 1 },
      { kind: CmproTokenKind.Word, text: String.raw`the "best" ending \ part`, line: 1 },
      { kind: CmproTokenKind.Word, text: 'next', line: 1 }
    ]);
  });

  it('splits parentheses glued to a word unless the word holds them in pairs', () => {
    // Arrange
    const buffer = 'rom( name Farmyfarm(v1.0) crc 1234abcd)) "x")';

    // Act
    const scanned = Array.from(scanCmpro({ buffer, line: 1, final: true }));

    // Assert
    expect(scanned.map((item) => item.token)).toEqual([
      { kind: CmproTokenKind.Word, text: 'rom', line: 1 },
      { kind: CmproTokenKind.Open, text: '(', line: 1 },
      { kind: CmproTokenKind.Word, text: 'name', line: 1 },
      { kind: CmproTokenKind.Word, text: 'Farmyfarm(v1.0)', line: 1 },
      { kind: CmproTokenKind.Word, text: 'crc', line: 1 },
      { kind: CmproTokenKind.Word, text: '1234abcd', line: 1 },
      { kind: CmproTokenKind.Close, text: ')', line: 1 },
      { kind: CmproTokenKind.Close, text: ')', line: 1 },
      { kind: CmproTokenKind.Word, text: 'x', line: 1 },
      { kind: CmproTokenKind.Close, text: ')', line: 1 }
    ]);
  });

  it('stops before a word that the next chunk may continue', () => {
    // Arrange
    const buffer = 'rom ( na';

    // Act
    const scanned = Array.from(scanCmpro({ buffer, line: 1, final: false }));

    // Assert
    expect(scanned.map((item) => item.token.kind)).toEqual([
      CmproTokenKind.Word,
      CmproTokenKind.Open
    ]);
    expect(scanned.at(-1)?.end).toBe(5);
  });

  it('stops before a quoted value that the next chunk may close', () => {
    // Arrange
    const buffer = 'name "Space';

    // Act
    const scanned = Array.from(scanCmpro({ buffer, line: 1, final: false }));

    // Assert
    expect(scanned.map((item) => item.end)).toEqual([4]);
  });

  it('reports a quoted value still open at the end of the input', () => {
    // Arrange
    const buffer = 'name\n"Space Invaders Part II\nnext';

    // Act
    const scanned = Array.from(scanCmpro({ buffer, line: 1, final: true }));

    // Assert
    expect(scanned.at(-1)?.token).toEqual({
      kind: CmproTokenKind.Failure,
      error: { code: DatErrorCode.UnterminatedString, line: 2, detail: '"Space Invaders ' }
    });
  });

  it('reports a quoted value longer than any DAT value without waiting for more input', () => {
    // Arrange
    const buffer = `name "${'x'.repeat(LONG)}`;

    // Act
    const scanned = Array.from(scanCmpro({ buffer, line: 1, final: false }));

    // Assert
    expect(scanned.at(-1)?.token.kind).toBe(CmproTokenKind.Failure);
  });

  it('takes a word longer than any DAT value as it stands without waiting for more input', () => {
    // Arrange
    const buffer = 'w'.repeat(LONG);

    // Act
    const scanned = Array.from(scanCmpro({ buffer, line: 1, final: false }));

    // Assert
    expect(scanned.map((item) => item.end)).toEqual([LONG]);
  });

  it('reads nothing from whitespace', () => {
    // Arrange
    const buffer = ' \n\t\r\n ';

    // Act
    const scanned = Array.from(scanCmpro({ buffer, line: 1, final: true }));

    // Assert
    expect(scanned).toEqual([]);
  });
});
