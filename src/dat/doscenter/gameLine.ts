import { AttributeRule } from '../logiqx/attributeRule';
import { checkAttributes } from '../logiqx/checkAttributes';
import { ROM_SPEC } from '../logiqx/romSpec';
import type { TextLine } from '../textLines';
import type { DatGame } from '../types';
import { fileFields } from './fileFields';
import { stepResult } from './stepResult';
import type { DosCenterState, DosCenterStep } from './types';

const NAME_LINE = /^name(?:\s+(.*))?$/i;
const FILE_START = /^file\b/i;
const QUOTE = '"';
const FILE_RULES = { ...ROM_SPEC.rules, name: AttributeRule.Required };

const fileLine = (state: DosCenterState, game: DatGame, line: TextLine): DosCenterStep => {
  const attributes = fileFields(line.text);
  if (attributes === null) {
    return FILE_START.test(line.text) ? stepResult.malformed(state, line) : stepResult.next(state);
  }
  const error = checkAttributes({
    element: 'file',
    attributes,
    rules: FILE_RULES,
    line: line.line
  });
  return error === null
    ? stepResult.next({ ...state, game: ROM_SPEC.read(attributes, game) })
    : stepResult.failed(state, error);
};

export const gameLine = (state: DosCenterState, game: DatGame, line: TextLine): DosCenterStep => {
  const name = NAME_LINE.exec(line.text);
  if (name === null) {
    return fileLine(state, game, line);
  }
  const text = (name[1] ?? '').replaceAll(QUOTE, '');
  return stepResult.next({ ...state, game: { ...game, name: text } });
};
