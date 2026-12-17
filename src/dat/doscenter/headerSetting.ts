export interface HeaderSetting {
  readonly key: string;
  readonly value: string;
}

const COLON = ':';
const SPACE = /\s/;

export const headerSetting = (text: string): HeaderSetting | null => {
  const colon = text.indexOf(COLON);
  const key = text.slice(0, Math.max(colon, 0));
  return key === '' || SPACE.test(key)
    ? null
    : { key: key.toLowerCase(), value: text.slice(colon + 1).trim() };
};
