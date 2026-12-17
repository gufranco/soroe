import { ForceMerging } from '../forceMerging';
import { ForceNodump } from '../forceNodump';
import { ForcePacking } from '../forcePacking';
import { attributeValue } from '../logiqx/attributeValue';
import { checkAttributes } from '../logiqx/checkAttributes';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import type { LogiqxItem } from '../logiqx/types';
import type { ClrMameProSettings, DatHeader } from '../types';
import type { XmlAttributes } from '../xml/types';
import { blockValues } from './blockValues';
import type { CmproBlock } from './types';

const MERGING = Object.values(ForceMerging);
const NODUMP = Object.values(ForceNodump);
const ZIPPING = ['yes', 'no'] as const;
const SETTING_KEYS = ['header', 'forcemerging', 'forcenodump', 'forcezipping'] as const;
const RULES = { forcemerging: MERGING, forcenodump: NODUMP, forcezipping: ZIPPING };

const settings = (attributes: XmlAttributes): ClrMameProSettings | null =>
  SETTING_KEYS.some((key) => key in attributes)
    ? {
        header: attributeValue.text(attributes, 'header'),
        forceMerging: attributeValue.choice(
          attributes,
          'forcemerging',
          MERGING,
          ForceMerging.Split
        ),
        forceNodump: attributeValue.choice(attributes, 'forcenodump', NODUMP, ForceNodump.Obsolete),
        forcePacking: attributes['forcezipping'] === 'no' ? ForcePacking.Unzip : ForcePacking.Zip
      }
    : null;

const header = (attributes: XmlAttributes): DatHeader => ({
  name: attributeValue.text(attributes, 'name'),
  description: attributeValue.text(attributes, 'description'),
  category: attributeValue.text(attributes, 'category'),
  version: attributeValue.text(attributes, 'version'),
  date: attributeValue.text(attributes, 'date'),
  author: attributeValue.text(attributes, 'author'),
  email: attributeValue.text(attributes, 'email'),
  homepage: attributeValue.text(attributes, 'homepage'),
  url: attributeValue.text(attributes, 'url'),
  comment: attributeValue.text(attributes, 'comment'),
  clrmamepro: settings(attributes),
  romcenter: null
});

export const cmproHeader = (block: CmproBlock): LogiqxItem => {
  const attributes = blockValues.first(block);
  const error = checkAttributes({ element: block.key, attributes, rules: RULES, line: block.line });
  return error === null
    ? { kind: LogiqxItemKind.Header, header: header(attributes) }
    : { kind: LogiqxItemKind.Failure, error };
};
