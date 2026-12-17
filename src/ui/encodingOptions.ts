import type { TextEncoding } from '../dat/textEncoding';
import type { Locale } from '../i18n/locale';
import { translate } from '../i18n/translate';
import { ENCODING_GROUPS } from './encodingGroups';
import type { EncodingGroup } from './encodingGroups';
import { ENCODING_NAMES } from './encodingNames';

const AUTOMATIC = '';

interface OptionsInput {
  readonly doc: Document;
  readonly locale: Locale;
  readonly chosen: TextEncoding | null;
}

const groupElement = (input: OptionsInput, group: EncodingGroup): HTMLOptGroupElement => {
  const element = input.doc.createElement('optgroup');
  element.label = translate(input.locale, group.label);
  element.append(
    ...group.encodings.map(
      (encoding) => new Option(ENCODING_NAMES[encoding], encoding, false, encoding === input.chosen)
    )
  );
  return element;
};

export const encodingOptions = (input: OptionsInput): readonly HTMLElement[] => [
  new Option(translate(input.locale, 'encodingAutomatic'), AUTOMATIC, false, input.chosen === null),
  ...ENCODING_GROUPS.map((group) => groupElement(input, group))
];
