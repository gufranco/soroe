# soroe

soroe verifies, sorts and completes ROM collections against No-Intro, Redump, TOSEC and MAME DATs. It runs entirely in your browser: nothing is installed and your files never leave the page.

Open it at https://gufranco.github.io/soroe/.

## Use it

soroe is in early development. Today it reads one Logiqx XML DAT at a time, the format No-Intro, Redump, TOSEC and MAME publish.

1. Choose a DAT with the button, or drop it anywhere on the page.
2. Read the summary: name, version, author, game, ROM and disk counts, merging mode and header rule.
3. Search the table by game name, ROM name, CRC32, MD5 or SHA-1.

A DAT that cannot be read is named in the status line with the line where reading stopped. ClrMamePro text DATs are not read yet.

The page speaks English, Brazilian Portuguese or Japanese, following your browser's language. The language picker changes it, and the choice is saved in the address so a shared link opens in the same language.

## Run it locally

You need Docker, git and make. Everything else runs inside a container.

```console
$ make dev
```

Then open http://localhost:5173/soroe/. `make ci` runs every check the project's CI runs: formatting, lint, types, unit and browser tests at full coverage, and end-to-end tests in Chromium, Firefox, WebKit and a 320 px phone.

## License

MIT
