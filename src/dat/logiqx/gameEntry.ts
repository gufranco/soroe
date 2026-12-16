import type { DatGame } from '../types';
import { AttributeRule } from './attributeRule';
import { attributeValue } from './attributeValue';
import type { EntrySpec } from './types';

export const gameEntry: EntrySpec<DatGame> = {
  rules: { name: AttributeRule.Required, isbios: AttributeRule.YesNo },
  read: (attributes) => ({
    name: attributeValue.text(attributes, 'name'),
    sourceFile: attributeValue.text(attributes, 'sourcefile'),
    isBios: attributeValue.flag(attributes, 'isbios'),
    cloneOf: attributeValue.text(attributes, 'cloneof'),
    romOf: attributeValue.text(attributes, 'romof'),
    sampleOf: attributeValue.text(attributes, 'sampleof'),
    board: attributeValue.text(attributes, 'board'),
    rebuildTo: attributeValue.text(attributes, 'rebuildto'),
    comments: [],
    description: '',
    year: '',
    manufacturer: '',
    releases: [],
    biosSets: [],
    roms: [],
    disks: [],
    samples: [],
    archives: []
  })
};
