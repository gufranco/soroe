export interface TextLine {
  readonly text: string;
  readonly line: number;
}

const LINE_END = '\n';
const CARRIAGE_RETURN = '\r';

const withoutReturn = (text: string): string =>
  text.endsWith(CARRIAGE_RETURN) ? text.slice(0, -1) : text;

const numbered = (texts: readonly string[], first: number): readonly TextLine[] =>
  texts.map((text, index) => ({ text: withoutReturn(text), line: first + index }));

export async function* textLines(
  chunks: AsyncIterable<string>
): AsyncGenerator<readonly TextLine[], void, undefined> {
  let pending = '';
  let line = 1;
  for await (const chunk of chunks) {
    const buffer = pending + chunk;
    const end = buffer.lastIndexOf(LINE_END);
    const complete = end === -1 ? [] : buffer.slice(0, end).split(LINE_END);
    yield numbered(complete, line);
    pending = buffer.slice(end + 1);
    line += complete.length;
  }
  if (pending !== '') {
    yield numbered([pending], line);
  }
}
