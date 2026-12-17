import { EMPTY_HEADER } from '../logiqx/emptyHeader';
import { SampleMode } from '../sampleMode';
import { SetMode } from '../setMode';
import type { DatHeader, RomCenterSettings } from '../types';
import { RomCenterSection } from './romCenterSection';
import type { RomCenterValues, SectionSettings } from './types';

const TRUE_FLAGS: ReadonlySet<string> = new Set(['1', 'yes']);
const SETTING_KEYS = ['plugin', 'split', 'merge'] as const;

const flag = (dat: SectionSettings, key: string): boolean | null => {
  const value = dat[key];
  return value === undefined ? null : TRUE_FLAGS.has(value.toLowerCase());
};

const romMode = (dat: SectionSettings): SetMode => {
  const split = flag(dat, 'split');
  const merge = flag(dat, 'merge');
  if (split === null && merge === null) {
    return SetMode.Split;
  }
  if (merge === true) {
    return split === true ? SetMode.Split : SetMode.Merged;
  }
  return SetMode.Unmerged;
};

const settings = (dat: SectionSettings): RomCenterSettings | null =>
  SETTING_KEYS.some((key) => key in dat)
    ? {
        plugin: dat['plugin'] ?? '',
        romMode: romMode(dat),
        biosMode: SetMode.Split,
        sampleMode: SampleMode.Merged,
        lockRomMode: false,
        lockBiosMode: false,
        lockSampleMode: false
      }
    : null;

export const romCenterHeader = (values: RomCenterValues): DatHeader => {
  const credits = values[RomCenterSection.Credits] ?? {};
  const emulator = values[RomCenterSection.Emulator] ?? {};
  return {
    ...EMPTY_HEADER,
    name: emulator['refname'] ?? '',
    description: emulator['version'] ?? '',
    category: credits['comment'] ?? '',
    version: credits['version'] ?? '',
    date: credits['date'] ?? '',
    author: credits['author'] ?? '',
    email: credits['email'] ?? '',
    homepage: credits['homepage'] ?? '',
    url: credits['url'] ?? '',
    romcenter: settings(values[RomCenterSection.Dat] ?? {})
  };
};
