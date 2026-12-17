import { DatErrorCode } from '../datErrorCode';
import { LogiqxItemKind } from '../logiqx/logiqxItemKind';
import type { TextLine } from '../textLines';
import type { DatError } from '../types';
import type { DosCenterState, DosCenterStep } from './types';

const failed = (state: DosCenterState, error: DatError): DosCenterStep => ({
  state,
  item: { kind: LogiqxItemKind.Failure, error }
});

export const stepResult = {
  next: (state: DosCenterState): DosCenterStep => ({ state, item: null }),
  failed,
  malformed: (state: DosCenterState, line: TextLine): DosCenterStep =>
    failed(state, {
      code: DatErrorCode.MalformedDosCenterLine,
      line: line.line,
      detail: line.text
    })
} as const;
