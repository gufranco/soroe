import { DatErrorCode } from '../datErrorCode';
import type { XmlEvent, XmlFailure } from './types';
import { XmlEventKind } from './xmlEventKind';

interface Nesting {
  readonly open: readonly string[];
  readonly rooted: boolean;
  readonly line: number;
}

const SNIPPET_LENGTH = 16;

const snippet = (text: string): string =>
  text.trim().split('\n', 1).join('').trimEnd().slice(0, SNIPPET_LENGTH);

const failure = (code: DatErrorCode, detail: string, line: number): XmlFailure => ({
  kind: XmlEventKind.Failure,
  code,
  detail,
  line
});

const findProblem = (nesting: Nesting, event: XmlEvent): XmlFailure | null => {
  switch (event.kind) {
    case XmlEventKind.Open:
      return nesting.open.length === 0 && nesting.rooted
        ? failure(DatErrorCode.SecondRoot, event.name, event.line)
        : null;
    case XmlEventKind.Close:
      return nesting.open.at(-1) === event.name
        ? null
        : failure(DatErrorCode.MismatchedTag, event.name, event.line);
    case XmlEventKind.Text:
      return nesting.open.length === 0 && event.text.trim() !== ''
        ? failure(DatErrorCode.TextOutsideRoot, snippet(event.text), event.line)
        : null;
    case XmlEventKind.Failure:
      return null;
  }
};

const advance = (nesting: Nesting, event: XmlEvent): Nesting => {
  switch (event.kind) {
    case XmlEventKind.Open:
      return { open: [...nesting.open, event.name], rooted: true, line: event.line };
    case XmlEventKind.Close:
      return { ...nesting, open: nesting.open.slice(0, -1), line: event.line };
    case XmlEventKind.Text:
    case XmlEventKind.Failure:
      return { ...nesting, line: event.line };
  }
};

const endingProblem = (nesting: Nesting): XmlFailure | null => {
  if (nesting.open.length > 0) {
    return failure(DatErrorCode.UnclosedElement, nesting.open.slice(-1).join(''), nesting.line);
  }
  return nesting.rooted ? null : failure(DatErrorCode.NoRoot, '', nesting.line);
};

interface Checked {
  readonly nesting: Nesting;
  readonly events: readonly XmlEvent[];
  readonly stopped: boolean;
}

const checkBatch = (start: Nesting, batch: readonly XmlEvent[]): Checked => {
  let nesting = start;
  for (const [index, event] of batch.entries()) {
    const problem = findProblem(nesting, event);
    if (problem !== null) {
      return { nesting, events: [...batch.slice(0, index), problem], stopped: true };
    }
    if (event.kind === XmlEventKind.Failure) {
      return { nesting, events: batch.slice(0, index + 1), stopped: true };
    }
    nesting = advance(nesting, event);
  }
  return { nesting, events: batch, stopped: false };
};

export async function* checkWellFormed(
  batches: AsyncIterable<readonly XmlEvent[]>
): AsyncGenerator<readonly XmlEvent[], void, undefined> {
  let nesting: Nesting = { open: [], rooted: false, line: 1 };
  for await (const batch of batches) {
    const checked = checkBatch(nesting, batch);
    yield checked.events;
    if (checked.stopped) {
      return;
    }
    nesting = checked.nesting;
  }
  const ending = endingProblem(nesting);
  if (ending !== null) {
    yield [ending];
  }
}
