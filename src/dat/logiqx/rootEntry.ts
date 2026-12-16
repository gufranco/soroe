import { AttributeRule } from './attributeRule';
import { attributeValue } from './attributeValue';
import type { EntrySpec } from './types';

interface Root {
  readonly build: string;
  readonly debug: boolean;
}

export const rootEntry: EntrySpec<Root> = {
  rules: { debug: AttributeRule.YesNo },
  read: (attributes) => ({
    build: attributeValue.text(attributes, 'build'),
    debug: attributeValue.flag(attributes, 'debug')
  })
};
