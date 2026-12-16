import type { DatResult } from '../dat/types';
import type { Logger } from '../logging/createLogger';

export interface AppDeps {
  readonly doc: Document;
  readonly languages: readonly string[];
  readonly readHash: () => string;
  readonly replaceHash: (hash: string) => void;
  readonly onHashChange: (listener: () => void) => void;
  readonly readDat: (file: Blob) => Promise<DatResult>;
  readonly requestFrame: (draw: () => void) => void;
  readonly observeResize: (element: Element, listener: () => void) => void;
  readonly logger: Logger;
  readonly version: string;
}

export interface PanelElements {
  readonly fileInput: HTMLInputElement;
  readonly status: HTMLElement;
  readonly view: HTMLElement;
  readonly summary: HTMLElement;
  readonly search: HTMLInputElement;
  readonly rowCount: HTMLElement;
  readonly region: HTMLElement;
  readonly table: HTMLElement;
  readonly body: HTMLElement;
}
