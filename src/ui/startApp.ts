import { z } from 'zod';

import { detectLocale } from '../i18n/detectLocale';
import { Locale } from '../i18n/locale';
import { readHashParam } from '../settings/readHashParam';
import { withHashParam } from '../settings/withHashParam';
import { applyTranslations } from './applyTranslations';
import { languageOptions } from './languageOptions';
import { requireElement } from './requireElement';
import { shellHtml } from './shellHtml';
import type { AppDeps } from './types';

const LOCALE_KEY = 'l';
const localeSchema = z.enum(Locale);

export const startApp = (deps: AppDeps): void => {
  const root = requireElement(deps.doc, '#app', HTMLElement);
  root.innerHTML = shellHtml();
  const picker = requireElement(root, '#language', HTMLSelectElement);
  const browserLocale = detectLocale(deps.languages);
  const show = (locale: Locale): void => {
    applyTranslations(deps.doc, locale, deps.version);
    picker.replaceChildren(...languageOptions(locale));
  };
  const showLinkedLocale = (): void => {
    show(detectLocale(deps.languages, readHashParam(deps.readHash(), LOCALE_KEY)));
  };
  showLinkedLocale();
  deps.onHashChange(showLinkedLocale);
  picker.addEventListener('change', () => {
    const chosen = localeSchema.safeParse(picker.value);
    if (!chosen.success) {
      deps.logger.error({ value: picker.value }, 'unsupported language chosen');
      return;
    }
    show(chosen.data);
    const saved = chosen.data === browserLocale ? null : chosen.data;
    deps.replaceHash(withHashParam(deps.readHash(), LOCALE_KEY, saved));
  });
};
