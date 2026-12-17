import type { Logger } from '../logging/createLogger';
import type { ReadDat } from '../worker/createDatClient';

export interface AppDeps {
  readonly doc: Document;
  readonly languages: readonly string[];
  readonly readHash: () => string;
  readonly replaceHash: (hash: string) => void;
  readonly onHashChange: (listener: () => void) => void;
  readonly readDat: ReadDat;
  readonly requestFrame: (draw: () => void) => void;
  readonly observeResize: (element: Element, listener: () => void) => void;
  readonly logger: Logger;
  readonly version: string;
}

export interface PanelElements {
  readonly fileInput: HTMLInputElement;
  readonly encoding: HTMLSelectElement;
  readonly encodingHint: HTMLElement;
  readonly status: HTMLElement;
  readonly view: HTMLElement;
  readonly summary: HTMLElement;
  readonly search: HTMLInputElement;
  readonly rowCount: HTMLElement;
  readonly region: HTMLElement;
  readonly table: HTMLElement;
  readonly body: HTMLElement;
}
