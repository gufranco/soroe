import { DatErrorCode } from '../datErrorCode';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import type { TextLine } from '../textLines';
import type { DatError } from '../types';
import { ROM_CENTER_SEPARATOR } from './romCenterSeparator';
import { RomCenterSection } from './romCenterSection';
import { romLineGame } from './romLineGame';
import { sectionHeader } from './sectionHeader';
import type { RomCenterState, RomCenterStep } from './types';

const COMMENT = ';';
const EQUALS = '=';
const LEGACY_VERSION = '1.';
const FLAG_KEYS: ReadonlySet<string> = new Set(['split', 'merge']);
const FLAG_VALUES: ReadonlySet<string> = new Set(['0', '1', 'yes', 'no']);

const failed = (state: RomCenterState, error: DatError): RomCenterStep => ({
  state,
  item: { kind: LogiqxItemKind.Failure, error }
});

const badFlag = (section: RomCenterSection, key: string, value: string): boolean =>
  section === RomCenterSection.Dat && FLAG_KEYS.has(key) && !FLAG_VALUES.has(value.toLowerCase());

const setting = (
  state: RomCenterState,
  section: RomCenterSection,
  line: TextLine
): RomCenterStep => {
  const equals = line.text.indexOf(EQUALS);
  if (equals === -1) {
    return failed(state, {
      code: DatErrorCode.MalformedSetting,
      line: line.line,
      detail: line.text
    });
  }
  const key = line.text.slice(0, equals).trim().toLowerCase();
  const value = line.text.slice(equals + 1).trim();
  if (badFlag(section, key, value)) {
    const detail = `DAT ${key}="${value}"`;
    return failed(state, { code: DatErrorCode.InvalidValue, line: line.line, detail });
  }
  const current = state.values[section] ?? {};
  const values = { ...state.values, [section]: { ...current, [key]: value } };
  return { state: { ...state, values }, item: null };
};

const romLine = (
  state: RomCenterState,
  section: RomCenterSection,
  line: TextLine
): RomCenterStep => {
  const version = state.values[RomCenterSection.Dat]?.['version'] ?? '';
  const input = {
    fields: line.text.split(ROM_CENTER_SEPARATOR),
    line: line.line,
    legacy: version.startsWith(LEGACY_VERSION),
    resource: section === RomCenterSection.Resources
  };
  const result = romLineGame(input, state.game);
  if (!result.ok) {
    return failed(state, result.error);
  }
  const finished = state.game !== null && state.game.name !== result.game.name ? state.game : null;
  return {
    state: { ...state, game: result.game },
    item: finished === null ? null : { kind: LogiqxItemKind.Game, game: finished }
  };
};

const inSection = (state: RomCenterState, line: TextLine): RomCenterStep => {
  switch (state.section) {
    case null:
      return failed(state, {
        code: DatErrorCode.OutsideSection,
        line: line.line,
        detail: line.text
      });
    case RomCenterSection.Other:
      return { state, item: null };
    case RomCenterSection.Games:
    case RomCenterSection.Resources:
      return romLine(state, state.section, line);
    default:
      return setting(state, state.section, line);
  }
};

export const romCenterStep = (state: RomCenterState, line: TextLine): RomCenterStep => {
  const text = line.text.trim();
  if (text === '' || text.startsWith(COMMENT)) {
    return { state, item: null };
  }
  const section = sectionHeader(text);
  return section === null
    ? inSection(state, { text, line: line.line })
    : { state: { ...state, section }, item: null };
};
