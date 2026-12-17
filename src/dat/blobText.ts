import { toError } from '../logging/toError';
import { NotUtf8Error } from './notUtf8Error';
import { TextEncoding } from './textEncoding';

export type SlicedFile = Pick<Blob, 'size' | 'slice'>;

const decodeSlice = (decoder: TextDecoder, bytes: ArrayBuffer, stream: boolean): string => {
  try {
    return decoder.decode(bytes, { stream });
  } catch (error: unknown) {
    throw new NotUtf8Error(toError(error).message);
  }
};

export async function* blobText(
  file: SlicedFile,
  sliceBytes: number,
  encoding: TextEncoding
): AsyncGenerator<string, void, undefined> {
  const decoder = new TextDecoder(encoding, { fatal: encoding === TextEncoding.Utf8 });
  const count = Math.ceil(file.size / sliceBytes);
  for (let index = 0; index < count; index += 1) {
    const start = index * sliceBytes;
    const bytes = await file.slice(start, start + sliceBytes).arrayBuffer();
    yield decodeSlice(decoder, bytes, index < count - 1);
  }
}
