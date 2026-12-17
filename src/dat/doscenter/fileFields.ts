import type { XmlAttributes } from '../xml/types';

interface Field {
  readonly key: string;
  readonly words: readonly string[];
}

const FILE_LINE = /^file\s*\((.*)\)$/i;
const TOKEN = /[^\s"]+|"[^"]*"/g;
const QUOTE = '"';
const NAME = 'name';
const DATE = 'date';
const NAME_ENDS: ReadonlySet<string> = new Set(['size', 'crc', 'md5', 'sha1']);
const DIGIT = /^\d/;
const TIME = /^\d{1,2}:\d{2}(:\d{2})?$/;

const endsName = (token: string, next: string): boolean => {
  const key = token.toLowerCase();
  return NAME_ENDS.has(key) || (key === DATE && DIGIT.test(next));
};

const continues = (field: Field | undefined, token: string, next: string): field is Field => {
  if (field === undefined) {
    return false;
  }
  if (field.words.length === 0) {
    return true;
  }
  switch (field.key) {
    case NAME:
      return !endsName(token, next);
    case DATE:
      return field.words.length === 1 && TIME.test(token);
    default:
      return false;
  }
};

const fieldsOf = (tokens: readonly string[]): readonly Field[] =>
  tokens.reduce<readonly Field[]>((fields, token, index) => {
    const last = fields.at(-1);
    return continues(last, token, tokens[index + 1] ?? '')
      ? [...fields.slice(0, -1), { ...last, words: [...last.words, token] }]
      : [...fields, { key: token.toLowerCase(), words: [] }];
  }, []);

export const fileFields = (text: string): XmlAttributes | null => {
  const inner = FILE_LINE.exec(text)?.[1];
  if (inner === undefined) {
    return null;
  }
  const tokens = Array.from(inner.matchAll(TOKEN), (match) => match[0].replaceAll(QUOTE, ''));
  return Object.fromEntries(fieldsOf(tokens).map((field) => [field.key, field.words.join(' ')]));
};
