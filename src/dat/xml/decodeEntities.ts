export type Decoded =
  { readonly ok: true; readonly text: string } | { readonly ok: false; readonly reference: string };

interface Piece {
  readonly text: string | null;
  readonly source: string;
}

const REFERENCE = /&(#x[0-9A-Fa-f]+|#[0-9]+|[A-Za-z_:][\w.:-]*);/;
const PREDEFINED: ReadonlyMap<string, string> = new Map([
  ['amp', '&'],
  ['lt', '<'],
  ['gt', '>'],
  ['quot', '"'],
  ['apos', "'"]
]);
const HEX = 16;
const DECIMAL = 10;
const MAX_CODE_POINT = 0x10ffff;
const SURROGATE_FIRST = 0xd800;
const SURROGATE_LAST = 0xdfff;
const SNIPPET_LENGTH = 16;

const fromCodePoint = (value: number): string | null =>
  value > 0 && value <= MAX_CODE_POINT && (value < SURROGATE_FIRST || value > SURROGATE_LAST)
    ? String.fromCodePoint(value)
    : null;

const resolve = (body: string): string | null => {
  if (body.startsWith('#x')) {
    return fromCodePoint(Number.parseInt(body.slice(2), HEX));
  }
  if (body.startsWith('#')) {
    return fromCodePoint(Number.parseInt(body.slice(1), DECIMAL));
  }
  return PREDEFINED.get(body) ?? null;
};

const literal = (part: string): Piece => ({
  text: part.includes('&') ? null : part,
  source: part.slice(part.indexOf('&'), part.indexOf('&') + SNIPPET_LENGTH)
});

const reference = (part: string): Piece => ({ text: resolve(part), source: `&${part};` });

export const decodeEntities = (text: string): Decoded => {
  if (!text.includes('&')) {
    return { ok: true, text };
  }
  const pieces = text
    .split(new RegExp(REFERENCE, 'g'))
    .map((part, index) => (index % 2 === 0 ? literal(part) : reference(part)));
  const broken = pieces.find((piece) => piece.text === null);
  if (broken !== undefined) {
    return { ok: false, reference: broken.source };
  }
  return { ok: true, text: pieces.map((piece) => piece.text).join('') };
};
