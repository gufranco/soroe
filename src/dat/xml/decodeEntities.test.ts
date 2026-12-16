import { describe, expect, it } from 'vitest';

import { decodeEntities } from './decodeEntities';

describe('decodeEntities', () => {
  it('returns text without references unchanged', () => {
    // Arrange
    const text = 'Super Mario Bros. (World)';

    // Act
    const decoded = decodeEntities(text);

    // Assert
    expect(decoded).toEqual({ ok: true, text });
  });

  it('decodes the five predefined entities', () => {
    // Arrange
    const text = '&lt;Tom &amp; Jerry&gt; &quot;Hi&quot; &apos;there&apos;';

    // Act
    const decoded = decodeEntities(text);

    // Assert
    expect(decoded).toEqual({ ok: true, text: `<Tom & Jerry> "Hi" 'there'` });
  });

  it('decodes decimal and hexadecimal character references', () => {
    // Arrange
    const text = 'Pok&#233;mon &#x30DD;&#x30B1;';

    // Act
    const decoded = decodeEntities(text);

    // Assert
    expect(decoded).toEqual({ ok: true, text: 'Pokémon ポケ' });
  });

  it('refuses a named entity XML does not predefine', () => {
    // Arrange
    const text = 'Caf&eacute;';

    // Act
    const decoded = decodeEntities(text);

    // Assert
    expect(decoded).toEqual({ ok: false, reference: '&eacute;' });
  });

  it('refuses a character reference outside Unicode or in the surrogate range', () => {
    // Arrange
    const texts = ['&#x110000;', '&#0;', '&#xD800;'];

    // Act
    const decoded = texts.map(decodeEntities);

    // Assert
    expect(decoded).toEqual([
      { ok: false, reference: '&#x110000;' },
      { ok: false, reference: '&#0;' },
      { ok: false, reference: '&#xD800;' }
    ]);
  });

  it('refuses an ampersand that starts no reference', () => {
    // Arrange
    const text = 'Tom & Jerry';

    // Act
    const decoded = decodeEntities(text);

    // Assert
    expect(decoded).toEqual({ ok: false, reference: '& Jerry' });
  });
});
