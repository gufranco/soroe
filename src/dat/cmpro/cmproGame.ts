import { attributeValue } from '../logiqx/attributeValue';
import { checkAttributes } from '../logiqx/checkAttributes';
import { GAME_CHILDREN } from '../logiqx/gameChildren';
import { gameEntry } from '../logiqx/gameEntry';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import type { LogiqxItem } from '../logiqx/types';
import { RomStatus } from '../romStatus';
import type { DatGame } from '../types';
import type { XmlAttributes } from '../xml/types';
import { blockValues } from './blockValues';
import type { CmproBlock } from './types';

const STATUSES = Object.values(RomStatus);
const FLAG_KEYS = [RomStatus.BadDump, RomStatus.NoDump] as const;
const BIOS_BLOCK = 'resource';

const childAttributes = (child: CmproBlock): XmlAttributes => {
  const attributes = blockValues.first(child);
  const flag = attributes['flags'] ?? FLAG_KEYS.find((key) => key in attributes);
  return flag === undefined ? attributes : { ...attributes, status: flag };
};

const readChildren = (game: DatGame, children: readonly CmproBlock[]): LogiqxItem => {
  let current = game;
  for (const child of children) {
    const spec = GAME_CHILDREN.get(child.key);
    if (spec === undefined) {
      continue;
    }
    const attributes = childAttributes(child);
    const rules = { flags: STATUSES, ...spec.rules };
    const error = checkAttributes({ element: child.key, attributes, rules, line: child.line });
    if (error !== null) {
      return { kind: LogiqxItemKind.Failure, error };
    }
    current = spec.read(attributes, current);
  }
  return { kind: LogiqxItemKind.Game, game: current };
};

const gameAttributes = (block: CmproBlock): XmlAttributes => ({
  ...blockValues.first(block),
  ...(block.key === BIOS_BLOCK ? { isbios: 'yes' } : {})
});

export const cmproGame = (block: CmproBlock): LogiqxItem => {
  const attributes = gameAttributes(block);
  const rules = gameEntry.rules;
  const error = checkAttributes({ element: block.key, attributes, rules, line: block.line });
  if (error !== null) {
    return { kind: LogiqxItemKind.Failure, error };
  }
  const game: DatGame = {
    ...gameEntry.read(attributes),
    comments: blockValues.all(block, 'comment'),
    description: attributeValue.text(attributes, 'description'),
    year: attributeValue.text(attributes, 'year'),
    manufacturer: attributeValue.text(attributes, 'manufacturer'),
    samples: blockValues.all(block, 'sample')
  };
  return readChildren(game, block.blocks);
};
