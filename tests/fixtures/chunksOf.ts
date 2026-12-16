export const chunksOf = (chunks: readonly string[]): AsyncIterable<string> => ({
  [Symbol.asyncIterator]: () => {
    const items = chunks.values();
    return { next: () => Promise.resolve(items.next()) };
  }
});
