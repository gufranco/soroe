export type SlicedFile = Pick<Blob, 'size' | 'slice'>;

export async function* blobText(
  file: SlicedFile,
  sliceBytes: number
): AsyncGenerator<string, void, undefined> {
  const decoder = new TextDecoder();
  const count = Math.ceil(file.size / sliceBytes);
  for (let index = 0; index < count; index += 1) {
    const start = index * sliceBytes;
    const bytes = await file.slice(start, start + sliceBytes).arrayBuffer();
    yield decoder.decode(bytes, { stream: index < count - 1 });
  }
}
