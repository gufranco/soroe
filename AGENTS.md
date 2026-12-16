# AGENTS.md

Rules for anyone changing soroe. The product is described in [`README.md`](README.md).

## Hard rules

### Sources

- DAT formats, naming conventions and header rules follow their published specifications: the Logiqx datafile DTD, the ClrMamePro data file format, the clrmamepro header detector format, and the No-Intro, TOSEC and Redump naming conventions.
- Other ROM managers are studied for what they do, never for how. No code, prose, test or interface text is copied from them; copyleft projects such as RomSieve, igir and JRomManager are read for facts only.

### Every change

- Everything runs in the Docker image through the [`Makefile`](Makefile); the host needs Docker, git and make only.
- `make ci` passes before a commit: format, lint with zero warnings, type check, every unit and browser test at 100 percent per-file coverage with no exclusion, and E2E on Chromium, Firefox, WebKit and a 320 px phone.
- New user-facing text ships in English, Brazilian Portuguese and Japanese. Enforced by the catalog tests in [`src/i18n/`](src/i18n/).
- The page makes no network request after load unless the user turned on an online feature, and then only to a host listed in the CSP `connect-src`. Enforced by the CSP and by the request check in [`tests/e2e/support.ts`](tests/e2e/support.ts).
- An E2E wait waits for evidence the action landed, such as expected text, never only for an idle state.
- The container runs with `--ipc=host`. With Docker's default 64 MB shared memory, browsers crash under parallel E2E load and report `Page crashed`.
