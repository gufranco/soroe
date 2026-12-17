const HEX = /^[0-9a-f]+$/;
const LEADING_ZEROS = /^0+/;

export const normalizeDigest = (value: string, length: number): string | null => {
  const lower = value.toLowerCase();
  if (lower === '') {
    return '';
  }
  const digits = lower.replace(LEADING_ZEROS, '');
  return HEX.test(lower) && digits.length <= length ? digits.padStart(length, '0') : null;
};
