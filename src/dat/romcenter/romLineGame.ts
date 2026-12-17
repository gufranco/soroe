import { DatErrorCode } from '../datErrorCode';
import { AttributeRule } from '../logiqx/attributeRule';
import { checkAttributes } from '../logiqx/checkAttributes';
import { gameEntry } from '../logiqx/gameEntry';
import { ROM_SPEC } from '../logiqx/romSpec';
import type { DatError, DatGame } from '../types';
import type { XmlAttributes } from '../xml/types';
import { ROM_CENTER_SEPARATOR } from './romCenterSeparator';
import type { RomLine } from './types';

export type RomLineResult =
  { readonly ok: true; readonly game: DatGame } | { readonly ok: false; readonly error: DatError };

const FIELD = { parent: 1, name: 3, description: 4, rom: 5, crc: 6, size: 7, romOf: 8, merge: 9 };
const FIELD_COUNT = 10;
const LEGACY_MERGED = 'N';
const ROM_RULES = { ...ROM_SPEC.rules, name: AttributeRule.Required };

const field = (input: RomLine, index: number): string => input.fields[index] ?? '';

const present = (attributes: XmlAttributes): XmlAttributes =>
  Object.fromEntries(Object.entries(attributes).filter(([, value]) => value !== ''));

const gameAttributes = (input: RomLine): XmlAttributes => {
  const parent = field(input, FIELD.parent);
  const name = field(input, FIELD.name);
  const cloneOf = parent === name ? '' : parent;
  return present({
    name,
    cloneof: cloneOf,
    romof: input.legacy ? cloneOf : field(input, FIELD.romOf),
    isbios: input.resource ? 'yes' : ''
  });
};

const romAttributes = (input: RomLine): XmlAttributes => {
  const name = field(input, FIELD.rom);
  const legacyMerge = field(input, FIELD.merge) === LEGACY_MERGED ? name : '';
  return present({
    name,
    crc: field(input, FIELD.crc),
    size: field(input, FIELD.size),
    merge: input.legacy ? legacyMerge : field(input, FIELD.merge)
  });
};

const malformed = (input: RomLine): DatError | null =>
  input.fields.length < FIELD_COUNT || field(input, 0) !== ''
    ? {
        code: DatErrorCode.MalformedRomLine,
        line: input.line,
        detail: input.fields.join(ROM_CENTER_SEPARATOR)
      }
    : null;

const startGame = (input: RomLine, attributes: XmlAttributes, open: DatGame | null): DatGame =>
  open !== null && open.name === attributes['name']
    ? open
    : { ...gameEntry.read(attributes), description: field(input, FIELD.description) };

export const romLineGame = (input: RomLine, open: DatGame | null): RomLineResult => {
  const game = gameAttributes(input);
  const rom = romAttributes(input);
  const error =
    malformed(input) ??
    checkAttributes({
      element: 'game',
      attributes: game,
      rules: gameEntry.rules,
      line: input.line
    }) ??
    checkAttributes({ element: 'rom', attributes: rom, rules: ROM_RULES, line: input.line });
  return error === null
    ? { ok: true, game: ROM_SPEC.read(rom, startGame(input, game, open)) }
    : { ok: false, error };
};
