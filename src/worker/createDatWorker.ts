export const createDatWorker = (): Worker =>
  new Worker(new URL('./dat.worker.ts', import.meta.url), { type: 'module' });
