import { once } from 'node:events';
import { createWriteStream } from 'node:fs';
import type { WriteStream } from 'node:fs';

import { faker } from '@faker-js/faker';

const ROMS_PER_MACHINE = 6;
const MACHINES_PER_WRITE = 1000;
const MAX_ROM_SIZE = 1_048_576;
const DIP_SWITCHES = 4;
const DIP_VALUES = 4;
const PARENT_EVERY = 5;

export interface MameDat {
  readonly bytes: number;
  readonly machines: number;
  readonly roms: number;
  readonly lastMachine: string;
}

const machineName = (index: number): string => `m${index.toString(36)}`;

const hex = (length: number): string =>
  faker.string.hexadecimal({ length, prefix: '', casing: 'lower' });

const rom = (machine: string, index: number): string =>
  `\t\t<rom name="${machine}.${String(index)}" size="${String(faker.number.int({ min: 1, max: MAX_ROM_SIZE }))}" crc="${hex(8)}" sha1="${hex(40)}" region="maincpu" offset="0"/>`;

const dipSwitch = (index: number): string => {
  const values = Array.from(
    { length: DIP_VALUES },
    (_unused, value) => `\t\t\t<dipvalue name="Setting ${String(value)}" value="${String(value)}"/>`
  );
  return [
    `\t\t<dipswitch name="Switch ${String(index)}" tag="DSW" mask="3">`,
    ...values,
    '\t\t</dipswitch>'
  ].join('\n');
};

const machine = (index: number): string => {
  const name = machineName(index);
  const parent = machineName(index - (index % PARENT_EVERY));
  const roms = Array.from({ length: ROMS_PER_MACHINE }, (_unused, romIndex) => rom(name, romIndex));
  const dips = Array.from({ length: DIP_SWITCHES }, (_unused, dip) => dipSwitch(dip));
  return [
    `\t<machine name="${name}" sourcefile="${faker.word.noun()}.cpp" cloneof="${parent}" romof="${parent}">`,
    `\t\t<description>${faker.commerce.productName()} &amp; ${faker.word.noun()}</description>`,
    `\t\t<year>${String(faker.number.int({ min: 1975, max: 2005 }))}</year>`,
    `\t\t<manufacturer>${faker.company.name().replaceAll('&', '&amp;')}</manufacturer>`,
    ...roms,
    '\t\t<chip type="cpu" tag="maincpu" name="Z80" clock="3072000"/>',
    '\t\t<display tag="screen" type="raster" rotate="0" width="288" height="224" refresh="60.606061"/>',
    '\t\t<input players="2" coins="2">',
    '\t\t\t<control type="joy" player="1" buttons="2" ways="4"/>',
    '\t\t</input>',
    ...dips,
    '\t\t<driver status="good" emulation="good" savestate="supported"/>',
    '\t</machine>',
    ''
  ].join('\n');
};

const write = async (stream: WriteStream, text: string): Promise<void> => {
  if (!stream.write(text)) {
    await once(stream, 'drain');
  }
};

const writeMachines = async (stream: WriteStream, machines: number): Promise<void> => {
  const batches = Math.ceil(machines / MACHINES_PER_WRITE);
  for (let batch = 0; batch < batches; batch += 1) {
    const start = batch * MACHINES_PER_WRITE;
    const count = Math.min(MACHINES_PER_WRITE, machines - start);
    await write(
      stream,
      Array.from({ length: count }, (_unused, offset) => machine(start + offset)).join('')
    );
  }
};

export const writeMameDat = async (path: string, machines: number): Promise<MameDat> => {
  const stream = createWriteStream(path);
  await write(stream, '<?xml version="1.0"?>\n<mame build="0.270" debug="no" mameconfig="10">\n');
  await writeMachines(stream, machines);
  stream.end('</mame>\n');
  await once(stream, 'finish');
  return {
    bytes: stream.bytesWritten,
    machines,
    roms: machines * ROMS_PER_MACHINE,
    lastMachine: machineName(machines - 1)
  };
};
