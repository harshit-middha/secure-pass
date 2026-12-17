/**
 * Client-side Password Strength & Entropy Analysis Engine.
 * All analysis executes locally in memory. Passwords are never logged, stored, or transmitted.
 */

export type StrengthLevel = 'Weak' | 'Medium' | 'Strong' | 'Very Strong';

export interface PatternFinding {
  id: string;
  type: 'common' | 'sequence' | 'keyboard' | 'repeat' | 'date_suffix' | 'substitution';
  label: string;
  matchedSample: string;
  penaltyBits: number;
  severity: 'critical' | 'warning';
}

export interface CrackTimeEstimates {
  onlineThrottled: string;     // 100 guesses / sec
  offlineFastHashGpu: string;  // 10^10 guesses / sec (SHA-256 / single RTX 4090)
  offlineGpuCluster: string;   // 5 * 10^11 guesses / sec (Multi-GPU rig)
  offlinePbkdf2Salted: string; // 10^5 guesses / sec (PBKDF2-HMAC-SHA256 310k iterations)
}

export interface CharacterComposition {
  length: number;
  lowercaseCount: number;
  uppercaseCount: number;
  numberCount: number;
  symbolCount: number;
  uniqueChars: number;
  hasLowercase: boolean;
  hasUppercase: boolean;
  hasNumbers: boolean;
  hasSymbols: boolean;
  poolSize: number;
  diversityCount: number; // 0..4 character classes used
}

export interface PasswordAnalysisResult {
  isEmpty: boolean;
  composition: CharacterComposition;
  rawEntropyBits: number;
  effectiveEntropyBits: number;
  score: number; // 0..100
  strength: StrengthLevel;
  findings: PatternFinding[];
  suggestions: string[];
  crackTimes: CrackTimeEstimates;
}

// Top commonly breached passwords & base roots (lowercase)
const COMMON_PASSWORDS = new Set([
  '123456', 'password', '123456789', '12345', '12345678', 'qwerty', '1234567',
  '111111', '1234567890', '123123', 'abc123', '1234', 'password1', 'iloveyou',
  '1q2w3e4r', '000000', 'qwerty123', 'zaq12wsx', 'dragon', 'sunshine',
  'princess', 'letmein', '654321', 'monkey', '27653', '1qaz2wsx', '123321',
  'qwertyuiop', 'superman', 'asdfghjkl', 'welcome', 'admin', 'admin123',
  'password123', 'passw0rd', 'p@ssw0rd', 'p@ssword', 'trustno1', 'baseball',
  'football', 'master', 'shadow', 'ashley', 'bailey', 'michael', 'charlie',
  'donald', 'mustang', 'access', 'flower', 'whatever', 'freedom', 'secret',
  'summer', 'winter', 'spring', 'autumn', 'security', 'cyber', 'hacker',
  'root', 'toor', 'guest', 'test', 'demo', 'changeme', 'default', 'login',
  'starwars', 'batman', 'pokemon', 'naruto', 'matrix', 'computer', 'internet'
]);

// Common dictionary roots that weaken passwords when combined with simple numbers
const COMMON_DICTIONARY_ROOTS = [
  'password', 'pass', 'admin', 'welcome', 'qwerty', 'letmein', 'dragon',
  'monkey', 'sunshine', 'master', 'shadow', 'superman', 'batman', 'football',
  'baseball', 'iloveyou', 'secret', 'secure', 'login', 'access', 'trustno',
  'freedom', 'princess', 'charlie', 'michael', 'jessica', 'andrew', 'daniel',
  'user', 'system', 'server', 'account', 'company', 'india', 'college', 'student'
];

const KEYBOARD_ROWS = [
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  '1234567890',
  '1qaz2wsx3edc4rfv',
  'qazwsxedcrfvtgbyhnujmikolp'
];

const ALPHA_FORWARD = 'abcdefghijklmnopqrstuvwxyz';
const DIGITS_FORWARD = '01234567890';

/**
 * Normalizes common leet-speak substitutions so `P@ssw0rd123` is recognized as `password123`.
 */
export function normalizeLeetSpeak(input: string): string {
  return input
    .toLowerCase()
    .replace(/@/g, 'a')
    .replace(/4/g, 'a')
    .replace(/0/g, 'o')
    .replace(/!/g, 'i')
    .replace(/1/g, 'i')
    .replace(/\$/g, 's')
    .replace(/5/g, 's')
    .replace(/3/g, 'e')
    .replace(/7/g, 't');
}

/**
 * Formats seconds into a clear human-readable duration string.
 */
