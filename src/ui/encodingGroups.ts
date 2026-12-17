import { TextEncoding } from '../dat/textEncoding';
import type { MessageKey } from '../i18n/types';

export interface EncodingGroup {
  readonly label: MessageKey;
  readonly encodings: readonly TextEncoding[];
}

export const ENCODING_GROUPS: readonly EncodingGroup[] = [
  {
    label: 'encodingGroupUnicode',
    encodings: [TextEncoding.Utf8, TextEncoding.Utf16Le, TextEncoding.Utf16Be]
  },
  {
    label: 'encodingGroupWestern',
    encodings: [TextEncoding.Windows1252, TextEncoding.Iso8859Part15, TextEncoding.Macintosh]
  },
  {
    label: 'encodingGroupCentralEuropean',
    encodings: [TextEncoding.Iso8859Part2, TextEncoding.Windows1250]
  },
  {
    label: 'encodingGroupOtherEuropean',
    encodings: [
      TextEncoding.Iso8859Part3,
      TextEncoding.Iso8859Part10,
      TextEncoding.Iso8859Part14,
      TextEncoding.Iso8859Part16
    ]
  },
  {
    label: 'encodingGroupBaltic',
    encodings: [TextEncoding.Iso8859Part4, TextEncoding.Iso8859Part13, TextEncoding.Windows1257]
  },
  {
    label: 'encodingGroupCyrillic',
    encodings: [
      TextEncoding.Windows1251,
      TextEncoding.Iso8859Part5,
      TextEncoding.Koi8R,
      TextEncoding.Koi8U,
      TextEncoding.Ibm866,
      TextEncoding.MacCyrillic
    ]
  },
  { label: 'encodingGroupGreek', encodings: [TextEncoding.Windows1253, TextEncoding.Iso8859Part7] },
  { label: 'encodingGroupTurkish', encodings: [TextEncoding.Windows1254] },
  {
    label: 'encodingGroupHebrew',
    encodings: [TextEncoding.Windows1255, TextEncoding.Iso8859Part8, TextEncoding.Iso8859Part8I]
  },
  {
    label: 'encodingGroupArabic',
    encodings: [TextEncoding.Windows1256, TextEncoding.Iso8859Part6]
  },
  { label: 'encodingGroupThai', encodings: [TextEncoding.Windows874] },
  { label: 'encodingGroupVietnamese', encodings: [TextEncoding.Windows1258] },
  {
    label: 'encodingGroupJapanese',
    encodings: [TextEncoding.ShiftJis, TextEncoding.EucJp, TextEncoding.Iso2022Jp]
  },
  { label: 'encodingGroupSimplifiedChinese', encodings: [TextEncoding.Gbk, TextEncoding.Gb18030] },
  { label: 'encodingGroupTraditionalChinese', encodings: [TextEncoding.Big5] },
  { label: 'encodingGroupKorean', encodings: [TextEncoding.EucKr] }
];
