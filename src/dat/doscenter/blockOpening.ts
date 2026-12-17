import { z } from 'zod';

import { DosCenterBlock } from './dosCenterBlock';

const OPENING = /^(\S+?)\s*\($/;

export const blockOpening = (text: string): DosCenterBlock | null => {
  const name = OPENING.exec(text)?.[1];
  if (name === undefined) {
    return null;
  }
  const known = z.enum(DosCenterBlock).safeParse(name.toLowerCase());
  return known.success ? known.data : DosCenterBlock.Other;
};
