import { ForceMerging } from '../forceMerging';
import { ForceNodump } from '../forceNodump';
import { ForcePacking } from '../forcePacking';
import { SampleMode } from '../sampleMode';
import { SetMode } from '../setMode';
import type { DatHeader } from '../types';
import { AttributeRule } from './attributeRule';
import { attributeValue } from './attributeValue';
import type { ElementSpec } from './types';

const MERGING = Object.values(ForceMerging);
const NODUMP = Object.values(ForceNodump);
const PACKING = Object.values(ForcePacking);
const SET_MODES = Object.values(SetMode);
const SAMPLE_MODES = Object.values(SampleMode);

const clrmamepro: ElementSpec<DatHeader> = {
  rules: { forcemerging: MERGING, forcenodump: NODUMP, forcepacking: PACKING },
  read: (attributes, header) => ({
    ...header,
    clrmamepro: {
      header: attributeValue.text(attributes, 'header'),
      forceMerging: attributeValue.choice(attributes, 'forcemerging', MERGING, ForceMerging.Split),
      forceNodump: attributeValue.choice(attributes, 'forcenodump', NODUMP, ForceNodump.Obsolete),
      forcePacking: attributeValue.choice(attributes, 'forcepacking', PACKING, ForcePacking.Zip)
    }
  })
};

const romcenter: ElementSpec<DatHeader> = {
  rules: {
    rommode: SET_MODES,
    biosmode: SET_MODES,
    samplemode: SAMPLE_MODES,
    lockrommode: AttributeRule.YesNo,
    lockbiosmode: AttributeRule.YesNo,
    locksamplemode: AttributeRule.YesNo
  },
  read: (attributes, header) => ({
    ...header,
    romcenter: {
      plugin: attributeValue.text(attributes, 'plugin'),
      romMode: attributeValue.choice(attributes, 'rommode', SET_MODES, SetMode.Split),
      biosMode: attributeValue.choice(attributes, 'biosmode', SET_MODES, SetMode.Split),
      sampleMode: attributeValue.choice(attributes, 'samplemode', SAMPLE_MODES, SampleMode.Merged),
      lockRomMode: attributeValue.flag(attributes, 'lockrommode'),
      lockBiosMode: attributeValue.flag(attributes, 'lockbiosmode'),
      lockSampleMode: attributeValue.flag(attributes, 'locksamplemode')
    }
  })
};

export const HEADER_CHILDREN: ReadonlyMap<string, ElementSpec<DatHeader>> = new Map([
  ['clrmamepro', clrmamepro],
  ['romcenter', romcenter]
]);
