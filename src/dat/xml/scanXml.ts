import { countLines } from './countLines';
import { readMarkup } from './readMarkup';
import { readText } from './readText';
import type { ScannedToken, XmlEvent } from './types';
import { XmlEventKind } from './xmlEventKind';

interface ScanInput {
  readonly buffer: string;
  readonly line: number;
  readonly final: boolean;
}

export function* scanXml(input: ScanInput): Generator<ScannedToken, void, undefined> {
  let position = 0;
  let line = input.line;
  while (position < input.buffer.length) {
    const read = input.buffer.startsWith('<', position)
      ? readMarkup(input.buffer, position)
      : readText(input.buffer, position, input.final);
    if (read === null) {
      return;
    }
    const events: readonly XmlEvent[] = read.drafts.map((draft) => ({ ...draft, line }));
    const endLine = line + countLines(input.buffer, position, read.end);
    yield { events, end: read.end, endLine };
    if (events.some((event) => event.kind === XmlEventKind.Failure)) {
      return;
    }
    position = read.end;
    line = endLine;
  }
}
