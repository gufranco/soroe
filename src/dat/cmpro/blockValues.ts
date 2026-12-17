import type { XmlAttributes } from '../xml/types';
import type { CmproBlock } from './types';

export const blockValues = {
  first: (block: CmproBlock): XmlAttributes =>
    Object.fromEntries(block.values.toReversed().map((entry) => [entry.key, entry.value])),
  all: (block: CmproBlock, key: string): readonly string[] =>
    block.values.flatMap((entry) => (entry.key === key ? [entry.value] : []))
} as const;
