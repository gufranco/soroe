import { DatErrorCode } from '../datErrorCode';
import { countLines } from '../xml/countLines';
import { CmproTokenKind } from './cmproTokenKind';
import type { CmproToken, ScannedToken } from './types';

interface ScanInput {
  readonly buffer: string;
  readonly line: number;
  readonly final: boolean;
}

interface TokenRead {
  readonly token: CmproToken;
  readonly end: number;
}

const LAST_SPACE_CODE = 0x20;
const QUOTE = '"';
const BACKSLASH = '\\';
const ESCAPE = /\\(["\\])/g;
const OPEN = '(';
const CLOSE = ')';
const SNIPPET_LENGTH = 16;
const MAX_TOKEN_LENGTH = 65_536;
const PARENS: ReadonlyMap<string, CmproTokenKind.Open | CmproTokenKind.Close> = new Map([
  ['(', CmproTokenKind.Open],
  [')', CmproTokenKind.Close]
]);

const isSpace = (buffer: string, position: number): boolean =>
  buffer.charCodeAt(position) <= LAST_SPACE_CODE;

const skip = (buffer: string, start: number, space: boolean): number => {
  let position = start;
  while (position < buffer.length && isSpace(buffer, position) === space) {
    position += 1;
  }
  return position;
};

const isEscaped = (buffer: string, quote: number): boolean => {
  let backslashes = 0;
  while (buffer[quote - backslashes - 1] === BACKSLASH) {
    backslashes += 1;
  }
  return backslashes % 2 === 1;
};

const closingQuote = (buffer: string, start: number): number => {
  let close = buffer.indexOf(QUOTE, start + 1);
  while (close !== -1 && isEscaped(buffer, close)) {
    close = buffer.indexOf(QUOTE, close + 1);
  }
  return close;
};

const readQuoted = (input: ScanInput, start: number, line: number): TokenRead | null => {
  const close = closingQuote(input.buffer, start);
  if (close !== -1) {
    const text = input.buffer.slice(start + 1, close).replaceAll(ESCAPE, '$1');
    return { token: { kind: CmproTokenKind.Word, text, line }, end: close + 1 };
  }
  if (!input.final && input.buffer.length - start <= MAX_TOKEN_LENGTH) {
    return null;
  }
  const detail = input.buffer
    .slice(start, start + SNIPPET_LENGTH)
    .split('\n', 1)
    .join('');
  const error = { code: DatErrorCode.UnterminatedString, line, detail };
  return { token: { kind: CmproTokenKind.Failure, error }, end: input.buffer.length };
};

const count = (text: string, mark: string): number => text.split(mark).length - 1;

const wordLength = (text: string): number => {
  let length = text.length;
  let unbalanced = count(text, CLOSE) - count(text, OPEN);
  while (unbalanced > 0 && text[length - 1] === CLOSE) {
    length -= 1;
    unbalanced -= 1;
  }
  return text[length - 1] === OPEN ? length - 1 : length;
};

const readWord = (input: ScanInput, start: number, line: number): TokenRead | null => {
  const end = skip(input.buffer, start, false);
  if (end === input.buffer.length && !input.final && end - start <= MAX_TOKEN_LENGTH) {
    return null;
  }
  const word = input.buffer.slice(start, end);
  const paren = PARENS.get(word.charAt(0));
  const text = paren === undefined ? word.slice(0, wordLength(word)) : word.charAt(0);
  return { token: { kind: paren ?? CmproTokenKind.Word, text, line }, end: start + text.length };
};

const readToken = (input: ScanInput, start: number, line: number): TokenRead | null =>
  input.buffer.startsWith(QUOTE, start)
    ? readQuoted(input, start, line)
    : readWord(input, start, line);

export function* scanCmpro(input: ScanInput): Generator<ScannedToken, void, undefined> {
  let position = 0;
  let line = input.line;
  while (position < input.buffer.length) {
    const start = skip(input.buffer, position, true);
    const tokenLine = line + countLines(input.buffer, position, start);
    const read = start === input.buffer.length ? null : readToken(input, start, tokenLine);
    if (read === null) {
      return;
    }
    const endLine = tokenLine + countLines(input.buffer, start, read.end);
    yield { token: read.token, end: read.end, line: endLine };
    if (read.token.kind === CmproTokenKind.Failure) {
      return;
    }
    position = read.end;
    line = endLine;
  }
}
