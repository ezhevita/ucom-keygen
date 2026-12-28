"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

const keygen = require("../keygen.js");

const KEY = Buffer.from(keygen.HMAC_KEY_HEX, "hex");

function toBuffer(bytes) {
  return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

function expectedPassword(serial) {
  const message = `${serial.slice(-8).toLowerCase()}Uyhpas`;
  const digest = crypto.createHmac("md5", KEY).update(message).digest();
  let password = "";

  for (let i = 0; i < digest.length; i += 1) {
    password += keygen.ALPHABET[digest[i] % keygen.ALPHABET.length];
  }

  return password.slice(0, keygen.PASSWORD_LENGTH);
}

test("MD5 matches known test vectors", () => {
  assert.equal(
    keygen.bytesToHex(keygen.md5(new Uint8Array())),
    "d41d8cd98f00b204e9800998ecf8427e",
  );
  assert.equal(
    keygen.bytesToHex(keygen.md5(new TextEncoder().encode("abc"))),
    "900150983cd24fb0d6963f7d28e17f72",
  );
  assert.equal(
    keygen.bytesToHex(keygen.md5(new TextEncoder().encode("message digest"))),
    "f96b697d7cb7938d525a2f31aaf161d0",
  );
});

test("HMAC-MD5 matches the RFC 2104 test vector", () => {
  const digest = keygen.hmacMd5(
    new TextEncoder().encode("key"),
    new TextEncoder().encode("The quick brown fox jumps over the lazy dog"),
  );

  assert.equal(keygen.bytesToHex(digest), "80070713463e7749b90c2dc24911e275");
});

test("the supplied serial number produces the expected password", () => {
  assert.equal(keygen.generatePassword("CIGG123456ab"), "rXSrKYLmHX");
});

test("password generation matches Node's crypto implementation", () => {
  const serials = [
    "CIGG123456ab",
    "CIGG123456AB",
    "CIGG00000000",
    "CIGGABCDEFGH",
    "CIGG12345678",
    "CIGG9876543210",
    "CIGGTESTtest",
  ];

  for (const serial of serials) {
    assert.equal(keygen.generatePassword(serial), expectedPassword(serial), serial);
  }
});

test("the last 8 characters are lowercased before hashing", () => {
  assert.equal(
    keygen.generatePassword("CIGG123456AB"),
    keygen.generatePassword("CIGG123456ab"),
  );
  assert.equal(keygen.generatePassword("CIGGABCDEFGH"), keygen.generatePassword("CIGGabcdefgh"));
});

test("only serial numbers with the exact CIGG prefix are accepted", () => {
  assert.equal(keygen.isValidSerial("CIGG123456ab"), true);
  assert.equal(keygen.isValidSerial("CIGG"), true);
  assert.equal(keygen.isValidSerial("cigg123456ab"), false);
  assert.equal(keygen.isValidSerial("Cigg123456ab"), false);
  assert.equal(keygen.isValidSerial(" CIGG123456ab"), false);
  assert.equal(keygen.isValidSerial("ONT123456ab"), false);
  assert.equal(keygen.isValidSerial(""), false);
  assert.equal(keygen.isValidSerial(null), false);
});

test("the output uses the required alphabet and length", () => {
  const password = keygen.generatePassword("CIGG123456ab");

  assert.equal(password.length, 10);
  for (const character of password) {
    assert.ok(keygen.ALPHABET.includes(character), character);
  }
});

test("HMAC-MD5 handles keys longer than one block", () => {
  const longKey = crypto.randomBytes(100);
  const message = Buffer.from("CIGG123456abUyhpas");
  const expected = crypto.createHmac("md5", longKey).update(message).digest();

  assert.deepEqual(
    toBuffer(keygen.hmacMd5(new Uint8Array(longKey), new Uint8Array(message))),
    expected,
  );
});
