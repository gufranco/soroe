import type { Logger } from '../logging/createLogger';

export interface AppDeps {
  readonly doc: Document;
  readonly languages: readonly string[];
  readonly readHash: () => string;
  readonly replaceHash: (hash: string) => void;
  readonly onHashChange: (listener: () => void) => void;
  readonly logger: Logger;
  readonly version: string;
}
