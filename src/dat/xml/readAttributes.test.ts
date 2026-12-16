import { describe, expect, it } from 'vitest';

import { DatErrorCode } from '../datErrorCode';
import { readAttributes } from './readAttributes';

describe('readAttributes', () => {
  it('reads double and single quoted values in order', () => {
    // Arrange
    const text = ` name="Tetris (World).gb" size='32768' crc="46df91ad"`;

    // Act
    const read = readAttributes('rom', text);

    // Assert
    expect(read).toEqual({
      ok: true,
      attributes: { name: 'Tetris (World).gb', size: '32768', crc: '46df91ad' }
    });
  });

  it('reads a tag with no attributes', () => {
    // Arrange
    const text = '  ';

    // Act
    const read = readAttributes('header', text);

    // Assert
    expect(read).toEqual({ ok: true, attributes: {} });
  });

  it('decodes references and turns tabs and line breaks into spaces', () => {
    // Arrange
    const text = ` name="Tom &amp; Jerry\t&lt;Proto&gt;\nDisc&#10;1" note="a > b"`;

    // Act
    const read = readAttributes('game', text);

    // Assert
    expect(read).toEqual({
      ok: true,
      attributes: { name: 'Tom & Jerry <Proto> Disc\n1', note: 'a > b' }
    });
  });

  it('allows spaces around the equals sign', () => {
    // Arrange
    const text = ' name = "x"';

    // Act
    const read = readAttributes('sample', text);

    // Assert
    expect(read).toEqual({ ok: true, attributes: { name: 'x' } });
  });

  it('refuses an attribute without a quoted value', () => {
    // Arrange
    const text = ' name=x size="1"';

    // Act
    const read = readAttributes('rom', text);

    // Assert
    expect(read).toEqual({ ok: false, code: DatErrorCode.MalformedTag, detail: 'rom' });
  });

  it('refuses attributes with no space between them', () => {
    // Arrange
    const text = ' name="a"size="1"';

    // Act
    const read = readAttributes('rom', text);

    // Assert
    expect(read).toEqual({ ok: false, code: DatErrorCode.MalformedTag, detail: 'rom' });
  });

  it('refuses the same attribute twice', () => {
    // Arrange
    const text = ' name="a" name="b"';

    // Act
    const read = readAttributes('rom', text);

    // Assert
    expect(read).toEqual({ ok: false, code: DatErrorCode.MalformedTag, detail: 'rom' });
  });

  it('refuses an unknown entity in a value', () => {
    // Arrange
    const text = ' name="Caf&eacute;" size="1"';

    // Act
    const read = readAttributes('rom', text);

    // Assert
    expect(read).toEqual({ ok: false, code: DatErrorCode.UnknownEntity, detail: '&eacute;' });
  });
});
