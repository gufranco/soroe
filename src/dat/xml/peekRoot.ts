import type { XmlEvent } from './types';
import { XmlEventKind } from './xmlEventKind';

type Batch = readonly XmlEvent[];

export interface PeekedRoot {
  readonly root: string | null;
  readonly batches: AsyncIterable<Batch>;
}

async function* replay(
  seen: readonly Batch[],
  iterator: AsyncIterator<Batch, unknown>
): AsyncGenerator<Batch, void, undefined> {
  yield* seen;
  for (let step = await iterator.next(); step.done !== true; step = await iterator.next()) {
    yield step.value;
  }
}

const decisive = (event: XmlEvent): boolean =>
  event.kind === XmlEventKind.Open || event.kind === XmlEventKind.Failure;

export const peekRoot = async (batches: AsyncIterable<Batch>): Promise<PeekedRoot> => {
  const iterator = batches[Symbol.asyncIterator]();
  let seen: readonly Batch[] = [];
  for (let step = await iterator.next(); step.done !== true; step = await iterator.next()) {
    seen = [...seen, step.value];
    const first = step.value.find(decisive);
    if (first !== undefined) {
      const root = first.kind === XmlEventKind.Open ? first.name : null;
      return { root, batches: replay(seen, iterator) };
    }
  }
  return { root: null, batches: replay(seen, iterator) };
};
