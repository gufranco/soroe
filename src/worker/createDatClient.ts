import { z } from 'zod';

import type { TextEncoding } from '../dat/textEncoding';
import type { DatRead } from '../dat/types';
import { createRpcClient } from './createRpcClient';
import type { RpcAnswer, WorkerLike } from './createRpcClient';

const TIMEOUT_MS = 600_000;

export type ReadDat = (file: Blob, encoding: TextEncoding | null) => Promise<DatRead>;

const answerSchema = (): z.ZodType<RpcAnswer<DatRead>> => {
  const read = z.object({ ok: z.boolean() });
  return z.union([
    z.object({
      id: z.number(),
      ok: z.literal(true),
      value: z.custom<DatRead>((value) => read.safeParse(value).success)
    }),
    z.object({ id: z.number(), ok: z.literal(false), message: z.string() })
  ]);
};

export const createDatClient = (worker: WorkerLike): ReadDat => {
  const schema = answerSchema();
  const client = createRpcClient({
    worker,
    timeoutMs: TIMEOUT_MS,
    label: 'DAT reader',
    read: (data) => {
      const parsed = schema.safeParse(data);
      return parsed.success ? parsed.data : null;
    }
  });
  return (file, encoding) => client.call({ file, encoding });
};
