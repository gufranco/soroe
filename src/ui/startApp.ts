import { z } from 'zod';

import { detectLocale } from '../i18n/detectLocale';
import { Locale } from '../i18n/locale';
import { readHashParam } from '../settings/readHashParam';
import { withHashParam } from '../settings/withHashParam';
import { applyTranslations } from './applyTranslations';
import { datPanel } from './datPanel';
import { languageOptions } from './languageOptions';
import { panelElements } from './panelElements';
import { requireElement } from './requireElement';
import { shellHtml } from './shellHtml';
import type { AppDeps } from './types';

const LOCALE_KEY = 'l';
const localeSchema = z.enum(Locale);

interface LanguageInput {
  readonly deps: AppDeps;
  readonly picker: HTMLSelectElement;
  readonly browserLocale: Locale;
  readonly show: (locale: Locale) => void;
}

const listenForLanguage = ({ deps, picker, browserLocale, show }: LanguageInput): void => {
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

export const startApp = (deps: AppDeps): void => {
  const root = requireElement(deps.doc, '#app', HTMLElement);
  root.innerHTML = shellHtml();
  const picker = requireElement(root, '#language', HTMLSelectElement);
  const browserLocale = detectLocale(deps.languages);
  const panel = datPanel({
    elements: panelElements(root),
    deps,
    retranslate: (locale) => {
      applyTranslations(deps.doc, locale, deps.version);
    }
  });
  const show = (locale: Locale): void => {
    panel.setLocale(locale);
    picker.replaceChildren(...languageOptions(locale));
  };
  const showLinkedLocale = (): void => {
    show(detectLocale(deps.languages, readHashParam(deps.readHash(), LOCALE_KEY)));
  };
  showLinkedLocale();
  deps.onHashChange(showLinkedLocale);
  listenForLanguage({ deps, picker, browserLocale, show });
};
