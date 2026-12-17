import { checkAttributes } from '../logiqx/checkAttributes';
import { gameEntry } from '../logiqx/gameEntry';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import type { TextLine } from '../textLines';
import { blockOpening } from './blockOpening';
import { DosCenterBlock } from './dosCenterBlock';
import { gameLine } from './gameLine';
import { headerSetting } from './headerSetting';
import { stepResult } from './stepResult';
import type { DosCenterState, DosCenterStep, OpenBlock } from './types';

const COMMENT = '#';
const CLOSE = ')';

const outside = (state: DosCenterState, line: TextLine): DosCenterStep => {
  const kind = blockOpening(line.text);
  if (kind === null) {
    return stepResult.malformed(state, line);
  }
  const block = { kind, key: line.text.slice(0, -1).trim(), line: line.line };
  const game = kind === DosCenterBlock.Game ? gameEntry.read({}) : null;
  return stepResult.next({ ...state, block, game });
};

const close = (state: DosCenterState, block: OpenBlock): DosCenterStep => {
  const closed = { ...state, block: null, game: null };
  if (state.game === null) {
    return stepResult.next(closed);
  }
  const error = checkAttributes({
    element: 'game',
    attributes: { name: state.game.name },
    rules: gameEntry.rules,
    line: block.line
  });
  return error === null
    ? { state: closed, item: { kind: LogiqxItemKind.Game, game: state.game } }
    : stepResult.failed(state, error);
};

const setting = (state: DosCenterState, line: TextLine): DosCenterStep => {
  const found = headerSetting(line.text);
  if (found === null) {
    return stepResult.malformed(state, line);
  }
  return found.key in state.header
    ? stepResult.next(state)
    : stepResult.next({ ...state, header: { ...state.header, [found.key]: found.value } });
};

const inside = (state: DosCenterState, block: OpenBlock, line: TextLine): DosCenterStep => {
  if (state.game !== null) {
    return gameLine(state, state.game, line);
  }
  return block.kind === DosCenterBlock.Header ? setting(state, line) : stepResult.next(state);
};

export const dosCenterStep = (state: DosCenterState, line: TextLine): DosCenterStep => {
  const text = line.text.trim();
  if (text === '' || text.startsWith(COMMENT)) {
    return stepResult.next(state);
  }
  const trimmed = { text, line: line.line };
  if (state.block === null) {
    return outside(state, trimmed);
  }
  return text === CLOSE ? close(state, state.block) : inside(state, state.block, trimmed);
};
