import { DatErrorCode } from '../datErrorCode';
import type { DatError } from '../types';
import type { XmlAttributes } from '../xml/types';
import { AttributeRule } from './attributeRule';
import type { AttributeRules } from './types';

interface CheckInput {
  readonly element: string;
  readonly attributes: XmlAttributes;
  readonly rules: AttributeRules;
  readonly line: number;
}

interface Problem {
  readonly code: DatErrorCode;
  readonly detail: string;
}

const SIZE = /^\d+$/;
const CRC32 = /^[0-9a-fA-F]{8}$/;
const MD5 = /^[0-9a-fA-F]{32}$/;
const SHA1 = /^[0-9a-fA-F]{40}$/;
const SHA256 = /^[0-9a-fA-F]{64}$/;

const missing = (where: string): Problem => ({
  code: DatErrorCode.MissingAttribute,
  detail: where
});

const invalid = (where: string, value: string): Problem => ({
  code: DatErrorCode.InvalidValue,
  detail: `${where}="${value}"`
});

const digest = (where: string, value: string | undefined, pattern: RegExp): Problem | null =>
  value === undefined || value === '' || pattern.test(value) ? null : invalid(where, value);

const required = (where: string, value: string | undefined): Problem | null =>
  value === undefined || value === '' ? missing(where) : null;

const size = (where: string, value: string | undefined): Problem | null => {
  if (value === undefined) {
    return missing(where);
  }
  return SIZE.test(value) ? null : invalid(where, value);
};

const choice = (
  where: string,
  value: string | undefined,
  allowed: readonly string[]
): Problem | null =>
  value === undefined || allowed.includes(value) ? null : invalid(where, value);

const problemWith = (
  rule: AttributeRule | readonly string[],
  where: string,
  value: string | undefined
): Problem | null => {
  if (typeof rule === 'object') {
    return choice(where, value, rule);
  }
  switch (rule) {
    case AttributeRule.Required:
      return required(where, value);
    case AttributeRule.Size:
      return size(where, value);
    case AttributeRule.Crc32:
      return digest(where, value, CRC32);
    case AttributeRule.Md5:
      return digest(where, value, MD5);
    case AttributeRule.Sha1:
      return digest(where, value, SHA1);
    case AttributeRule.Sha256:
      return digest(where, value, SHA256);
    case AttributeRule.YesNo:
      return choice(where, value, ['yes', 'no']);
  }
};

export const checkAttributes = (input: CheckInput): DatError | null => {
  const problem = Object.entries(input.rules)
    .map(([key, rule]) => problemWith(rule, `${input.element} ${key}`, input.attributes[key]))
    .find((found): found is Problem => found !== null);
  return problem === undefined ? null : { ...problem, line: input.line };
};
