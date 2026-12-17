import type { Messages } from './types';

export const PT_BR: Messages = {
  documentTitle: 'soroe: gerenciador de DATs e ROMs no navegador',
  documentDescription:
    'Verifique, organize e complete coleções de ROMs com DATs No-Intro, Redump, TOSEC e MAME, tudo no seu navegador.',
  skipToContent: 'Pular para o conteúdo',
  tagline: 'Verifique, organize e complete coleções de ROMs com os DATs, tudo no seu navegador.',
  languageLabel: 'Idioma',
  statusEmpty: 'Nenhum DAT carregado ainda.',
  privacyNote: 'Seus arquivos nunca saem desta página.',
  footerVersion: 'Versão {version}',
  dropPrompt:
    'Solte um DAT Logiqx XML, de texto do ClrMamePro, RomCenter, DOSCenter ou OfflineList em qualquer lugar desta página, ou escolha um.',
  chooseDat: 'Escolher um arquivo DAT',
  encodingLabel: 'Codificação do texto',
  encodingAutomatic: 'Detectar automaticamente',
  encodingGuessed:
    'Este arquivo não é UTF-8 válido e não informa a codificação do texto, então foi lido como Windows-1252. Se os nomes parecerem errados ou o arquivo não carregar, escolha a codificação do texto.',
  encodingGroupUnicode: 'Unicode',
  encodingGroupWestern: 'Europa Ocidental',
  encodingGroupCentralEuropean: 'Europa Central',
  encodingGroupOtherEuropean: 'Outras línguas europeias',
  encodingGroupBaltic: 'Báltico',
  encodingGroupCyrillic: 'Cirílico',
  encodingGroupGreek: 'Grego',
  encodingGroupTurkish: 'Turco',
  encodingGroupHebrew: 'Hebraico',
  encodingGroupArabic: 'Árabe',
  encodingGroupThai: 'Tailandês',
  encodingGroupVietnamese: 'Vietnamita',
  encodingGroupJapanese: 'Japonês',
  encodingGroupSimplifiedChinese: 'Chinês simplificado',
  encodingGroupTraditionalChinese: 'Chinês tradicional',
  encodingGroupKorean: 'Coreano',
  statusReading: 'Lendo {name}.',
  statusLoaded: '{name} carregado. Jogos: {games}, ROMs: {roms}.',
  statusTooMany: 'Solte um arquivo DAT por vez.',
  statusCrashed: 'O leitor de DAT parou: {detail}',
  summaryHeading: 'Resumo do DAT',
  summaryName: 'Nome',
  summaryDescription: 'Descrição',
  summaryVersion: 'Versão',
  summaryAuthor: 'Autor',
  summaryGames: 'Jogos',
  summaryRoms: 'ROMs',
  summaryDisks: 'Discos',
  summaryMerging: 'Mesclagem',
  summaryHeaderRule: 'Regra de cabeçalho',
  summaryEncoding: 'Codificação',
  notSet: 'Não definido',
  mergingNone: 'Não mesclado',
  mergingSplit: 'Dividido',
  mergingFull: 'Mesclado',
  searchLabel: 'Buscar jogos, ROMs e checksums',
  rowCount: 'Linhas: {shown} de {total}',
  tableLabel: 'Jogos e ROMs',
  columnGame: 'Jogo',
  columnItem: 'ROM ou disco',
  columnSize: 'Tamanho',
  columnCrc: 'CRC32',
  columnMd5: 'MD5',
  columnSha1: 'SHA-1',
  errorReadFailed: 'Não foi possível ler {name}: {detail}',
  errorNoRoot:
    '{name}, linha {line}: o arquivo não tem nenhum elemento XML, então não é um DAT Logiqx.',
  errorTextOutsideRoot:
    '{name}, linha {line}: texto fora do documento XML, começando com "{detail}".',
  errorSecondRoot:
    '{name}, linha {line}: um segundo elemento de nível superior, <{detail}>, vem depois do primeiro.',
  errorUnfinishedMarkup:
    '{name}, linha {line}: o arquivo termina dentro de uma marcação incompleta, "{detail}".',
  errorMalformedTag: '{name}, linha {line}: esta tag não é XML válido: {detail}',
  errorMismatchedTag: '{name}, linha {line}: </{detail}> fecha um elemento que não está aberto.',
  errorUnknownEntity: '{name}, linha {line}: referência de caractere desconhecida {detail}',
  errorUnclosedElement: '{name}, linha {line}: o arquivo termina antes de <{detail}> ser fechado.',
  errorUnsupportedRoot:
    '{name}, linha {line}: <{detail}> não é um DAT; um DAT Logiqx começa com <datafile> ou <mame>, e um DAT OfflineList com <dat>.',
  errorMissingAttribute: '{name}, linha {line}: atributo obrigatório ausente: {detail}',
  errorInvalidValue: '{name}, linha {line}: valor inválido: {detail}',
  errorUnterminatedString:
    '{name}, linha {line}: um valor entre aspas que começa com {detail} nunca é fechado.',
  errorOutOfPlace: '{name}, linha {line}: "{detail}" está fora de lugar em um DAT ClrMamePro.',
  errorUnclosedBlock:
    '{name}, linha {line}: o arquivo termina antes de fechar este bloco {detail}.',
  errorOutsideSection:
    '{name}, linha {line}: "{detail}" vem antes de qualquer cabeçalho de [seção] de um DAT RomCenter.',
  errorMalformedSetting:
    '{name}, linha {line}: "{detail}" não é uma configuração chave=valor de um DAT RomCenter.',
  errorMalformedRomLine:
    '{name}, linha {line}: uma linha de ROM do RomCenter começa com \u00AC e tem dez campos separados por \u00AC: "{detail}"',
  errorMalformedDosCenterLine:
    '{name}, linha {line}: "{detail}" não é uma linha de um DAT DOSCenter.'
};
