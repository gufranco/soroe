export const readHashParam = (hash: string, key: string): string | null =>
  new URLSearchParams(hash.replace(/^#/, '')).get(key);
