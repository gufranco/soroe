import { CmproTokenKind } from './cmproTokenKind';
import { scanCmpro } from './scanCmpro';
import type { CmproToken } from './types';

interface ChunkScan {
  readonly tokens: readonly CmproToken[];
  readonly failed: boolean;
  readonly rest: string;
  readonly line: number;
}

const scanChunk = (buffer: string, line: number, final: boolean): ChunkScan => {
  const scanned = Array.from(scanCmpro({ buffer, line, final }));
  const last = scanned.at(-1);
  const tokens = scanned.map((item) => item.token);
  return {
    tokens,
    failed: tokens.some((token) => token.kind === CmproTokenKind.Failure),
    rest: buffer.slice(last?.end ?? 0),
    line: last?.line ?? line
  };
};

export async function* readCmproTokens(
  chunks: AsyncIterable<string>
): AsyncGenerator<readonly CmproToken[], void, undefined> {
  let pending = '';
  let line = 1;
  for await (const chunk of chunks) {
    const scan = scanChunk(pending + chunk, line, false);
    yield scan.tokens;
    if (scan.failed) {
      return;
    }
    pending = scan.rest;
    line = scan.line;
  }
  yield scanChunk(pending, line, true).tokens;
}
