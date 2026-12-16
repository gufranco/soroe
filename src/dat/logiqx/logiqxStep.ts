import { DatErrorCode } from '../datErrorCode';
import type { DatError, DatGame } from '../types';
import type { XmlClose, XmlEvent, XmlOpen, XmlText } from '../xml/types';
import { XmlEventKind } from '../xml/xmlEventKind';
import { checkAttributes } from './checkAttributes';
import { EMPTY_HEADER } from './emptyHeader';
import { GAME_CHILDREN } from './gameChildren';
import { gameEntry } from './gameEntry';
import { HEADER_CHILDREN } from './headerChildren';
import { LogiqxItemKind } from './logiqxItemKind';
import { rootEntry } from './rootEntry';
import type { AttributeRules, ElementSpec, LogiqxState, LogiqxStep } from './types';

const ROOT_NAMES: ReadonlySet<string> = new Set(['datafile', 'mame']);
const GAME_NAMES: ReadonlySet<string> = new Set(['game', 'machine']);
const HEADER_TEXT = [
  'name',
  'description',
  'category',
  'version',
  'date',
  'author',
  'email',
  'homepage',
  'url',
  'comment'
] as const;
const GAME_TEXT = ['description', 'year', 'manufacturer'] as const;
const ROOT_DEPTH = 0;
const ENTRY_DEPTH = 1;
const CHILD_DEPTH = 2;
const FIELD_DEPTH = 3;

const isOneOf = <T extends string>(values: readonly T[], value: string): value is T =>
  values.some((candidate) => candidate === value);

const reject = (state: LogiqxState, error: DatError): LogiqxStep => ({
  state,
  item: { kind: LogiqxItemKind.Failure, error }
});

const problemIn = (event: XmlOpen, rules: AttributeRules): DatError | null =>
  checkAttributes({ element: event.name, attributes: event.attributes, rules, line: event.line });

const openRoot = (state: LogiqxState, event: XmlOpen): LogiqxStep => {
  if (!ROOT_NAMES.has(event.name)) {
    return reject(state, {
      code: DatErrorCode.UnsupportedRoot,
      line: event.line,
      detail: event.name
    });
  }
  const problem = problemIn(event, rootEntry.rules);
  return problem === null
    ? { state, item: { kind: LogiqxItemKind.Root, ...rootEntry.read(event.attributes) } }
    : reject(state, problem);
};

const openEntry = (state: LogiqxState, event: XmlOpen): LogiqxStep => {
  if (event.name === 'header') {
    return { state: { ...state, header: EMPTY_HEADER }, item: null };
  }
  if (!GAME_NAMES.has(event.name)) {
    return { state, item: null };
  }
  const problem = problemIn(event, gameEntry.rules);
  return problem === null
    ? { state: { ...state, game: gameEntry.read(event.attributes) }, item: null }
    : reject(state, problem);
};

const applySpec = <T>(
  state: LogiqxState,
  event: XmlOpen,
  spec: ElementSpec<T> | undefined,
  apply: (read: (target: T) => T) => LogiqxState
): LogiqxStep => {
  if (spec === undefined) {
    return { state, item: null };
  }
  const problem = problemIn(event, spec.rules);
  return problem === null
    ? { state: apply((target) => spec.read(event.attributes, target)), item: null }
    : reject(state, problem);
};

const openChild = (state: LogiqxState, event: XmlOpen): LogiqxStep => {
  const { header, game } = state;
  if (header !== null) {
    return applySpec(state, event, HEADER_CHILDREN.get(event.name), (read) => ({
      ...state,
      header: read(header)
    }));
  }
  if (game !== null) {
    return applySpec(state, event, GAME_CHILDREN.get(event.name), (read) => ({
      ...state,
      game: read(game)
    }));
  }
  return { state, item: null };
};

const openStep = (state: LogiqxState, event: XmlOpen): LogiqxStep => {
  const entered: LogiqxState = { ...state, path: [...state.path, event.name], text: '' };
  switch (state.path.length) {
    case ROOT_DEPTH:
      return openRoot(entered, event);
    case ENTRY_DEPTH:
      return openEntry(entered, event);
    case CHILD_DEPTH:
      return openChild(entered, event);
    default:
      return { state: entered, item: null };
  }
};

const gameField = (game: DatGame, name: string, text: string): DatGame => {
  if (name === 'comment') {
    return { ...game, comments: [...game.comments, text] };
  }
  return isOneOf(GAME_TEXT, name) ? { ...game, [name]: text } : game;
};

const closeField = (state: LogiqxState, name: string): LogiqxState => {
  if (state.header !== null && isOneOf(HEADER_TEXT, name)) {
    return { ...state, header: { ...state.header, [name]: state.text } };
  }
  return state.game === null ? state : { ...state, game: gameField(state.game, name, state.text) };
};

const closeEntry = (state: LogiqxState): LogiqxStep => {
  if (state.header !== null) {
    return {
      state: { ...state, header: null },
      item: { kind: LogiqxItemKind.Header, header: state.header }
    };
  }
  if (state.game !== null) {
    return {
      state: { ...state, game: null },
      item: { kind: LogiqxItemKind.Game, game: state.game }
    };
  }
  return { state, item: null };
};

const closeStep = (state: LogiqxState, event: XmlClose): LogiqxStep => {
  const left: LogiqxState = { ...state, path: state.path.slice(0, -1) };
  switch (state.path.length) {
    case CHILD_DEPTH:
      return closeEntry(left);
    case FIELD_DEPTH:
      return { state: closeField(left, event.name), item: null };
    default:
      return { state: left, item: null };
  }
};

const textStep = (state: LogiqxState, event: XmlText): LogiqxState =>
  state.path.length === FIELD_DEPTH ? { ...state, text: state.text + event.text } : state;

export const logiqxStep = (state: LogiqxState, event: XmlEvent): LogiqxStep => {
  switch (event.kind) {
    case XmlEventKind.Open:
      return openStep(state, event);
    case XmlEventKind.Close:
      return closeStep(state, event);
    case XmlEventKind.Text:
      return { state: textStep(state, event), item: null };
    case XmlEventKind.Failure:
      return reject(state, { code: event.code, line: event.line, detail: event.detail });
  }
};
