import { attributeValue } from '../logiqx/attributeValue';
import { EMPTY_HEADER } from '../logiqx/emptyHeader';
import type { DatHeader } from '../types';
import type { ElementTexts } from './types';

export const offlineListHeader = (configuration: ElementTexts): DatHeader => ({
  ...EMPTY_HEADER,
  name: attributeValue.text(configuration, 'datName'),
  description: attributeValue.text(configuration, 'datName'),
  category: attributeValue.text(configuration, 'system'),
  version: attributeValue.text(configuration, 'datVersion')
});
