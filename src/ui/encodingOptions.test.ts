import { describe, expect, it } from 'vitest';

import { TextEncoding } from '../dat/textEncoding';
import { Locale } from '../i18n/locale';
import { encodingOptions } from './encodingOptions';

const pickerWith = (options: readonly HTMLElement[]): HTMLSelectElement => {
  const select = document.createElement('select');
  select.append(...options);
  return select;
};

describe('encodingOptions', () => {
  it('starts with automatic detection, selected when nothing was chosen', () => {
    // Arrange
    const input = { doc: document, locale: Locale.En, chosen: null };

    // Act
    const select = pickerWith(encodingOptions(input));

    // Assert
    expect(select.value).toBe('');
    expect(select.options[0]?.textContent).toBe('Detect automatically');
    expect(select.options).toHaveLength(Object.values(TextEncoding).length + 1);
  });

  it('selects the chosen encoding and names its group in the language shown', () => {
    // Arrange
    const input = { doc: document, locale: Locale.PtBr, chosen: TextEncoding.ShiftJis };

    // Act
    const select = pickerWith(encodingOptions(input));

    // Assert
    expect(select.value).toBe('shift_jis');
    expect(select.selectedOptions[0]?.textContent).toBe('Shift_JIS');
    expect(select.querySelector('option:checked')?.parentElement?.getAttribute('label')).toBe(
      'Japonês'
    );
    expect(select.options[0]?.textContent).toBe('Detectar automaticamente');
  });
});
