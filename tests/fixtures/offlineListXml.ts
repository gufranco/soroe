import type { FixtureDat } from './logiqxXml';

const escape = (text: string): string =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export const offlineListXml = (dat: FixtureDat): string =>
  [
    '<?xml version="1.0"?>',
    '<dat xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="datas.xsd">',
    '\t<configuration>',
    `\t\t<datName>${escape(dat.name)}</datName>`,
    `\t\t<datVersion>${escape(dat.version)}</datVersion>`,
    '\t\t<system>Nintendo Game Boy Advance</system>',
    '\t\t<romTitle>%u - %n</romTitle>',
    '\t</configuration>',
    '\t<games>',
    ...dat.games.flatMap((game, index) => [
      '\t\t<game>',
      `\t\t\t<releaseNumber>${String(index + 1)}</releaseNumber>`,
      `\t\t\t<title>${escape(game.name)}</title>`,
      `\t\t\t<romSize>${String(game.roms[0]?.size ?? 0)}</romSize>`,
      '\t\t\t<publisher>soroe fixture</publisher>',
      '\t\t\t<files>',
      ...game.roms.map(
        (rom, romIndex) =>
          `\t\t\t\t<romCRC extension=".${romIndex === 0 ? 'gba' : 'sav'}">${rom.crc.toUpperCase()}</romCRC>`
      ),
      '\t\t\t</files>',
      '\t\t</game>'
    ]),
    '\t</games>',
    '\t<gui><images width="487" height="162"><image x="0" y="0" width="240" height="160"/></images></gui>',
    '</dat>',
    ''
  ].join('\n');
