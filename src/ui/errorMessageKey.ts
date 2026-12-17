import { DatErrorCode } from '../dat/datErrorCode';
import type { MessageKey } from '../i18n/types';

export const ERROR_MESSAGE_KEY: Readonly<Record<DatErrorCode, MessageKey>> = {
  [DatErrorCode.ReadFailed]: 'errorReadFailed',
  [DatErrorCode.NoRoot]: 'errorNoRoot',
  [DatErrorCode.TextOutsideRoot]: 'errorTextOutsideRoot',
  [DatErrorCode.SecondRoot]: 'errorSecondRoot',
  [DatErrorCode.UnfinishedMarkup]: 'errorUnfinishedMarkup',
  [DatErrorCode.MalformedTag]: 'errorMalformedTag',
  [DatErrorCode.MismatchedTag]: 'errorMismatchedTag',
  [DatErrorCode.UnknownEntity]: 'errorUnknownEntity',
  [DatErrorCode.UnclosedElement]: 'errorUnclosedElement',
  [DatErrorCode.UnsupportedRoot]: 'errorUnsupportedRoot',
  [DatErrorCode.MissingAttribute]: 'errorMissingAttribute',
  [DatErrorCode.InvalidValue]: 'errorInvalidValue',
  [DatErrorCode.UnterminatedString]: 'errorUnterminatedString',
  [DatErrorCode.OutOfPlace]: 'errorOutOfPlace',
  [DatErrorCode.UnclosedBlock]: 'errorUnclosedBlock',
  [DatErrorCode.OutsideSection]: 'errorOutsideSection',
  [DatErrorCode.MalformedSetting]: 'errorMalformedSetting',
  [DatErrorCode.MalformedRomLine]: 'errorMalformedRomLine',
  [DatErrorCode.MalformedDosCenterLine]: 'errorMalformedDosCenterLine'
};
