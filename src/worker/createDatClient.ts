import { z } from 'zod';

import type { DatResult } from '../dat/types';
import { createRpcClient } from './createRpcClient';
import type { RpcAnswer, WorkerLike } from './createRpcClient';

const TIMEOUT_MS = 600_000;

const answerSchema = (): z.ZodType<RpcAnswer<DatResult>> => {
  const result = z.object({ ok: z.boolean() });
  return z.union([
    z.object({
      id: z.number(),
      ok: z.literal(true),
      value: z.custom<DatResult>((value) => result.safeParse(value).success)
    }),
    z.object({ id: z.number(), ok: z.literal(false), message: z.string() })
  ]);
};

export const createDatClient = (worker: WorkerLike): ((file: Blob) => Promise<DatResult>) => {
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
  return (file) => client.call({ file });
};
