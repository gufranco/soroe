import { DatErrorCode } from '../datErrorCode';
import { scanXml } from './scanXml';
import type { XmlEvent } from './types';
import { XmlEventKind } from './xmlEventKind';

interface ChunkScan {
  readonly events: readonly XmlEvent[];
  readonly failed: boolean;
  readonly rest: string;
  readonly line: number;
}

const SNIPPET_LENGTH = 16;

const scanChunk = (buffer: string, line: number, final: boolean): ChunkScan => {
  const tokens = Array.from(scanXml({ buffer, line, final }));
  const last = tokens.at(-1);
  const events = tokens.flatMap((token) => token.events);
  return {
    events,
    failed: events.some((event) => event.kind === XmlEventKind.Failure),
    rest: buffer.slice(last?.end ?? 0),
    line: last?.endLine ?? line
  };
};

const unfinished = (scan: ChunkScan): readonly XmlEvent[] =>
  scan.failed || scan.rest === ''
    ? []
    : [
        {
          kind: XmlEventKind.Failure,
          code: DatErrorCode.UnfinishedMarkup,
          detail: scan.rest.slice(0, SNIPPET_LENGTH),
          line: scan.line
        }
      ];

export async function* readXmlEvents(
  chunks: AsyncIterable<string>
): AsyncGenerator<readonly XmlEvent[], void, undefined> {
  let pending = '';
  let line = 1;
  for await (const chunk of chunks) {
    const scan = scanChunk(pending + chunk, line, false);
    yield scan.events;
    if (scan.failed) {
      return;
    }
    pending = scan.rest;
    line = scan.line;
  }
  const last = scanChunk(pending, line, true);
  yield [...last.events, ...unfinished(last)];
}
