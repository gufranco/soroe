import { describe, expect, it } from 'vitest';

import { Locale } from '../i18n/locale';
import { LOCALE_NAMES } from './localeNames';

describe('LOCALE_NAMES', () => {
  it('names every locale in its own language', () => {
    // Arrange
    const locales = Object.values(Locale);

    // Act
    const names = locales.map((locale) => LOCALE_NAMES[locale]);

    // Assert
    expect(names).toEqual(['English', 'Português (Brasil)', '日本語']);
  });
});
