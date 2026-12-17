import React, { useState } from 'react';
import {
  Cpu,
  BookOpen,
  Repeat,
  AlertOctagon,
  GlobeLock,
  TrendingUp,
  Calculator,
  ShieldAlert,
} from 'lucide-react';
import { formatDurationSeconds } from '../utils/passwordAnalyzer';

interface AttackTopic {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  mechanism: string;
  realWorldImpact: string;
  exampleVector: string;
  countermeasure: string;
}

const ATTACK_TOPICS: AttackTopic[] = [
  {
    id: 'brute-force',
    number: '01',
    title: 'Brute-Force Attacks',
    subtitle: 'Exhaustive Keyspace Enumeration (R^L)',
    mechanism:
      'An attacker systematically generates and tests every mathematically possible character combination from a character pool (R) up to length (L). Modern GPU clusters and ASICs can compute hundreds of billions of unsalted hashes per second.',
    realWorldImpact:
      'An 8-character lowercase password has only 26^8 ≈ 208.8 billion combinations—crackable in under 21 seconds on a single modern GPU if hashed with an unsalted fast algorithm.',
    exampleVector:
      'aaaaa → aaaab → aaaac ... testing all 94^8 combinations using Hashcat mask mode (?a?a?a?a?a?a?a?a).',
    countermeasure:
      'Increase password length to 16+ characters (expanding keyspace past 2^96) and enforce slow key derivation functions like PBKDF2-HMAC-SHA256 or Argon2id.',
  },
  {
    id: 'dictionary',
    number: '02',
    title: 'Dictionary & Rule-Based Attacks',
    subtitle: 'Exploiting Human Predictability & Leet-Speak',
    mechanism:
      'Instead of testing random strings, crackers load curated wordlists of millions of real words, names, and previously leaked passwords (such as RockYou2024), applying automated transformation rules like capitalizing the first letter, appending years, or swapping a→@ and o→0.',
    realWorldImpact:
      'Passwords that look complex to humans—like "P@ssw0rd2026!" or "Welcome#123"—fall in milliseconds because rule engines test common word+number+symbol mutations first.',
    exampleVector:
      'Base word "dragon" + Rule [Capitalize + AppendYear + Symbol] → "Dragon2025!" tested in the first 50,000 guesses.',
    countermeasure:
      'Use genuinely random character strings generated via a CSPRNG or multi-word random passphrases (4+ unrelated diceware words) rather than modified single dictionary words.',
  },
  {
    id: 'credential-stuffing',
    number: '03',
    title: 'Credential Stuffing',
    subtitle: 'Automated Replay of Breached Username/Password Pairs',
    mechanism:
      'When a third-party website suffers a database breach, attackers take millions of leaked (email, password) pairs and use headless browser botnets and residential proxies to automatically attempt logins across banking, cloud, e-commerce, and email platforms.',
    realWorldImpact:
      'Even a 20-character high-entropy password offers zero protection on Site B if that exact same password was leaked in plain text or weakly hashed on Site A.',
    exampleVector:
      'Leaked dump (student@university.edu : CyberStar#99) replayed against GitHub, AWS, and PayPal login APIs.',
    countermeasure:
      'Maintain strictly unique passwords per domain using a password manager, combined with Multi-Factor Authentication (MFA).',
  },
  {
    id: 'password-reuse',
    number: '04',
    title: 'Password Reuse & Lateral Compromise',
    subtitle: 'The Single-Point-of-Failure Domino Effect',
    mechanism:
      'Users frequently reuse one primary password—or minor predictable variations of it (e.g., "MySecret_FB", "MySecret_Gmail")—across dozens of accounts. Once an attacker compromises the weakest service in the chain, they pivot laterally across the victim’s digital identity.',
    realWorldImpact:
      'Compromise of a low-security hobby forum leads directly to primary email takeover, password reset interception, and financial account compromise.',
    exampleVector:
      'Attacker cracks weak MD5 hash from an old gaming forum → logs into victim’s primary email → triggers password resets for banking accounts.',
    countermeasure:
      'Never reuse passwords or algorithmic root patterns across accounts. Treat every service as potentially breachable.',
  },
  {
    id: 'phishing',
    number: '05',
    title: 'Phishing & Adversary-in-the-Middle (AitM)',
    subtitle: 'Social Engineering & Deceptive Credential Harvesting',
    mechanism:
      'Attackers bypass cryptographic strength entirely by tricking users into typing their password into a counterfeit login portal (e.g., using homograph domains like micr0soft-login.com) or reverse-proxy AitM frameworks that intercept session tokens in real time.',
    realWorldImpact:
      'Even a 64-character random password can be stolen in a single second if the user manually pastes it into a spoofed login form.',
    exampleVector:
      'Urgent security alert email linking to a pixel-perfect clone of an enterprise SSO portal.',
    countermeasure:
      'Rely on a password manager’s strict origin-matching auto-fill (which refuses to fill credentials on lookalike domains) and adopt FIDO2/WebAuthn hardware passkeys.',
  },
  {
    id: 'length-vs-complexity',
    number: '06',
    title: 'Why Long & Unique Passwords Matter',
    subtitle: 'Exponential Math: Length Is the Exponent (R^L)',
    mechanism:
      'In the search space equation S = R^L, character pool size (R) is the base, while password length (L) is the exponent. Adding 1 extra character from a 94-character ASCII pool multiplies the total search space by 94× (+6.55 bits of entropy per character).',
    realWorldImpact:
      'Expanding an 8-character password (94^8 ≈ 6.1 × 10^15) to 16 characters (94^16 ≈ 3.7 × 10^31) increases brute-force difficulty by 6,095,689,385,410,816 times.',
    exampleVector:
      '8 chars @ 94 pool = 52.4 bits (cracked in ~5 mins on GPU rig) vs 16 chars @ 94 pool = 104.9 bits (> 1 Trillion Years).',
    countermeasure:
      'Prioritize length (16+ random characters or 20+ character passphrases) alongside full character class diversity.',
  },
];

