import { normalizeDigest } from '../normalizeDigest';
import type { XmlAttributes } from '../xml/types';

const text = (attributes: XmlAttributes, key: string): string => attributes[key] ?? '';

const choice = <T extends string>(
  attributes: XmlAttributes,
  key: string,
  allowed: readonly T[],
  fallback: T
): T => allowed.find((value) => value === attributes[key]) ?? fallback;

export const attributeValue = {
  text,
  digest: (attributes: XmlAttributes, key: string, length: number): string =>
    normalizeDigest(text(attributes, key), length) ?? '',
  size: (attributes: XmlAttributes, key: string): number | null => {
    const value = attributes[key];
    return value === undefined ? null : Number(value);
  },
  flag: (attributes: XmlAttributes, key: string): boolean => attributes[key] === 'yes',
  choice
} as const;
