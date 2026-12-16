import { describe, expect, it } from 'vitest';

import { Locale } from './locale';
import { translate } from './translate';

describe('translate', () => {
  it('fills placeholders in the chosen locale', () => {
    // Arrange
    const params = { version: '1.2.3' };

    // Act
    const text = translate(Locale.PtBr, 'footerVersion', params);

    // Assert
    expect(text).toBe('Versão 1.2.3');
  });

  it('fills placeholders in Japanese', () => {
    // Arrange
    const params = { version: '0.4.0' };

    // Act
    const text = translate(Locale.Ja, 'footerVersion', params);

    // Assert
    expect(text).toBe('バージョン 0.4.0');
  });

  it('leaves an unknown placeholder as written', () => {
    // Arrange
    const params = { build: '7' };

    // Act
    const text = translate(Locale.En, 'footerVersion', params);

    // Assert
    expect(text).toBe('Version {version}');
  });

  it('returns a message with no placeholders unchanged', () => {
    // Arrange
    const key = 'languageLabel';

    // Act
    const text = translate(Locale.En, key);

    // Assert
    expect(text).toBe('Language');
  });
});