export const SecurityEducationSection: React.FC = () => {
  const [selectedLength, setSelectedLength] = useState(14);
  const [selectedPool, setSelectedPool] = useState(94);

  const entropyBits = Math.round(selectedLength * Math.log2(selectedPool) * 10) / 10;
  const gpuCrackSeconds = (0.5 * Math.pow(2, entropyBits)) / 1e10; // 10B guesses/sec
  const pbkdf2CrackSeconds = (0.5 * Math.pow(2, entropyBits)) / 1e5; // 100k guesses/sec

  return (
    <section aria-labelledby="education-heading" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <p className="text-xs font-mono text-sky-400 tracking-wide mb-1">
            04 · THREAT INTELLIGENCE & CRYPTOGRAPHIC MATHEMATICS
          </p>
          <h2 id="education-heading" className="text-2xl font-bold text-slate-100 tracking-tight">
            Password Security & Attack Vector Encyclopedia
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Understand how modern adversaries compromise credentials—from GPU-accelerated brute-force and rule-based dictionary attacks to credential stuffing and phishing.
          </p>
        </div>
      </div>

      {/* Interactive Mathematical Keyspace & Length Explorer */}
      <div className="bg-[#0D1322] border border-emerald-500/35 rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-start gap-3">
            <Calculator className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Interactive Keyspace & Exponential Length Explorer (S = R^L)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Adjust password length (L) and character set radix (R) to see why length dominates brute-force resistance.
              </p>
            </div>
          </div>
          <div className="text-xs font-mono text-emerald-400 shrink-0">
            Formula: E = L × log₂(R) bits
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label htmlFor="edu-length-slider" className="font-medium text-slate-200">
                  Password Length (L)
                </label>
                <span className="font-mono font-bold text-emerald-400 tabular-nums">
                  {selectedLength} characters
                </span>
              </div>
              <input
                id="edu-length-slider"
                type="range"
                min={4}
                max={32}
                value={selectedLength}
                onChange={(e) => setSelectedLength(parseInt(e.target.value, 10))}
                className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
              />
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-200">
                Character Pool Radix (R)
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { label: 'Digits (10)', radix: 10 },
                  { label: 'Lower (26)', radix: 26 },
                  { label: 'Alphanum (62)', radix: 62 },
                  { label: 'Full ASCII (94)', radix: 94 },
                ].map((pool) => (
                  <button
                    key={pool.radix}
                    type="button"
                    onClick={() => setSelectedPool(pool.radix)}
                    className={`py-2 px-2.5 text-xs font-mono rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                      selectedPool === pool.radix
                        ? 'bg-sky-500/20 border-sky-400/50 text-sky-300 font-semibold'
                        : 'bg-[#070B14] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {pool.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-[#070B14] border border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-400">Information Entropy</div>
              <div className="text-xl font-mono font-bold text-emerald-400 mt-1 tabular-nums">
                {entropyBits} bits
              </div>
              <div className="text-xs font-mono text-slate-500 mt-1">
                Keyspace: {selectedPool}^{selectedLength}
              </div>
            </div>

            <div className="bg-[#070B14] border border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-400">Fast Hash (10B/sec GPU)</div>
              <div className="text-sm font-mono font-bold text-amber-300 mt-1.5 tabular-nums">
                {formatDurationSeconds(gpuCrackSeconds)}
              </div>
              <div className="text-xs text-slate-500 mt-1">Unsalted SHA-256</div>
            </div>

            <div className="bg-[#070B14] border border-slate-800 rounded-lg p-4">
              <div className="text-xs text-slate-400">Salted PBKDF2 (100k/sec)</div>
              <div className="text-sm font-mono font-bold text-sky-300 mt-1.5 tabular-nums">
                {formatDurationSeconds(pbkdf2CrackSeconds)}
              </div>
              <div className="text-xs text-slate-500 mt-1">310,000 iterations</div>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Core Educational Modules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {ATTACK_TOPICS.map((topic) => (
          <article
            key={topic.id}
            className="bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div>
                  <span className="text-xs font-mono text-emerald-400">
                    MODULE {topic.number}
                  </span>
                  <h3 className="text-lg font-bold text-slate-100 mt-0.5">
                    {topic.title}
                  </h3>
                  <p className="text-xs text-sky-400 font-mono">{topic.subtitle}</p>
                </div>
                {topic.id === 'brute-force' && <Cpu className="w-5 h-5 text-slate-400 shrink-0" />}
                {topic.id === 'dictionary' && <BookOpen className="w-5 h-5 text-slate-400 shrink-0" />}
                {topic.id === 'credential-stuffing' && <AlertOctagon className="w-5 h-5 text-slate-400 shrink-0" />}
                {topic.id === 'password-reuse' && <Repeat className="w-5 h-5 text-slate-400 shrink-0" />}
                {topic.id === 'phishing' && <GlobeLock className="w-5 h-5 text-slate-400 shrink-0" />}
                {topic.id === 'length-vs-complexity' && <TrendingUp className="w-5 h-5 text-slate-400 shrink-0" />}
              </div>

              <div className="space-y-2 text-sm text-slate-300 leading-relaxed">
                <p>{topic.mechanism}</p>
                <p className="text-xs text-slate-400">{topic.realWorldImpact}</p>
              </div>

              <div className="bg-[#070B14] border border-slate-800/90 rounded-lg p-3 space-y-1">
                <div className="text-xs font-mono text-rose-400 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                  <span>Attack Pattern Example:</span>
                </div>
                <div className="text-xs font-mono text-slate-300 leading-relaxed">
                  {topic.exampleVector}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 text-xs">
              <span className="font-semibold text-emerald-400">Defensive Countermeasure: </span>
              <span className="text-slate-300">{topic.countermeasure}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
