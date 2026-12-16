import { toError } from '../logging/toError';
import { blobText } from './blobText';
import type { SlicedFile } from './blobText';
import { DatErrorCode } from './datErrorCode';
import { readDatText } from './readDatText';
import type { DatResult } from './types';

const SLICE_BYTES = 1_048_576;

export const readDatFile = async (file: SlicedFile): Promise<DatResult> => {
  try {
    return await readDatText(blobText(file, SLICE_BYTES));
  } catch (error: unknown) {
    return {
      ok: false,
      error: { code: DatErrorCode.ReadFailed, line: 0, detail: toError(error).message }
    };
  }
};
