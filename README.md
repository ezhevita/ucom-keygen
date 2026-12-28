# Ucom ONT Admin Panel Keygen

A static app that generates password for the `admin` account for a Ucom ONT terminal from its serial number. Works completely offline.

The keygen algorithm was reverse-engineered manually and frontend was written by DeepSeek V4.1 Flash since I couldn't be bothered.

Hosted version is available at https://ezhevita.dev/ucom-keygen

## Usage

Open `index.html` directly in a browser, or serve the directory:

```sh
python3 -m http.server 8000
```

or using Nix:

```sh
nix-shell --run 'python3 -m http.server 8000'
```

Then visit <http://localhost:8000>.

## Easter egg

Contains an easter egg, try to find it by entering a certain hax4r number 👀

## Tests

```sh
nix-shell --run 'node --test tests/keygen.test.js'
```

## Algorithm

1. Require the serial number to start with `CIGG`.
2. Take the last 8 characters, convert them to lowercase, and append `Uyhpas`.
3. Compute HMAC-MD5 with the hex key `01030a1013051764c8061419b49d05`.
4. Map every digest byte modulo 54 onto `2345679abcdefghijkmnpqrstuvwxyzACDEFGHJKLMNPQRSTUVWXYZ`.
5. Keep the first 10 characters.
