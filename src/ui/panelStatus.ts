import type { DatCounts, DatError } from '../dat/types';
import type { MessageKey } from '../i18n/types';
import { ERROR_MESSAGE_KEY } from './errorMessageKey';

export interface PanelStatus {
  readonly key: MessageKey;
  readonly args: (format: Intl.NumberFormat) => Readonly<Record<string, string>>;
}

const plain = (key: MessageKey): PanelStatus => ({ key, args: () => ({}) });

export const panelStatus = {
  empty: plain('statusEmpty'),
  tooMany: plain('statusTooMany'),
  reading: (name: string): PanelStatus => ({ key: 'statusReading', args: () => ({ name }) }),
  loaded: (name: string, counts: DatCounts): PanelStatus => ({
    key: 'statusLoaded',
    args: (format) => ({
      name,
      games: format.format(counts.games),
      roms: format.format(counts.roms)
    })
  }),
  failed: (name: string, error: DatError): PanelStatus => ({
    key: ERROR_MESSAGE_KEY[error.code],
    args: (format) => ({ name, line: format.format(error.line), detail: error.detail })
  }),
  crashed: (detail: string): PanelStatus => ({ key: 'statusCrashed', args: () => ({ detail }) })
} as const;
