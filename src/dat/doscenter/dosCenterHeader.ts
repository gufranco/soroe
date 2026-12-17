import { EMPTY_HEADER } from '../logiqx/emptyHeader';
import type { DatHeader } from '../types';
import type { HeaderValues } from './types';

export const dosCenterHeader = (values: HeaderValues): DatHeader => ({
  ...EMPTY_HEADER,
  name: values['name'] ?? '',
  description: values['description'] ?? '',
  version: values['version'] ?? '',
  date: values['date'] ?? '',
  author: values['author'] ?? '',
  homepage: values['homepage'] ?? '',
  comment: values['comment'] ?? ''
});