export function formatDurationSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds > 3.154e20) {
    return '> 1 Trillion Years';
  }
  if (seconds < 0.001) {
    return 'Instant (< 1 ms)';
  }
  if (seconds < 1) {
    return `${Math.max(1, Math.round(seconds * 1000))} ms`;
  }
  if (seconds < 60) {
    return `${Math.round(seconds)} seconds`;
  }
  const minutes = seconds / 60;
  if (minutes < 60) {
    return `${Math.round(minutes)} minutes`;
  }
  const hours = minutes / 60;
  if (hours < 24) {
    return `${Math.round(hours)} hours`;
  }
  const days = hours / 24;
  if (days < 365) {
    return `${Math.round(days)} days`;
  }
  const years = days / 365.25;
  if (years < 1000) {
    return `${Math.round(years)} years`;
  }
  if (years < 1e6) {
    return `${(years / 1e3).toFixed(1)}k years`;
  }
  if (years < 1e9) {
    return `${(years / 1e6).toFixed(1)}M years`;
  }
  if (years < 1e12) {
    return `${(years / 1e9).toFixed(1)}B years`;
  }
  return '> 1 Trillion Years';
}

/**
 * Detects sequential runs (e.g., 123456, abcdef, 654321) of length >= 3.
 */
function findSequentialPatterns(password: string): string[] {
  const lower = password.toLowerCase();
  const matches: string[] = [];

  for (let i = 0; i <= lower.length - 3; i++) {
    let seqLen = 1;
    for (let j = i + 1; j < lower.length; j++) {
      const prev = lower[j - 1];
      const curr = lower[j];
      const alphaDiff = ALPHA_FORWARD.indexOf(curr) - ALPHA_FORWARD.indexOf(prev);
      const isAlphaPair = ALPHA_FORWARD.includes(prev) && ALPHA_FORWARD.includes(curr);
      const digitDiff = DIGITS_FORWARD.indexOf(curr) - DIGITS_FORWARD.indexOf(prev);
      const isDigitPair = DIGITS_FORWARD.includes(prev) && DIGITS_FORWARD.includes(curr);

      if ((isAlphaPair && Math.abs(alphaDiff) === 1) || (isDigitPair && Math.abs(digitDiff) === 1)) {
        // Ensure consistent direction
        if (seqLen === 1) {
          seqLen++;
        } else {
          const prevPrev = lower[j - 2];
          const prevAlphaDiff = ALPHA_FORWARD.indexOf(prev) - ALPHA_FORWARD.indexOf(prevPrev);
          const prevDigitDiff = DIGITS_FORWARD.indexOf(prev) - DIGITS_FORWARD.indexOf(prevPrev);
          if (
            (isAlphaPair && alphaDiff === prevAlphaDiff) ||
            (isDigitPair && digitDiff === prevDigitDiff)
          ) {
            seqLen++;
          } else {
            break;
          }
        }
      } else {
        break;
      }
    }

    if (seqLen >= 3) {
      const candidate = password.slice(i, i + seqLen);
      if (!matches.includes(candidate)) {
        matches.push(candidate);
      }
      i += seqLen - 1;
    }
  }

  return matches;
}

/**
 * Detects spatial keyboard walks of length >= 4 (e.g. qwerty, asdf, zxcv, 1qaz2wsx).
 */
function findKeyboardWalks(password: string): string[] {
  const lower = password.toLowerCase();
  const matches: string[] = [];

  for (const row of KEYBOARD_ROWS) {
    const revRow = row.split('').reverse().join('');
    for (let len = Math.min(lower.length, row.length); len >= 4; len--) {
      for (let i = 0; i <= lower.length - len; i++) {
        const sub = lower.slice(i, i + len);
        if (row.includes(sub) || revRow.includes(sub)) {
          const rawSub = password.slice(i, i + len);
          const alreadyCovered = matches.some((m) => m.toLowerCase().includes(sub));
          if (!alreadyCovered) {
            matches.push(rawSub);
          }
        }
      }
    }
  }

  return matches;
}

/**
 * Analyzes a password and returns composition metrics, bit entropy, pattern findings,
 * strength rating, time-to-crack estimates, and targeted remediation advice.
 */
