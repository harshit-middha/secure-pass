/**
 * Cryptographic Password Storage & Verification Engine.
 * Demonstrates Plain-Text vs SHA-256 vs Salted PBKDF2-HMAC-SHA256 using the native Web Crypto API.
 */

export interface StorageDemonstrationResult {
  plainTextLength: number;
  sha256Hex: string;
  sha256TimeMs: number;
  saltHex: string;
  iterations: number;
  pbkdf2HashHex: string;
  pbkdf2TimeMs: number;
  formattedStorageRecord: string;
}

export interface VerificationResult {
  verified: boolean;
  computedHashHex: string;
  expectedHashHex: string;
  saltHex: string;
  iterations: number;
  elapsedMs: number;
}

/**
 * Converts a Uint8Array buffer into a lowercase hexadecimal string.
 */
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Converts a hexadecimal string into a Uint8Array buffer.
 */
export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.trim().toLowerCase();
  if (clean.length % 2 !== 0 || !/^[0-9a-f]*$/.test(clean)) {
    throw new Error('Invalid hexadecimal salt string.');
  }
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < clean.length; i += 2) {
    bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
  }
  return bytes;
}

/**
 * Generates a cryptographically secure random salt (default 16 bytes = 128 bits) as a hex string.
 */
export function generateRandomSaltHex(byteLength = 16): string {
  const saltBytes = new Uint8Array(byteLength);
  globalThis.crypto.getRandomValues(saltBytes);
  return bytesToHex(saltBytes);
}

/**
 * Computes an unsalted SHA-256 hash using the Web Crypto API.
 */
export async function computeSHA256(input: string): Promise<{ hashHex: string; elapsedMs: number }> {
  const start = performance.now();
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const digestBuffer = await globalThis.crypto.subtle.digest('SHA-256', data);
  const elapsedMs = Math.round((performance.now() - start) * 100) / 100;
  return {
    hashHex: bytesToHex(new Uint8Array(digestBuffer)),
    elapsedMs,
  };
}

/**
 * Derives a 256-bit cryptographic key using PBKDF2-HMAC-SHA256 with a random salt and configurable work factor.
 */
export async function computePBKDF2(
  password: string,
  saltHex: string,
  iterations = 100000,
  keyLengthBits = 256
): Promise<{ hashHex: string; elapsedMs: number }> {
  const start = performance.now();
  const encoder = new TextEncoder();
  const passwordBytes = encoder.encode(password);
  const saltBytes = hexToBytes(saltHex);

  const baseKey = await globalThis.crypto.subtle.importKey(
    'raw',
    passwordBytes,
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const derivedBits = await globalThis.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes as BufferSource,
      iterations,
      hash: 'SHA-256',
    },
    baseKey,
    keyLengthBits
  );

  const elapsedMs = Math.round((performance.now() - start) * 100) / 100;
  return {
    hashHex: bytesToHex(new Uint8Array(derivedBits)),
    elapsedMs,
  };
}

/**
 * Constant-time comparison of two equal-length hex strings to mitigate timing side-channel attacks.
 */
export function constantTimeHexEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Runs the complete storage demonstration pipeline for a given password, salt, and iteration count.
 */
export async function runStorageDemonstration(
  password: string,
  saltHex: string,
  iterations: number
): Promise<StorageDemonstrationResult> {
  const [sha256Res, pbkdf2Res] = await Promise.all([
    computeSHA256(password),
    computePBKDF2(password, saltHex, iterations),
  ]);

  const formattedStorageRecord = `$pbkdf2-sha256$i=${iterations}$${saltHex}$${pbkdf2Res.hashHex}`;

  return {
    plainTextLength: password.length,
    sha256Hex: sha256Res.hashHex,
    sha256TimeMs: sha256Res.elapsedMs,
    saltHex,
    iterations,
    pbkdf2HashHex: pbkdf2Res.hashHex,
    pbkdf2TimeMs: pbkdf2Res.elapsedMs,
    formattedStorageRecord,
  };
}

/**
 * Verifies a candidate login password against a stored PBKDF2-HMAC-SHA256 salt + hash record.
 */
export async function verifyStoredPassword(
  candidatePassword: string,
  storedSaltHex: string,
  storedHashHex: string,
  iterations: number
): Promise<VerificationResult> {
  const { hashHex: computedHashHex, elapsedMs } = await computePBKDF2(
    candidatePassword,
    storedSaltHex,
    iterations
  );
  const verified = constantTimeHexEqual(computedHashHex, storedHashHex);

  return {
    verified,
    computedHashHex,
    expectedHashHex: storedHashHex,
    saltHex: storedSaltHex,
    iterations,
    elapsedMs,
  };
}
