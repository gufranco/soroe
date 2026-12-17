import { DIGEST_LENGTH } from '../digestLength';
import { RomStatus } from '../romStatus';
import type { DatGame } from '../types';
import { AttributeRule } from './attributeRule';
import { attributeValue } from './attributeValue';
import type { ElementSpec } from './types';

const STATUSES = Object.values(RomStatus);

export const ROM_SPEC: ElementSpec<DatGame> = {
  rules: {
    size: AttributeRule.Size,
    crc: AttributeRule.Crc32,
    md5: AttributeRule.Md5,
    sha1: AttributeRule.Sha1,
    sha256: AttributeRule.Sha256,
    status: STATUSES
  },
  read: (attributes, game) => ({
    ...game,
    roms: [
      ...game.roms,
      {
        name: attributeValue.text(attributes, 'name'),
        size: attributeValue.size(attributes, 'size'),
        crc: attributeValue.digest(attributes, 'crc', DIGEST_LENGTH.crc),
        md5: attributeValue.digest(attributes, 'md5', DIGEST_LENGTH.md5),
        sha1: attributeValue.digest(attributes, 'sha1', DIGEST_LENGTH.sha1),
        sha256: attributeValue.digest(attributes, 'sha256', DIGEST_LENGTH.sha256),
        merge: attributeValue.text(attributes, 'merge'),
        status: attributeValue.choice(attributes, 'status', STATUSES, RomStatus.Good),
        date: attributeValue.text(attributes, 'date')
      }
    ]
  })
};
