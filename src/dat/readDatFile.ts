import { toError } from '../logging/toError';
import { blobText } from './blobText';
import type { SlicedFile } from './blobText';
import { DatErrorCode } from './datErrorCode';
import { EncodingSource } from './encodingSource';
import { NotUtf8Error } from './notUtf8Error';
import { readDatText } from './readDatText';
import { sniffEncoding } from './sniffEncoding';
import { TextEncoding } from './textEncoding';
import type { DatRead, Decoding } from './types';

const SLICE_BYTES = 1_048_576;
const HEAD_BYTES = 1024;
const GUESSED: Decoding = { encoding: TextEncoding.Windows1252, source: EncodingSource.Guessed };

const failed = (decoding: Decoding | null, error: unknown): DatRead => ({
  ok: false,
  error: { code: DatErrorCode.ReadFailed, line: 0, detail: toError(error).message },
  decoding
});

const isStrict = (decoding: Decoding): boolean =>
  decoding.encoding === TextEncoding.Utf8 && decoding.source !== EncodingSource.Chosen;

const readAs = async (file: SlicedFile, decoding: Decoding): Promise<DatRead> => {
  try {
    const options = { encoding: decoding.encoding, fatal: isStrict(decoding) };
    return { ...(await readDatText(blobText(file, SLICE_BYTES, options))), decoding };
  } catch (error: unknown) {
    return error instanceof NotUtf8Error ? readAs(file, GUESSED) : failed(decoding, error);
  }
};

const readSniffed = async (file: SlicedFile): Promise<DatRead> => {
  try {
    const head = new Uint8Array(await file.slice(0, HEAD_BYTES).arrayBuffer());
    const { offset, ...decoding } = sniffEncoding(head);
    return await readAs(file.slice(offset), decoding);
  } catch (error: unknown) {
    return failed(null, error);
  }
};

export const readDatFile = (file: SlicedFile, chosen: TextEncoding | null): Promise<DatRead> =>
  chosen === null
    ? readSniffed(file)
    : readAs(file, { encoding: chosen, source: EncodingSource.Chosen });
