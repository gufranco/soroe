import { requireElement } from './requireElement';
import type { PanelElements } from './types';

export const panelElements = (root: ParentNode): PanelElements => ({
  fileInput: requireElement(root, '#dat-file', HTMLInputElement),
  encoding: requireElement(root, '#encoding', HTMLSelectElement),
  encodingHint: requireElement(root, '#encoding-hint', HTMLElement),
  status: requireElement(root, '#status', HTMLElement),
  view: requireElement(root, '#dat-view', HTMLElement),
  summary: requireElement(root, '#summary', HTMLElement),
  search: requireElement(root, '#search', HTMLInputElement),
  rowCount: requireElement(root, '#row-count', HTMLElement),
  region: requireElement(root, '#table-region', HTMLElement),
  table: requireElement(root, '#dat-table', HTMLElement),
  body: requireElement(root, '#table-body', HTMLElement)
});
