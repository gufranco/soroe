import { EMPTY_HEADER } from './logiqx/emptyHeader';
import { LogiqxItemKind } from './logiqx/logiqxItemKind';
import type { LogiqxItem } from './logiqx/types';
import { TextEncoding } from './textEncoding';
import type { DatFile, DatResult } from './types';

type FailureItem = Extract<LogiqxItem, { readonly kind: LogiqxItemKind.Failure }>;

const EMPTY_DAT: DatFile = {
  encoding: TextEncoding.Utf8,
  build: '',
  debug: false,
  header: EMPTY_HEADER,
  games: []
};

const isFailure = (item: LogiqxItem): item is FailureItem => item.kind === LogiqxItemKind.Failure;

const applyItem = (dat: DatFile, item: LogiqxItem): DatFile => {
  switch (item.kind) {
    case LogiqxItemKind.Root:
      return { ...dat, build: item.build, debug: item.debug };
    case LogiqxItemKind.Header:
      return { ...dat, header: item.header };
    default:
      return dat;
  }
};

export const collectDat = async (items: AsyncIterable<LogiqxItem>): Promise<DatResult> => {
  const all = await Array.fromAsync(items);
  const failure = all.find(isFailure);
  if (failure !== undefined) {
    return { ok: false, error: failure.error };
  }
  const games = all.flatMap((item) => (item.kind === LogiqxItemKind.Game ? [item.game] : []));
  return { ok: true, dat: { ...all.reduce(applyItem, EMPTY_DAT), games } };
};
