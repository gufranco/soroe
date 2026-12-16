import type { DatRow } from './types';

export const filterRows = (rows: readonly DatRow[], query: string): readonly DatRow[] => {
  const needle = query.trim().toLowerCase();
  return needle === '' ? rows : rows.filter((row) => row.key.includes(needle));
};
