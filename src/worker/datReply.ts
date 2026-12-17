import { z } from 'zod';

import { readDatFile } from '../dat/readDatFile';
import { TextEncoding } from '../dat/textEncoding';
import type { WorkerReply } from './types';

interface DatRequest {
  readonly id: number;
  readonly file: Blob;
  readonly encoding: TextEncoding | null;
}

const requestSchema = (): z.ZodType<DatRequest> =>
  z.object({
    id: z.int().nonnegative(),
    file: z.instanceof(Blob),
    encoding: z.enum(TextEncoding).nullable()
  });

export const datReply = async (data: unknown): Promise<WorkerReply> => {
  const request = requestSchema().parse(data);
  const value = await readDatFile(request.file, request.encoding);
  return { message: { id: request.id, ok: true, value }, transfer: [] };
};
