import { z } from 'zod';

import { TextEncoding } from './textEncoding';

const DECLARATION = /^\s*<\?xml\s[^>]*?\bencoding\s*=\s*["']([A-Za-z][\w.:-]*)["']/;
const textEncoding = z.enum(TextEncoding);
const WIDE = new Set<TextEncoding>([TextEncoding.Utf16Le, TextEncoding.Utf16Be]);

const canonical = (label: string): string | null => {
  try {
    return new TextDecoder(label).encoding;
  } catch {
    return null;
  }
};

export const declaredEncoding = (head: Uint8Array): TextEncoding | null => {
  const label = DECLARATION.exec(new TextDecoder(TextEncoding.Windows1252).decode(head))?.[1];
  const parsed = textEncoding.safeParse(label === undefined ? null : canonical(label));
  return parsed.success && !WIDE.has(parsed.data) ? parsed.data : null;
};
