import { z } from 'zod';

import { readDatFile } from '../dat/readDatFile';
import type { WorkerReply } from './types';

const requestSchema = (): z.ZodType<{ readonly id: number; readonly file: Blob }> =>
  z.object({
    id: z.int().nonnegative(),
    file: z.instanceof(Blob)
  });

export const datReply = async (data: unknown): Promise<WorkerReply> => {
  const request = requestSchema().parse(data);
  const value = await readDatFile(request.file);
  return { message: { id: request.id, ok: true, value }, transfer: [] };
};
