import type { LogiqxItem } from '../logiqx/types';
import { cmproGame } from './cmproGame';
import { cmproHeader } from './cmproHeader';
import type { CmproBlock } from './types';

const HEADER_BLOCK = 'clrmamepro';
const GAME_BLOCKS: ReadonlySet<string> = new Set(['game', 'machine', 'resource']);

export const cmproItem = (block: CmproBlock): LogiqxItem | null => {
  if (block.key === HEADER_BLOCK) {
    return cmproHeader(block);
  }
  return GAME_BLOCKS.has(block.key) ? cmproGame(block) : null;
};
