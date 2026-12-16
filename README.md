# soroe

soroe verifies, sorts and completes ROM collections against No-Intro, Redump, TOSEC and MAME DATs. It runs entirely in your browser: nothing is installed and your files never leave the page.

Open it at https://gufranco.github.io/soroe/.

## Use it

soroe is in early development. Today the page loads in English, Brazilian Portuguese or Japanese, following your browser's language. The language picker changes it, and the choice is saved in the address so a shared link opens in the same language.

## Run it locally

You need Docker, git and make. Everything else runs inside a container.

```console
$ make dev
```

Then open http://localhost:5173/soroe/. `make ci` runs every check the project's CI runs: formatting, lint, types, unit and browser tests at full coverage, and end-to-end tests in Chromium, Firefox, WebKit and a 320 px phone.

## License

MIT
