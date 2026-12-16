import { EN } from '../i18n/en';
import type { Locale } from '../i18n/locale';
import { translate } from '../i18n/translate';
import type { MessageKey } from '../i18n/types';

const ARG_ATTRIBUTE = 'data-arg-';

const storedArgs = (element: Element): Readonly<Record<string, string>> =>
  Object.fromEntries(
    [...element.attributes]
      .filter((attribute) => attribute.name.startsWith(ARG_ATTRIBUTE))
      .map((attribute) => [attribute.name.slice(ARG_ATTRIBUTE.length), attribute.value])
  );

const isKey = (value: string | null): value is MessageKey =>
  value !== null && Object.hasOwn(EN, value);

export const applyTranslations = (doc: Document, locale: Locale, version: string): void => {
  doc.documentElement.setAttribute('lang', locale);
  doc.querySelector('title')?.replaceChildren(translate(locale, 'documentTitle'));
  doc
    .querySelector('meta[name="description"]')
    ?.setAttribute('content', translate(locale, 'documentDescription'));
  doc.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.getAttribute('data-i18n');
    element.replaceChildren(
      isKey(key) ? translate(locale, key, { version, ...storedArgs(element) }) : ''
    );
  });
};
