# soroe

soroe verifies, sorts and completes ROM collections against No-Intro, Redump, TOSEC and MAME DATs. It runs entirely in your browser: nothing is installed and your files never leave the page.

Open it at https://gufranco.github.io/soroe/.

## Use it

soroe is in early development. Today it reads one DAT at a time, in Logiqx XML or ClrMamePro text, the formats No-Intro, Redump, TOSEC and MAME publish, or in the RomCenter, DOSCenter or OfflineList format.

1. Choose a DAT with the button, or drop it anywhere on the page.
2. Read the summary: name, version, author, game, ROM and disk counts, merging mode, header rule and text encoding.
3. Search the table by game name, ROM name, CRC32, MD5 or SHA-1.

A DAT that cannot be read is named in the status line with the line where reading stopped.

soroe finds the text encoding from a byte order mark or an XML declaration, and otherwise reads UTF-8. A file that is not UTF-8 is read as Windows-1252, and the page says so. If names look wrong, pick the right encoding, such as Shift_JIS for an older Japanese DAT, in the text encoding picker; the file is read again. The next file you open is detected again from scratch.

The page speaks English, Brazilian Portuguese or Japanese, following your browser's language. The language picker changes it, and the choice is saved in the address so a shared link opens in the same language.

## Run it locally

You need Docker, git and make. Everything else runs inside a container.

```console
$ make dev
```

Then open http://localhost:5173/soroe/. `make ci` runs every check the project's CI runs: formatting, lint, types, unit and browser tests at full coverage, and end-to-end tests in Chromium, Firefox, WebKit and a 320 px phone.

## License

MIT
