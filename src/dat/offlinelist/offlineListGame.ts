import { AttributeRule } from '../logiqx/attributeRule';
import { attributeValue } from '../logiqx/attributeValue';
import { checkAttributes } from '../logiqx/checkAttributes';
import { gameEntry } from '../logiqx/gameEntry';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import { ROM_SPEC } from '../logiqx/romSpec';
import type { LogiqxItem } from '../logiqx/types';
import type { DatError, DatGame } from '../types';
import type { XmlAttributes } from '../xml/types';
import type { OpenGame, RomCrc } from './types';

const GAME_RULES = { title: AttributeRule.Required, romSize: AttributeRule.Size };
const CRC_RULES = { crc: AttributeRule.Crc32 };
const DOT = '.';

const romProblem = (roms: readonly RomCrc[]): DatError | null =>
  roms
    .map((rom) =>
      checkAttributes({
        element: 'romCRC',
        attributes: { crc: rom.crc },
        rules: CRC_RULES,
        line: rom.line
      })
    )
    .find((error) => error !== null) ?? null;

const suffix = (extension: string): string =>
  extension === '' || extension.startsWith(DOT) ? extension : `${DOT}${extension}`;

const romAttributes = (game: OpenGame, rom: RomCrc): XmlAttributes => {
  const name = `${attributeValue.text(game.fields, 'title')}${suffix(rom.extension)}`;
  const size = game.fields['romSize'];
  return size === undefined ? { name, crc: rom.crc } : { name, crc: rom.crc, size };
};

const datGame = (game: OpenGame): DatGame => {
  const title = attributeValue.text(game.fields, 'title');
  const comment = attributeValue.text(game.fields, 'comment');
  const base: DatGame = {
    ...gameEntry.read({ name: title }),
    description: title,
    manufacturer: attributeValue.text(game.fields, 'publisher'),
    comments: comment === '' ? [] : [comment]
  };
  return game.roms.reduce((built, rom) => ROM_SPEC.read(romAttributes(game, rom), built), base);
};

export const offlineListGame = (game: OpenGame): LogiqxItem => {
  const error =
    checkAttributes({
      element: 'game',
      attributes: game.fields,
      rules: GAME_RULES,
      line: game.line
    }) ?? romProblem(game.roms);
  return error === null
    ? { kind: LogiqxItemKind.Game, game: datGame(game) }
    : { kind: LogiqxItemKind.Failure, error };
};
