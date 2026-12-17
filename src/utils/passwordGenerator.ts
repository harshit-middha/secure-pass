/**
 * Cryptographically Secure Random Password & Passphrase Generator.
 * Uses Web Crypto API (crypto.getRandomValues) with rejection sampling to eliminate modulo bias.
 */

import { analyzePassword, PasswordAnalysisResult } from './passwordAnalyzer';

export interface GeneratorOptions {
  length: number;              // 8..64
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
  excludeConfusing: boolean;   // Excludes O, 0, I, l, 1
  count: number;               // Number of passwords to generate (1..10)
}

export interface GeneratedPasswordItem {
  id: string;
  password: string;
  analysis: PasswordAnalysisResult;
  createdAt: string;
}

const CHAR_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?',
};

const CONFUSING_CHARS = new Set(['O', '0', 'I', 'l', '1']);

/**
 * Returns a cryptographically secure random integer in [0, maxExclusive)
 * using rejection sampling to prevent modulo bias.
 */
export function getSecureRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 0 || !Number.isInteger(maxExclusive)) {
    throw new Error('maxExclusive must be a positive integer');
  }
  if (maxExclusive === 1) return 0;

  const array = new Uint32Array(1);
  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - (maxUint32 % maxExclusive);

  while (true) {
    globalThis.crypto.getRandomValues(array);
    const val = array[0];
    if (val < limit) {
      return val % maxExclusive;
    }
  }
}

/**
 * Filters out visually ambiguous characters (O, 0, I, l, 1) when enabled.
 */
function filterCharset(chars: string, excludeConfusing: boolean): string {
  if (!excludeConfusing) return chars;
  return chars
    .split('')
    .filter((c) => !CONFUSING_CHARS.has(c))
    .join('');
}

/**
 * Generates a single cryptographically secure password satisfying all selected options.
 * Guarantees at least one character from each enabled character class.
 */
export function generateSinglePassword(options: Omit<GeneratorOptions, 'count'>): string {
  const clampedLength = Math.min(64, Math.max(8, Math.round(options.length)));

  const activeSets: string[] = [];
  if (options.includeUppercase) {
    const set = filterCharset(CHAR_SETS.uppercase, options.excludeConfusing);
    if (set.length > 0) activeSets.push(set);
  }
  if (options.includeLowercase) {
    const set = filterCharset(CHAR_SETS.lowercase, options.excludeConfusing);
    if (set.length > 0) activeSets.push(set);
  }
  if (options.includeNumbers) {
    const set = filterCharset(CHAR_SETS.numbers, options.excludeConfusing);
    if (set.length > 0) activeSets.push(set);
  }
  if (options.includeSymbols) {
    const set = filterCharset(CHAR_SETS.symbols, options.excludeConfusing);
    if (set.length > 0) activeSets.push(set);
  }

  if (activeSets.length === 0) {
    throw new Error('At least one character type must be selected.');
  }

  const combinedPool = activeSets.join('');
  const passwordChars: string[] = [];

  // 1. Guarantee at least one character from every active set
  for (const set of activeSets) {
    const idx = getSecureRandomInt(set.length);
    passwordChars.push(set[idx]);
  }

  // 2. Fill remaining length from combined pool
  for (let i = passwordChars.length; i < clampedLength; i++) {
    const idx = getSecureRandomInt(combinedPool.length);
    passwordChars.push(combinedPool[idx]);
  }

  // 3. Cryptographic Fisher-Yates shuffle so guaranteed chars aren't in predictable front positions
  for (let i = passwordChars.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    const temp = passwordChars[i];
    passwordChars[i] = passwordChars[j];
    passwordChars[j] = temp;
  }

  return passwordChars.join('');
}

/**
 * Generates a batch of cryptographically secure passwords and computes their strength & entropy.
 */
export function generatePasswordBatch(options: GeneratorOptions): GeneratedPasswordItem[] {
  const count = Math.min(10, Math.max(1, Math.round(options.count)));
  const items: GeneratedPasswordItem[] = [];
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  for (let i = 0; i < count; i++) {
    const password = generateSinglePassword(options);
    const analysis = analyzePassword(password);
    items.push({
      id: `pw-${Date.now()}-${i}-${getSecureRandomInt(100000)}`,
      password,
      analysis,
      createdAt: timestamp,
    });
  }

  return items;
}
