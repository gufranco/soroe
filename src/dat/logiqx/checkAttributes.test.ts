import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../datErrorCode';
import { AttributeRule } from './attributeRule';
import { checkAttributes } from './checkAttributes';
import type { AttributeRules } from './types';

const RULES: AttributeRules = {
  name: AttributeRule.Required,
  size: AttributeRule.Size,
  crc: AttributeRule.Crc32,
  md5: AttributeRule.Md5,
  sha1: AttributeRule.Sha1,
  sha256: AttributeRule.Sha256,
  default: AttributeRule.YesNo,
  status: ['good', 'nodump']
};

const VALID = {
  name: 'Tetris (World).gb',
  size: '32768',
  crc: '46DF91AD',
  md5: '084f1e457749cdec86183189bd88ce69',
  sha1: '74591cc9501af93873f9a5d3eb12da12c0723bbc',
  sha256: '0d8d2e8f1d3a8c6c1c6f8e1b7e3f5a9b2c4d6e8f0a1b3c5d7e9f1a3b5c7d9e1f',
  default: 'yes',
  status: 'nodump'
};

const check = (attributes: Readonly<Record<string, string>>): unknown =>
  checkAttributes({ element: 'rom', attributes, rules: RULES, line: 7 });

describe('checkAttributes', () => {
  it('accepts values that follow every rule, in any letter case for digests', () => {
    // Arrange
    const attributes = VALID;

    // Act
    const problem = check(attributes);

    // Assert
    expect(problem).toBeNull();
  });

  it('accepts optional attributes that are absent or empty digests', () => {
    // Arrange
    const attributes = { name: 'a', crc: '', md5: '' };

    // Act
    const problem = check(attributes);

    // Assert
    expect(problem).toBeNull();
  });

  it('accepts digests that lost or gained leading zeros', () => {
    // Arrange
    const attributes = {
      ...VALID,
      crc: '6DF91AD',
      sha1: '0074591cc9501af93873f9a5d3eb12da12c0723bbc'
    };

    // Act
    const problem = check(attributes);

    // Assert
    expect(problem).toBeNull();
  });

  it('names a missing or empty required attribute', () => {
    // Arrange
    const cases = [{ size: '1' }, { name: '', size: '1' }];

    // Act
    const problems = cases.map(check);

    // Assert
    expect(problems).toEqual([
      { code: DatErrorCode.MissingAttribute, line: 7, detail: 'rom name' },
      { code: DatErrorCode.MissingAttribute, line: 7, detail: 'rom name' }
    ]);
  });

  it('names an attribute whose value breaks its rule', () => {
    // Arrange
    const cases = [
      { ...VALID, size: '0x10' },
      { ...VALID, crc: '146df91ad' },
      { ...VALID, md5: 'z84f1e457749cdec86183189bd88ce69' },
      { ...VALID, sha1: '174591cc9501af93873f9a5d3eb12da12c0723bbc' },
      { ...VALID, sha256: 'abc-' },
      { ...VALID, default: 'true' },
      { ...VALID, status: 'verified' }
    ];

    // Act
    const problems = cases.map(check);

    // Assert
    expect(problems).toEqual([
      { code: DatErrorCode.InvalidValue, line: 7, detail: 'rom size="0x10"' },
      { code: DatErrorCode.InvalidValue, line: 7, detail: 'rom crc="146df91ad"' },
      {
        code: DatErrorCode.InvalidValue,
        line: 7,
        detail: 'rom md5="z84f1e457749cdec86183189bd88ce69"'
      },
      {
        code: DatErrorCode.InvalidValue,
        line: 7,
        detail: 'rom sha1="174591cc9501af93873f9a5d3eb12da12c0723bbc"'
      },
      { code: DatErrorCode.InvalidValue, line: 7, detail: 'rom sha256="abc-"' },
      { code: DatErrorCode.InvalidValue, line: 7, detail: 'rom default="true"' },
      { code: DatErrorCode.InvalidValue, line: 7, detail: 'rom status="verified"' }
    ]);
  });
});
