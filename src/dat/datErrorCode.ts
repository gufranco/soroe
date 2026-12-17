export enum DatErrorCode {
  ReadFailed = 'read-failed',
  NoRoot = 'no-root',
  TextOutsideRoot = 'text-outside-root',
  SecondRoot = 'second-root',
  UnfinishedMarkup = 'unfinished-markup',
  MalformedTag = 'malformed-tag',
  MismatchedTag = 'mismatched-tag',
  UnknownEntity = 'unknown-entity',
  UnclosedElement = 'unclosed-element',
  UnsupportedRoot = 'unsupported-root',
  MissingAttribute = 'missing-attribute',
  InvalidValue = 'invalid-value',
  UnterminatedString = 'unterminated-string',
  OutOfPlace = 'out-of-place',
  UnclosedBlock = 'unclosed-block'
}
