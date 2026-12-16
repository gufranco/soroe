export const withHashParam = (hash: string, key: string, value: string | null): string => {
  const kept = [...new URLSearchParams(hash.replace(/^#/, ''))].filter(([name]) => name !== key);
  const text = new URLSearchParams(value === null ? kept : [...kept, [key, value]]).toString();
  return text === '' ? '' : `#${text}`;
};
