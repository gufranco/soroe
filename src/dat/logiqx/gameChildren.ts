import { DIGEST_LENGTH } from '../digestLength';
import { RomStatus } from '../romStatus';
import type { DatGame } from '../types';
import { AttributeRule } from './attributeRule';
import { attributeValue } from './attributeValue';
import { ROM_SPEC } from './romSpec';
import type { ElementSpec } from './types';

const STATUSES = Object.values(RomStatus);

const disk: ElementSpec<DatGame> = {
  rules: {
    name: AttributeRule.Required,
    md5: AttributeRule.Md5,
    sha1: AttributeRule.Sha1,
    status: STATUSES
  },
  read: (attributes, game) => ({
    ...game,
    disks: [
      ...game.disks,
      {
        name: attributeValue.text(attributes, 'name'),
        md5: attributeValue.digest(attributes, 'md5', DIGEST_LENGTH.md5),
        sha1: attributeValue.digest(attributes, 'sha1', DIGEST_LENGTH.sha1),
        merge: attributeValue.text(attributes, 'merge'),
        status: attributeValue.choice(attributes, 'status', STATUSES, RomStatus.Good)
      }
    ]
  })
};

const release: ElementSpec<DatGame> = {
  rules: {
    name: AttributeRule.Required,
    region: AttributeRule.Required,
    default: AttributeRule.YesNo
  },
  read: (attributes, game) => ({
    ...game,
    releases: [
      ...game.releases,
      {
        name: attributeValue.text(attributes, 'name'),
        region: attributeValue.text(attributes, 'region'),
        language: attributeValue.text(attributes, 'language'),
        date: attributeValue.text(attributes, 'date'),
        isDefault: attributeValue.flag(attributes, 'default')
      }
    ]
  })
};

const biosSet: ElementSpec<DatGame> = {
  rules: {
    name: AttributeRule.Required,
    description: AttributeRule.Required,
    default: AttributeRule.YesNo
  },
  read: (attributes, game) => ({
    ...game,
    biosSets: [
      ...game.biosSets,
      {
        name: attributeValue.text(attributes, 'name'),
        description: attributeValue.text(attributes, 'description'),
        isDefault: attributeValue.flag(attributes, 'default')
      }
    ]
  })
};

const sample: ElementSpec<DatGame> = {
  rules: { name: AttributeRule.Required },
  read: (attributes, game) => ({
    ...game,
    samples: [...game.samples, attributeValue.text(attributes, 'name')]
  })
};

const archive: ElementSpec<DatGame> = {
  rules: { name: AttributeRule.Required },
  read: (attributes, game) => ({
    ...game,
    archives: [...game.archives, attributeValue.text(attributes, 'name')]
  })
};

export const GAME_CHILDREN: ReadonlyMap<string, ElementSpec<DatGame>> = new Map([
  ['rom', ROM_SPEC],
  ['disk', disk],
  ['release', release],
  ['biosset', biosSet],
  ['sample', sample],
  ['archive', archive]
]);
