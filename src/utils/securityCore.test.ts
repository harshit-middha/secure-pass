import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzePassword } from './passwordAnalyzer';
import { generateSinglePassword, generatePasswordBatch } from './passwordGenerator';
import {
  generateRandomSaltHex,
  computeSHA256,
  computePBKDF2,
  verifyStoredPassword,
} from './cryptoStorage';

test('analyzePassword detects weak common and predictable patterns like 123456, qwerty, and Password123', () => {
  const res123 = analyzePassword('123456');
  assert.equal(res123.strength, 'Weak');
  assert.equal(res123.composition.hasNumbers, true);
  assert.equal(res123.composition.hasLowercase, false);
  assert.ok(res123.findings.some((f) => f.type === 'common' || f.type === 'sequence'));

  const resQwerty = analyzePassword('qwerty');
  assert.equal(resQwerty.strength, 'Weak');
  assert.ok(resQwerty.findings.some((f) => f.type === 'common' || f.type === 'keyboard'));

  const resPass123 = analyzePassword('Password123');
  assert.equal(resPass123.strength, 'Weak');
  assert.ok(resPass123.findings.some((f) => f.type === 'common'));
  assert.ok(resPass123.findings.some((f) => f.type === 'sequence'));
});

test('analyzePassword rates long diverse random passwords as Very Strong with high entropy', () => {
  const resStrong = analyzePassword('K9#mP2$vL8@nQ5!xR4');
  assert.equal(resStrong.strength, 'Very Strong');
  assert.equal(resStrong.composition.diversityCount, 4);
  assert.ok(resStrong.effectiveEntropyBits >= 80);
  assert.equal(resStrong.findings.length, 0);
});

test('generateSinglePassword honors length, character sets, and excludeConfusing option', () => {
  const pw = generateSinglePassword({
    length: 24,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    excludeConfusing: true,
  });

  assert.equal(pw.length, 24);
  assert.ok(/[A-Z]/.test(pw));
  assert.ok(/[a-z]/.test(pw));
  assert.ok(/[0-9]/.test(pw));
  assert.ok(/[!@#$%^&*()\-_=+\[\]{}|;:,.<>?]/.test(pw));
  // Ensure O, 0, I, l, 1 are excluded
  assert.ok(!/[O0Il1]/.test(pw));
});

test('generatePasswordBatch creates requested quantity with valid analysis', () => {
  const batch = generatePasswordBatch({
    length: 16,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    excludeConfusing: false,
    count: 5,
  });
  assert.equal(batch.length, 5);
  for (const item of batch) {
    assert.equal(item.password.length, 16);
    assert.ok(item.analysis.rawEntropyBits > 90);
  }
});

test('Web Crypto SHA-256 and PBKDF2-HMAC-SHA256 hashing and verification work accurately', async () => {
  const saltHex = generateRandomSaltHex(16);
  assert.equal(saltHex.length, 32);

  const sha = await computeSHA256('CyberDefense2026!');
  assert.equal(sha.hashHex.length, 64);

  const pbkdf2 = await computePBKDF2('CyberDefense2026!', saltHex, 50000);
  assert.equal(pbkdf2.hashHex.length, 64);
  assert.notEqual(sha.hashHex, pbkdf2.hashHex);

  const validVerify = await verifyStoredPassword(
    'CyberDefense2026!',
    saltHex,
    pbkdf2.hashHex,
    50000
  );
  assert.equal(validVerify.verified, true);

  const invalidVerify = await verifyStoredPassword(
    'WrongPassword!',
    saltHex,
    pbkdf2.hashHex,
    50000
  );
  assert.equal(invalidVerify.verified, false);
});
