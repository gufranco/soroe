import { DatErrorCode } from '../datErrorCode';
import { decodeEntities } from './decodeEntities';
import type { TokenRead, XmlDraft } from './types';
import { XmlEventKind } from './xmlEventKind';

export const readText = (buffer: string, start: number, final: boolean): TokenRead | null => {
  const next = buffer.indexOf('<', start);
  if (next === -1 && !final) {
    return null;
  }
  const end = next === -1 ? buffer.length : next;
  const decoded = decodeEntities(buffer.slice(start, end));
  const draft: XmlDraft = decoded.ok
    ? { kind: XmlEventKind.Text, text: decoded.text }
    : { kind: XmlEventKind.Failure, code: DatErrorCode.UnknownEntity, detail: decoded.reference };
  return { end, drafts: [draft] };
};
