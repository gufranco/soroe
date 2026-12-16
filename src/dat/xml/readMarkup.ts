import { DatErrorCode } from '../datErrorCode';
import { readAttributes } from './readAttributes';
import type { TokenRead, XmlDraft } from './types';
import { XmlEventKind } from './xmlEventKind';

const COMMENT_OPEN = '<!--';
const COMMENT_CLOSE = '-->';
const CDATA_OPEN = '<![CDATA[';
const CDATA_CLOSE = ']]>';
const INSTRUCTION_OPEN = '<?';
const INSTRUCTION_CLOSE = '?>';
const DECLARATION_OPEN = '<!';
const END_TAG_OPEN = '</';
const NAME = /^[A-Za-z_:][\w.:-]*/;
const WHOLE_NAME = /^[A-Za-z_:][\w.:-]*$/;
const SNIPPET_LENGTH = 16;

const malformed = (text: string): XmlDraft => ({
  kind: XmlEventKind.Failure,
  code: DatErrorCode.MalformedTag,
  detail: text.slice(0, SNIPPET_LENGTH)
});

const skipTo = (buffer: string, from: number, terminator: string): TokenRead | null => {
  const at = buffer.indexOf(terminator, from);
  return at === -1 ? null : { end: at + terminator.length, drafts: [] };
};

const readCdata = (buffer: string, start: number): TokenRead | null => {
  const from = start + CDATA_OPEN.length;
  const at = buffer.indexOf(CDATA_CLOSE, from);
  return at === -1
    ? null
    : {
        end: at + CDATA_CLOSE.length,
        drafts: [{ kind: XmlEventKind.Text, text: buffer.slice(from, at) }]
      };
};

const readDeclaration = (buffer: string, start: number): TokenRead | null => {
  const close = buffer.indexOf('>', start);
  const bracket = buffer.indexOf('[', start);
  if (bracket === -1 || (close !== -1 && close < bracket)) {
    return close === -1 ? null : { end: close + 1, drafts: [] };
  }
  const subsetEnd = buffer.indexOf(']', bracket);
  return subsetEnd === -1 ? null : skipTo(buffer, subsetEnd, '>');
};

const readEndTag = (buffer: string, start: number): TokenRead | null => {
  const close = buffer.indexOf('>', start);
  if (close === -1) {
    return null;
  }
  const name = buffer.slice(start + END_TAG_OPEN.length, close).trimEnd();
  const draft: XmlDraft = WHOLE_NAME.test(name)
    ? { kind: XmlEventKind.Close, name }
    : malformed(name);
  return { end: close + 1, drafts: [draft] };
};

const isQuote = (char: string): boolean => char === '"' || char === "'";

const findTagEnd = (buffer: string, start: number): number => {
  let quote = '';
  for (let index = start; index < buffer.length; index += 1) {
    const char = buffer.charAt(index);
    if (quote !== '') {
      quote = char === quote ? '' : quote;
    } else if (isQuote(char)) {
      quote = char;
    } else if (char === '>') {
      return index;
    }
  }
  return -1;
};

const openDrafts = (name: string, body: string, selfClosing: boolean): readonly XmlDraft[] => {
  if (name === '') {
    return [malformed(body)];
  }
  const read = readAttributes(name, body.slice(name.length));
  if (!read.ok) {
    return [{ kind: XmlEventKind.Failure, code: read.code, detail: read.detail }];
  }
  const open: XmlDraft = { kind: XmlEventKind.Open, name, attributes: read.attributes };
  return selfClosing ? [open, { kind: XmlEventKind.Close, name }] : [open];
};

const readStartTag = (buffer: string, start: number): TokenRead | null => {
  const close = findTagEnd(buffer, start);
  if (close === -1) {
    return null;
  }
  const inner = buffer.slice(start + 1, close);
  const selfClosing = inner.endsWith('/');
  const body = selfClosing ? inner.slice(0, -1) : inner;
  const name = NAME.exec(body)?.[0] ?? '';
  return { end: close + 1, drafts: openDrafts(name, body, selfClosing) };
};

export const readMarkup = (buffer: string, start: number): TokenRead | null => {
  if (buffer.startsWith(COMMENT_OPEN, start)) {
    return skipTo(buffer, start + COMMENT_OPEN.length, COMMENT_CLOSE);
  }
  if (buffer.startsWith(CDATA_OPEN, start)) {
    return readCdata(buffer, start);
  }
  if (buffer.startsWith(INSTRUCTION_OPEN, start)) {
    return skipTo(buffer, start + INSTRUCTION_OPEN.length, INSTRUCTION_CLOSE);
  }
  if (buffer.startsWith(DECLARATION_OPEN, start)) {
    return readDeclaration(buffer, start);
  }
  if (buffer.startsWith(END_TAG_OPEN, start)) {
    return readEndTag(buffer, start);
  }
  return readStartTag(buffer, start);
};
