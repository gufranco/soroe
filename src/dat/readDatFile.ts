import { toError } from '../logging/toError';
import { blobText } from './blobText';
import type { SlicedFile } from './blobText';
import { DatErrorCode } from './datErrorCode';
import { NotUtf8Error } from './notUtf8Error';
import { readDatText } from './readDatText';
import { sniffEncoding } from './sniffEncoding';
import { TextEncoding } from './textEncoding';
import type { DatResult } from './types';

const SLICE_BYTES = 1_048_576;
const HEAD_BYTES = 4;

const failed = (error: unknown): DatResult => ({
  ok: false,
  error: { code: DatErrorCode.ReadFailed, line: 0, detail: toError(error).message }
});

const readAs = async (file: SlicedFile, encoding: TextEncoding): Promise<DatResult> => {
  try {
    const result = await readDatText(blobText(file, SLICE_BYTES, encoding));
    return result.ok ? { ok: true, dat: { ...result.dat, encoding } } : result;
  } catch (error: unknown) {
    return error instanceof NotUtf8Error ? readAs(file, TextEncoding.Windows1252) : failed(error);
  }
};

export const readDatFile = async (file: SlicedFile): Promise<DatResult> => {
  try {
    const head = new Uint8Array(await file.slice(0, HEAD_BYTES).arrayBuffer());
    const sniffed = sniffEncoding(head);
    return await readAs(file.slice(sniffed.offset), sniffed.encoding);
  } catch (error: unknown) {
    return failed(error);
  }
};
