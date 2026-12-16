import type { MessageKey } from '../i18n/types';

const ARG_ATTRIBUTE = 'data-arg-';

export const showMessage = (
  element: HTMLElement,
  key: MessageKey,
  args: Readonly<Record<string, string>> = {}
): void => {
  element
    .getAttributeNames()
    .filter((name) => name.startsWith(ARG_ATTRIBUTE))
    .forEach((name) => {
      element.removeAttribute(name);
    });
  element.setAttribute('data-i18n', key);
  Object.entries(args).forEach(([name, value]) => {
    element.setAttribute(`${ARG_ATTRIBUTE}${name}`, value);
  });
};
