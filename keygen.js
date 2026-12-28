(function (root, factory) {
  "use strict";

  const api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    root.UcomKeygen = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const ALPHABET = "2345679abcdefghijkmnpqrstuvwxyzACDEFGHJKLMNPQRSTUVWXYZ";
  const HMAC_KEY_HEX = "01030a1013051764c8061419b49d05";
  const SERIAL_PREFIX = "CIGG";
  const SUFFIX = "Uyhpas";
  const PASSWORD_LENGTH = 10;

  const SHIFTS = Uint8Array.from([
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ]);

  const MD5_K = new Uint32Array(64);
  for (let i = 0; i < 64; i += 1) {
    MD5_K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
  }

  function rotl(value, amount) {
    return (value << amount) | (value >>> (32 - amount));
  }

  function utf8Bytes(text) {
    return new TextEncoder().encode(text);
  }

  function bytesToHex(bytes) {
    let hex = "";
    for (let i = 0; i < bytes.length; i += 1) {
      hex += bytes[i].toString(16).padStart(2, "0");
    }
    return hex;
  }

  function hexToBytes(hex) {
    if (hex.length % 2 !== 0 || /[^0-9a-f]/i.test(hex)) {
      throw new Error("Invalid hexadecimal value");
    }

    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
  }

  function md5(messageBytes) {
    const messageLength = messageBytes.length;
    const paddedLength = (((messageLength + 8) >> 6) << 6) + 64;
    const padded = new Uint8Array(paddedLength);

    padded.set(messageBytes);
    padded[messageLength] = 0x80;

    const view = new DataView(padded.buffer);
    const bitLength = messageLength * 8;
    view.setUint32(paddedLength - 8, bitLength >>> 0, true);
    view.setUint32(paddedLength - 4, Math.floor(bitLength / 0x100000000), true);

    let a0 = 0x67452301;
    let b0 = 0xefcdab89;
    let c0 = 0x98badcfe;
    let d0 = 0x10325476;

    const words = new Uint32Array(16);

    for (let offset = 0; offset < paddedLength; offset += 64) {
      for (let i = 0; i < 16; i += 1) {
        words[i] = view.getUint32(offset + i * 4, true);
      }

      let a = a0;
      let b = b0;
      let c = c0;
      let d = d0;

      for (let i = 0; i < 64; i += 1) {
        let f;
        let g;

        if (i < 16) {
          f = (b & c) | (~b & d);
          g = i;
        } else if (i < 32) {
          f = (d & b) | (~d & c);
          g = (5 * i + 1) % 16;
        } else if (i < 48) {
          f = b ^ c ^ d;
          g = (3 * i + 5) % 16;
        } else {
          f = c ^ (b | ~d);
          g = (7 * i) % 16;
        }

        const previousD = d;
        d = c;
        c = b;
        b = (b + rotl((a + f + MD5_K[i] + words[g]) >>> 0, SHIFTS[i])) >>> 0;
        a = previousD;
      }

      a0 = (a0 + a) >>> 0;
      b0 = (b0 + b) >>> 0;
      c0 = (c0 + c) >>> 0;
      d0 = (d0 + d) >>> 0;
    }

    const digest = new Uint8Array(16);
    const digestView = new DataView(digest.buffer);
    digestView.setUint32(0, a0, true);
    digestView.setUint32(4, b0, true);
    digestView.setUint32(8, c0, true);
    digestView.setUint32(12, d0, true);
    return digest;
  }

  function hmacMd5(keyBytes, messageBytes) {
    const blockSize = 64;
    let key = keyBytes;

    if (key.length > blockSize) {
      key = md5(key);
    }

    const inner = new Uint8Array(blockSize + messageBytes.length);
    const outer = new Uint8Array(blockSize + 16);

    for (let i = 0; i < blockSize; i += 1) {
      const keyByte = i < key.length ? key[i] : 0;
      inner[i] = keyByte ^ 0x36;
      outer[i] = keyByte ^ 0x5c;
    }

    inner.set(messageBytes, blockSize);
    const innerDigest = md5(inner);
    outer.set(innerDigest, blockSize);
    return md5(outer);
  }

  function isValidSerial(serial) {
    return typeof serial === "string" && serial.startsWith(SERIAL_PREFIX);
  }

  function generatePassword(serial) {
    const message = utf8Bytes(serial.slice(-8).toLowerCase() + SUFFIX);
    const digest = hmacMd5(hexToBytes(HMAC_KEY_HEX), message);

    let password = "";
    for (let i = 0; i < digest.length; i += 1) {
      password += ALPHABET[digest[i] % ALPHABET.length];
    }

    return password.slice(0, PASSWORD_LENGTH);
  }

  return {
    ALPHABET,
    SERIAL_PREFIX,
    HMAC_KEY_HEX,
    PASSWORD_LENGTH,
    md5,
    hmacMd5,
    hexToBytes,
    bytesToHex,
    isValidSerial,
    generatePassword,
  };
});
