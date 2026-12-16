import { Locale } from '../i18n/locale';
import { LOCALE_NAMES } from './localeNames';

const localeOption = (locale: Locale, chosen: Locale): HTMLOptionElement => {
  const option = new Option(LOCALE_NAMES[locale], locale, false, locale === chosen);
  option.setAttribute('lang', locale);
  return option;
};

export const languageOptions = (chosen: Locale): readonly HTMLOptionElement[] =>
  Object.values(Locale).map((locale) => localeOption(locale, chosen));
