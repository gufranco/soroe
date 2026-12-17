const COLUMNS = ['columnGame', 'columnItem', 'columnSize', 'columnCrc', 'columnMd5', 'columnSha1'];

const columnHeaders = (): string =>
  COLUMNS.map((key) => `<span role="columnheader" data-i18n="${key}"></span>`).join('');

export const shellHtml = (): string => `
  <a class="skip-link" href="#main" data-i18n="skipToContent"></a>
  <header class="masthead">
    <div class="brand">
      <h1 class="brand-name">soroe <span class="brand-kanji" lang="ja">揃え</span></h1>
      <p class="tagline" data-i18n="tagline"></p>
    </div>
    <label class="language">
      <span data-i18n="languageLabel"></span>
      <select id="language" name="language"></select>
    </label>
  </header>
  <main id="main" tabindex="-1">
    <section class="intake">
      <p class="intake-prompt" data-i18n="dropPrompt"></p>
      <input id="dat-file" class="visually-hidden" type="file" accept=".dat,.xml" />
      <label for="dat-file" class="button" data-i18n="chooseDat"></label>
      <label class="encoding">
        <span data-i18n="encodingLabel"></span>
        <select id="encoding" name="encoding"></select>
      </label>
    </section>
    <p id="status" class="status" role="status" data-i18n="statusEmpty"></p>
    <p id="encoding-hint" class="hint" role="status" data-i18n="encodingGuessed" hidden></p>
    <section id="dat-view" class="dat-view" aria-labelledby="summary-heading" hidden>
      <h2 id="summary-heading" class="section-heading" data-i18n="summaryHeading"></h2>
      <dl id="summary" class="summary"></dl>
      <div class="table-tools">
        <label class="search">
          <span data-i18n="searchLabel"></span>
          <input id="search" type="search" autocomplete="off" spellcheck="false" />
        </label>
        <p id="row-count" class="row-count"></p>
      </div>
      <p id="table-label" class="visually-hidden" data-i18n="tableLabel"></p>
      <div id="table-region" class="table-region" role="region" tabindex="0" aria-labelledby="table-label">
        <div id="dat-table" class="dat-table" role="table" aria-labelledby="table-label" aria-rowcount="1">
          <div class="table-head" role="rowgroup">
            <div class="table-row" role="row" aria-rowindex="1">${columnHeaders()}</div>
          </div>
          <div id="table-body" class="table-body" role="rowgroup"></div>
        </div>
      </div>
    </section>
  </main>
  <footer class="footer">
    <p data-i18n="privacyNote"></p>
    <p data-i18n="footerVersion"></p>
  </footer>
`;
