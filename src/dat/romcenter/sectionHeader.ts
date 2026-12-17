import { z } from 'zod';

import { RomCenterSection } from './romCenterSection';

const HEADER = /^\[(.*)\]$/;

export const sectionHeader = (text: string): RomCenterSection | null => {
  const name = HEADER.exec(text)?.[1];
  if (name === undefined) {
    return null;
  }
  const known = z.enum(RomCenterSection).safeParse(name.toLowerCase());
  return known.success ? known.data : RomCenterSection.Other;
};
