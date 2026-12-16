export interface Messages {
  readonly documentTitle: string;
  readonly documentDescription: string;
  readonly skipToContent: string;
  readonly tagline: string;
  readonly languageLabel: string;
  readonly statusEmpty: string;
  readonly privacyNote: string;
  readonly footerVersion: string;
}

export type MessageKey = keyof Messages;
