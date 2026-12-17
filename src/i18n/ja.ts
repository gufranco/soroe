import type { Messages } from './types';

export const JA: Messages = {
  documentTitle: 'soroe: ブラウザで動く DAT と ROM の管理ツール',
  documentDescription:
    'No-Intro、Redump、TOSEC、MAME の DAT で ROM コレクションを検証・整理・補完します。すべてブラウザの中で動きます。',
  skipToContent: '本文へスキップ',
  tagline: 'DAT に照らして ROM コレクションを検証・整理・補完。すべてブラウザの中で完結します。',
  languageLabel: '言語',
  statusEmpty: 'DAT はまだ読み込まれていません。',
  privacyNote: 'ファイルがこのページの外に出ることはありません。',
  footerVersion: 'バージョン {version}',
  dropPrompt:
    'Logiqx XML、ClrMamePro テキスト形式、RomCenter 形式、DOSCenter 形式、OfflineList 形式のいずれかの DAT をこのページのどこかにドロップするか、ファイルを選んでください。',
  chooseDat: 'DAT ファイルを選ぶ',
  encodingLabel: '文字コード',
  encodingAutomatic: '自動判別',
  encodingGuessed:
    'このファイルは有効な UTF-8 ではなく、文字コードの指定もないため、Windows-1252 として読み込みました。名前が正しく表示されない場合や読み込めなかった場合は、文字コードを選んでください。',
  encodingGroupUnicode: 'Unicode',
  encodingGroupWestern: '西ヨーロッパ言語',
  encodingGroupCentralEuropean: '中央ヨーロッパ言語',
  encodingGroupOtherEuropean: 'その他のヨーロッパ言語',
  encodingGroupBaltic: 'バルト語',
  encodingGroupCyrillic: 'キリル文字',
  encodingGroupGreek: 'ギリシャ語',
  encodingGroupTurkish: 'トルコ語',
  encodingGroupHebrew: 'ヘブライ語',
  encodingGroupArabic: 'アラビア語',
  encodingGroupThai: 'タイ語',
  encodingGroupVietnamese: 'ベトナム語',
  encodingGroupJapanese: '日本語',
  encodingGroupSimplifiedChinese: '簡体字中国語',
  encodingGroupTraditionalChinese: '繁体字中国語',
  encodingGroupKorean: '韓国語',
  statusReading: '{name} を読み込み中です。',
  statusLoaded: '{name}: ゲーム {games} 件、ROM {roms} 件。',
  statusTooMany: 'DAT ファイルは 1 つずつドロップしてください。',
  statusCrashed: 'DAT の読み込みが止まりました: {detail}',
  summaryHeading: 'DAT の概要',
  summaryName: '名前',
  summaryDescription: '説明',
  summaryVersion: 'バージョン',
  summaryAuthor: '作成者',
  summaryGames: 'ゲーム',
  summaryRoms: 'ROM',
  summaryDisks: 'ディスク',
  summaryMerging: 'マージ方式',
  summaryHeaderRule: 'ヘッダールール',
  summaryEncoding: '文字コード',
  notSet: '未設定',
  mergingNone: '非マージ',
  mergingSplit: 'スプリット',
  mergingFull: 'マージ',
  searchLabel: 'ゲーム、ROM、チェックサムを検索',
  rowCount: '{total} 行中 {shown} 行',
  tableLabel: 'ゲームと ROM',
  columnGame: 'ゲーム',
  columnItem: 'ROM またはディスク',
  columnSize: 'サイズ',
  columnCrc: 'CRC32',
  columnMd5: 'MD5',
  columnSha1: 'SHA-1',
  errorReadFailed: '{name} を読み込めませんでした: {detail}',
  errorNoRoot: '{name} の {line} 行目: XML 要素がないため、Logiqx の DAT ではありません。',
  errorTextOutsideRoot:
    '{name} の {line} 行目: XML 文書の外に「{detail}」で始まるテキストがあります。',
  errorSecondRoot: '{name} の {line} 行目: 最上位の要素 <{detail}> が 2 つ目として現れました。',
  errorUnfinishedMarkup:
    '{name} の {line} 行目: 閉じられていないマークアップ「{detail}」の途中でファイルが終わっています。',
  errorMalformedTag: '{name} の {line} 行目: このタグは正しい XML ではありません: {detail}',
  errorMismatchedTag: '{name} の {line} 行目: </{detail}> は開いていない要素を閉じています。',
  errorUnknownEntity: '{name} の {line} 行目: 不明な文字参照 {detail}',
  errorUnclosedElement:
    '{name} の {line} 行目: <{detail}> が閉じられる前にファイルが終わっています。',
  errorUnsupportedRoot:
    '{name} の {line} 行目: <{detail}> は DAT ではありません。Logiqx の DAT は <datafile> か <mame> で、OfflineList の DAT は <dat> で始まります。',
  errorMissingAttribute: '{name} の {line} 行目: 必須の属性がありません: {detail}',
  errorInvalidValue: '{name} の {line} 行目: 値が正しくありません: {detail}',
  errorUnterminatedString:
    '{name} の {line} 行目: {detail} で始まる引用符付きの値が閉じられていません。',
  errorOutOfPlace: '{name} の {line} 行目: ClrMamePro の DAT では「{detail}」はここに置けません。',
  errorUnclosedBlock:
    '{name} の {line} 行目: この {detail} ブロックが閉じる前にファイルが終わっています。',
  errorOutsideSection:
    '{name} の {line} 行目: 「{detail}」が RomCenter の DAT のどの [セクション] 見出しよりも前にあります。',
  errorMalformedSetting:
    '{name} の {line} 行目: 「{detail}」は RomCenter の DAT の キー=値 形式の設定ではありません。',
  errorMalformedRomLine:
    '{name} の {line} 行目: RomCenter の ROM 行は \u00AC で始まり、\u00AC で区切られた 10 個の項目を持ちます: 「{detail}」',
  errorMalformedDosCenterLine:
    '{name} の {line} 行目: 「{detail}」は DOSCenter の DAT の行として読めません。'
};
