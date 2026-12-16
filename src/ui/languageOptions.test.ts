import { describe, expect, it } from 'vitest';

import { Locale } from '../i18n/locale';
import { languageOptions } from './languageOptions';

describe('languageOptions', () => {
  it('names every locale in its own language and marks it with its tag', () => {
    // Arrange
    const chosen = Locale.En;

    // Act
    const options = languageOptions(chosen);

    // Assert
    expect(
      options.map((option) => [option.value, option.getAttribute('lang'), option.textContent])
    ).toEqual([
      ['en', 'en', 'English'],
      ['pt-BR', 'pt-BR', 'Português (Brasil)'],
      ['ja', 'ja', '日本語']
    ]);
  });

  it('selects only the chosen locale', () => {
    // Arrange
    const chosen = Locale.Ja;

    // Act
    const options = languageOptions(chosen);

    // Assert
    expect(options.map((option) => option.selected)).toEqual([false, false, true]);
  });
});
