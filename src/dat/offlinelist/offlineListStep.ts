import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import type { XmlClose, XmlEvent, XmlOpen } from '../xml/types';
import { XmlEventKind } from '../xml/xmlEventKind';
import { offlineListGame } from './offlineListGame';
import { offlineListHeader } from './offlineListHeader';
import type { OfflineListState, OfflineListStep, OpenGame } from './types';

const SEPARATOR = '/';
const GAME = 'games/game';
const ROM_CRC = 'games/game/files/romCRC';
const CONFIGURATION = 'configuration';
const GAME_FIELD_DEPTH = 3;
const CONFIGURATION_FIELD_DEPTH = 2;

const within = (path: readonly string[]): readonly string[] => path.slice(1);

const next = (state: OfflineListState): OfflineListStep => ({ state, item: null });

const openStep = (state: OfflineListState, event: XmlOpen): OfflineListStep => {
  const path = [...state.path, event.name];
  const entered = { ...state, path, text: '' };
  switch (within(path).join(SEPARATOR)) {
    case GAME:
      return next({ ...entered, game: { line: event.line, fields: {}, roms: [] } });
    case ROM_CRC:
      return next({ ...entered, extension: event.attributes['extension'] ?? '' });
    default:
      return next(entered);
  }
};

const gameField = (state: OfflineListState, game: OpenGame, event: XmlClose): OpenGame =>
  within(state.path).length === GAME_FIELD_DEPTH
    ? { ...game, fields: { ...game.fields, [event.name]: state.text.trim() } }
    : game;

const closeInGame = (state: OfflineListState, game: OpenGame, event: XmlClose): OfflineListStep => {
  switch (within(state.path).join(SEPARATOR)) {
    case GAME:
      return { state: { ...state, game: null }, item: offlineListGame(game) };
    case ROM_CRC: {
      const rom = { extension: state.extension, crc: state.text.trim(), line: event.line };
      return next({ ...state, game: { ...game, roms: [...game.roms, rom] } });
    }
    default:
      return next({ ...state, game: gameField(state, game, event) });
  }
};

const closeOutside = (state: OfflineListState, event: XmlClose): OfflineListStep => {
  const inside = within(state.path);
  if (inside.length === 0) {
    const header = offlineListHeader(state.configuration);
    return { state, item: { kind: LogiqxItemKind.Header, header } };
  }
  if (inside.length !== CONFIGURATION_FIELD_DEPTH || inside[0] !== CONFIGURATION) {
    return next(state);
  }
  const configuration = { ...state.configuration, [event.name]: state.text.trim() };
  return next({ ...state, configuration });
};

const closeStep = (state: OfflineListState, event: XmlClose): OfflineListStep => {
  const step =
    state.game === null ? closeOutside(state, event) : closeInGame(state, state.game, event);
  return { ...step, state: { ...step.state, path: state.path.slice(0, -1), text: '' } };
};

export const offlineListStep = (state: OfflineListState, event: XmlEvent): OfflineListStep => {
  switch (event.kind) {
    case XmlEventKind.Open:
      return openStep(state, event);
    case XmlEventKind.Close:
      return closeStep(state, event);
    case XmlEventKind.Text:
      return next({ ...state, text: state.text + event.text });
    case XmlEventKind.Failure:
      return {
        state,
        item: {
          kind: LogiqxItemKind.Failure,
          error: { code: event.code, line: event.line, detail: event.detail }
        }
      };
  }
};
