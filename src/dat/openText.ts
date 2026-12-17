export interface OpenedText {
  readonly head: string;
  readonly chunks: AsyncIterable<string>;
}

async function* replay(
  head: string,
  iterator: AsyncIterator<string, unknown>
): AsyncGenerator<string, void, undefined> {
  yield head;
  for (let step = await iterator.next(); step.done !== true; step = await iterator.next()) {
    yield step.value;
  }
}

export const openText = async (chunks: AsyncIterable<string>): Promise<OpenedText> => {
  const iterator = chunks[Symbol.asyncIterator]();
  let head = '';
  for (let step = await iterator.next(); step.done !== true; step = await iterator.next()) {
    head += step.value;
    if (head.trim() !== '') {
      break;
    }
  }
  return { head, chunks: replay(head, iterator) };
};