export function analyzePassword(password: string): PasswordAnalysisResult {
  if (!password || password.length === 0) {
    return {
      isEmpty: true,
      composition: {
        length: 0,
        lowercaseCount: 0,
        uppercaseCount: 0,
        numberCount: 0,
        symbolCount: 0,
        uniqueChars: 0,
        hasLowercase: false,
        hasUppercase: false,
        hasNumbers: false,
        hasSymbols: false,
        poolSize: 0,
        diversityCount: 0,
      },
      rawEntropyBits: 0,
      effectiveEntropyBits: 0,
      score: 0,
      strength: 'Weak',
      findings: [],
      suggestions: [
        'Enter a password above to analyze its character diversity, entropy, and pattern vulnerabilities.'
      ],
      crackTimes: {
        onlineThrottled: 'Instant (< 1 ms)',
        offlineFastHashGpu: 'Instant (< 1 ms)',
        offlineGpuCluster: 'Instant (< 1 ms)',
        offlinePbkdf2Salted: 'Instant (< 1 ms)',
      },
    };
  }

  const length = password.length;
  let lowercaseCount = 0;
  let uppercaseCount = 0;
  let numberCount = 0;
  let symbolCount = 0;

  for (const ch of password) {
    if (ch >= 'a' && ch <= 'z') {
      lowercaseCount++;
    } else if (ch >= 'A' && ch <= 'Z') {
      uppercaseCount++;
    } else if (ch >= '0' && ch <= '9') {
      numberCount++;
    } else {
      symbolCount++;
    }
  }

  const hasLowercase = lowercaseCount > 0;
  const hasUppercase = uppercaseCount > 0;
  const hasNumbers = numberCount > 0;
  const hasSymbols = symbolCount > 0;

  let poolSize = 0;
  if (hasLowercase) poolSize += 26;
  if (hasUppercase) poolSize += 26;
  if (hasNumbers) poolSize += 10;
  if (hasSymbols) poolSize += 32;

  const diversityCount =
    (hasLowercase ? 1 : 0) +
    (hasUppercase ? 1 : 0) +
    (hasNumbers ? 1 : 0) +
    (hasSymbols ? 1 : 0);

  const uniqueChars = new Set(password.split('')).size;

  // Raw theoretical entropy: L * log2(R)
  const rawEntropyBits = poolSize > 0 ? Math.round(length * Math.log2(poolSize) * 10) / 10 : 0;

  const findings: PatternFinding[] = [];
  let totalPenaltyBits = 0;

  const lower = password.toLowerCase();
  const normalizedLeet = normalizeLeetSpeak(password);

  // 1. Exact common password check
  if (COMMON_PASSWORDS.has(lower) || COMMON_PASSWORDS.has(normalizedLeet)) {
    findings.push({
      id: 'exact-common',
      type: 'common',
      label: 'Known Breached / Top Dictionary Password',
      matchedSample: password,
      penaltyBits: Math.max(20, rawEntropyBits - 6),
      severity: 'critical',
    });
    totalPenaltyBits += Math.max(20, rawEntropyBits - 6);
  } else {
    // 2. Check dictionary root substrings (e.g., Password123, Admin2025!)
    for (const root of COMMON_DICTIONARY_ROOTS) {
      if (lower.includes(root) || normalizedLeet.includes(root)) {
        const penalty = Math.round(root.length * 3.8);
        findings.push({
          id: `dict-root-${root}`,
          type: 'common',
          label: `Predictable Dictionary Word ("${root}")`,
          matchedSample: root,
          penaltyBits: penalty,
          severity: 'critical',
        });
        totalPenaltyBits += penalty;
        break;
      }
    }
  }

  // 3. Sequential characters check (e.g., 123456, 123, abcdef)
  const sequences = findSequentialPatterns(password);
  for (const seq of sequences) {
    const penalty = Math.round(seq.length * 3.4);
    findings.push({
      id: `seq-${seq}`,
      type: 'sequence',
      label: `Sequential Pattern ("${seq}")`,
      matchedSample: seq,
      penaltyBits: penalty,
      severity: seq.length >= 4 ? 'critical' : 'warning',
    });
    totalPenaltyBits += penalty;
  }

  // 4. Keyboard walk check (e.g., qwerty, asdf, 1qaz2wsx)
  const walks = findKeyboardWalks(password);
  for (const walk of walks) {
    // Avoid duplicating pure numeric sequence already reported
    if (sequences.some((s) => s.toLowerCase() === walk.toLowerCase())) {
      continue;
    }
    const penalty = Math.round(walk.length * 3.5);
    findings.push({
      id: `walk-${walk}`,
      type: 'keyboard',
      label: `Keyboard Spatial Walk ("${walk}")`,
      matchedSample: walk,
      penaltyBits: penalty,
      severity: 'critical',
    });
    totalPenaltyBits += penalty;
  }

  // 5. Repeated character runs (e.g., aaaa, 1111)
  const repeatMatch = password.match(/(.)\1{2,}/g);
  if (repeatMatch) {
    for (const rep of repeatMatch) {
      const penalty = Math.round((rep.length - 1) * 4);
      findings.push({
        id: `rep-${rep}`,
        type: 'repeat',
        label: `Repeated Character Run ("${rep}")`,
        matchedSample: rep,
        penaltyBits: penalty,
        severity: 'warning',
      });
      totalPenaltyBits += penalty;
    }
  }

  // 6. Common year or trailing digits pattern (e.g., 1998, 2024, 2025, 2026)
  const yearMatch = password.match(/(19[5-9]\d|20[0-3]\d)/);
  if (yearMatch) {
    findings.push({
      id: `year-${yearMatch[0]}`,
      type: 'date_suffix',
      label: `Predictable Year / Date Pattern ("${yearMatch[0]}")`,
      matchedSample: yearMatch[0],
      penaltyBits: 10,
      severity: 'warning',
    });
    totalPenaltyBits += 10;
  }

  // Penalize low unique-character ratio even if not contiguous
  const uniquenessRatio = uniqueChars / length;
  if (length >= 6 && uniquenessRatio < 0.6) {
    totalPenaltyBits += Math.round((1 - uniquenessRatio) * rawEntropyBits * 0.45);
  }

  // Compute effective entropy
  let effectiveEntropyBits = Math.max(4, Math.round((rawEntropyBits - totalPenaltyBits) * 10) / 10);
  if (COMMON_PASSWORDS.has(lower)) {
    effectiveEntropyBits = Math.min(effectiveEntropyBits, 8);
  }

  // Determine strength level & 0..100 score
  let strength: StrengthLevel = 'Weak';
  if (effectiveEntropyBits >= 80 && length >= 14 && diversityCount >= 3 && findings.filter(f => f.severity === 'critical').length === 0) {
    strength = 'Very Strong';
  } else if (effectiveEntropyBits >= 58 && length >= 11 && diversityCount >= 3 && !COMMON_PASSWORDS.has(lower)) {
    strength = 'Strong';
  } else if (effectiveEntropyBits >= 38 && length >= 8 && diversityCount >= 2 && !COMMON_PASSWORDS.has(lower)) {
    strength = 'Medium';
  } else {
    strength = 'Weak';
  }

  const score = Math.min(100, Math.max(4, Math.round((effectiveEntropyBits / 95) * 100)));

  // Expected guesses = 0.5 * 2^(effectiveEntropyBits)
  const averageGuesses = 0.5 * Math.pow(2, effectiveEntropyBits);
  const crackTimes: CrackTimeEstimates = {
    onlineThrottled: formatDurationSeconds(averageGuesses / 100),
    offlinePbkdf2Salted: formatDurationSeconds(averageGuesses / 1e5),
    offlineFastHashGpu: formatDurationSeconds(averageGuesses / 1e10),
    offlineGpuCluster: formatDurationSeconds(averageGuesses / 5e11),
  };

  // Build specific suggestions
  const suggestions: string[] = [];
  if (length < 12) {
    suggestions.push(`Increase password length from ${length} to at least 14–16 characters (each extra character multiplies crack difficulty exponentially).`);
  } else if (length < 16) {
    suggestions.push('Consider extending length to 16+ characters for long-term resilience against multi-GPU cracking clusters.');
  }

  if (!hasUppercase) {
    suggestions.push('Add uppercase letters (A–Z) to expand the character pool by +26 possibilities per position.');
  }
  if (!hasLowercase) {
    suggestions.push('Add lowercase letters (a–z) to expand the character pool by +26 possibilities per position.');
  }
  if (!hasNumbers) {
    suggestions.push('Include numeric digits (0–9) interspersed within the password rather than only at the end.');
  }
  if (!hasSymbols) {
    suggestions.push('Include special symbols (e.g., !@#$%^&*-_+=) to expand the search space to 94 printable ASCII characters.');
  }

  for (const finding of findings) {
    if (finding.type === 'common') {
      suggestions.push(`Remove common dictionary word "${finding.matchedSample}"—crackers test millions of dictionary variations and leet-speak substitutions first.`);
    } else if (finding.type === 'sequence') {
      suggestions.push(`Break up the sequential pattern "${finding.matchedSample}" with non-adjacent characters and symbols.`);
    } else if (finding.type === 'keyboard') {
      suggestions.push(`Avoid adjacent keyboard walks like "${finding.matchedSample}" which are included in standard rule-based cracking wordlists.`);
    } else if (finding.type === 'repeat') {
      suggestions.push(`Replace repeated characters "${finding.matchedSample}" with distinct random characters.`);
    } else if (finding.type === 'date_suffix') {
      suggestions.push(`Avoid calendar years like "${finding.matchedSample}"—attackers routinely append 1950–2030 to dictionary words.`);
    }
  }

  if (suggestions.length === 0) {
    suggestions.push('Excellent cryptographic entropy and character diversity. Store this credential in a password manager and never reuse it across sites.');
  }

  return {
    isEmpty: false,
    composition: {
      length,
      lowercaseCount,
      uppercaseCount,
      numberCount,
      symbolCount,
      uniqueChars,
      hasLowercase,
      hasUppercase,
      hasNumbers,
      hasSymbols,
      poolSize,
      diversityCount,
    },
    rawEntropyBits,
    effectiveEntropyBits,
    score,
    strength,
    findings,
    suggestions,
    crackTimes,
  };
}
