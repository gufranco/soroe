import { DatErrorCode } from '../datErrorCode';
import { decodeEntities } from './decodeEntities';
import type { Decoded } from './decodeEntities';
import type { XmlAttributes } from './types';

export type AttributesRead =
  | { readonly ok: true; readonly attributes: XmlAttributes }
  | { readonly ok: false; readonly code: DatErrorCode; readonly detail: string };

interface Attribute {
  readonly name: string;
  readonly value: Decoded;
}

const ATTRIBUTE = /\s+[^\s=]+\s*=\s*(?:"[^"]*"|'[^']*')/gy;
const VALUE_WHITESPACE = /[\t\n\r]/g;

const isFailed = (value: Decoded): value is Extract<Decoded, { readonly ok: false }> => !value.ok;

const toAttribute = (match: string): Attribute => {
  const equals = match.indexOf('=');
  const quoted = match.slice(equals + 1).trim();
  return {
    name: match.slice(0, equals).trim(),
    value: decodeEntities(quoted.slice(1, -1).replace(VALUE_WHITESPACE, ' '))
  };
};

const isWellFormed = (text: string, matches: readonly string[]): boolean => {
  const consumed = matches.reduce((total, match) => total + match.length, 0);
  const names = matches.map((match) => match.slice(0, match.indexOf('=')).trim());
  return text.slice(consumed).trim() === '' && new Set(names).size === names.length;
};

export const readAttributes = (tag: string, text: string): AttributesRead => {
  const matches = Array.from(text.matchAll(new RegExp(ATTRIBUTE)), (match) => match[0]);
  if (!isWellFormed(text, matches)) {
    return { ok: false, code: DatErrorCode.MalformedTag, detail: tag };
  }
  const attributes = matches.map(toAttribute);
  const entries = attributes.flatMap((attribute) =>
    attribute.value.ok ? [[attribute.name, attribute.value.text] as const] : []
  );
  const broken = attributes.map((attribute) => attribute.value).find(isFailed);
  if (broken !== undefined) {
    return { ok: false, code: DatErrorCode.UnknownEntity, detail: broken.reference };
  }
  return { ok: true, attributes: Object.fromEntries(entries) };
};
