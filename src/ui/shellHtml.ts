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
    <p id="status" class="status" role="status" data-i18n="statusEmpty"></p>
  </main>
  <footer class="footer">
    <p data-i18n="privacyNote"></p>
    <p data-i18n="footerVersion"></p>
  </footer>
`;
