# Password Generator

A privacy-first, client-side password generator built with vanilla HTML, CSS, and JavaScript.

## Features

- Cryptographically secure password generation with `crypto.getRandomValues()`.
- Adjustable length from 8 to 64 characters.
- Lowercase, uppercase, numbers, and symbols; generation is rejected and retried until every selected category is present.
- Entropy estimate based on the number of valid passwords for the selected character pools.
- One-click copy with a fallback for LAN HTTP contexts.
- A volatile history limited to 5 passwords, cleared on reload.
- Export of only the current password to an unencrypted text file, with optional label.
- Local Sora and JetBrains Mono fonts and light/dark themes.

## Limitations

- This project is a generator, not a password vault.
- It does not persist passwords or provide AES-GCM or other credential encryption.
- Exported `.txt` files are plaintext and may remain readable if the device or backup is compromised.
- Session history is volatile and not a secure or persistent store.
- Clipboard behavior is controlled by the operating system and browser; browser clipboard APIs require compatible contexts.
- No passwords or metadata are sent to a server by the application.

## Run locally

Open `index.html` directly or serve the directory with any static server:

```bash
python -m http.server 8080
```

Then open `http://localhost:8080`.

## Tests

Run:

```bash
node --test
```

## Fonts

Sora and JetBrains Mono are served locally. Their OFL licenses are included in `licenses/`.

## Live demo

https://lucaas-o.github.io/PasswordGenerator/

## License

MIT. See [LICENSE](LICENSE).
