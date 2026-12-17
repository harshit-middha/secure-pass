import React, { useState } from 'react';
import {
  Eye,
  EyeOff,
  ShieldAlert,
  ShieldCheck,
  Shield,
  Copy,
  Check,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Cpu,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { analyzePassword, PasswordAnalysisResult, StrengthLevel } from '../utils/passwordAnalyzer';

interface PasswordCheckerSectionProps {
  password: string;
  onPasswordChange: (newPassword: string) => void;
  onSendToStorageLab: (password: string) => void;
}

const PRESET_EXAMPLES = [
  { label: 'Sequential (123456)', value: '123456' },
  { label: 'Keyboard Walk (qwerty)', value: 'qwerty' },
  { label: 'Common Pattern (Password123)', value: 'Password123' },
  { label: 'Leet Substitution (P@ssw0rd2026)', value: 'P@ssw0rd2026' },
  { label: 'Moderate (BlueSky#49)', value: 'BlueSky#49' },
  { label: 'High Entropy (K9#mP2$vL8@nQ5!xR4)', value: 'K9#mP2$vL8@nQ5!xR4' },
];

function getStrengthTheme(strength: StrengthLevel, isEmpty: boolean) {
  if (isEmpty) {
    return {
      badgeText: 'Awaiting Input',
      colorClass: 'text-slate-400',
      borderClass: 'border-slate-800',
      bgClass: 'bg-slate-900/60',
      barColor: 'bg-slate-700',
      activeSegments: 0,
    };
  }
  switch (strength) {
    case 'Weak':
      return {
        badgeText: 'Weak',
        colorClass: 'text-rose-400',
        borderClass: 'border-rose-500/40',
        bgClass: 'bg-rose-950/20',
        barColor: 'bg-rose-500',
        activeSegments: 1,
      };
    case 'Medium':
      return {
        badgeText: 'Medium',
        colorClass: 'text-amber-400',
        borderClass: 'border-amber-500/40',
        bgClass: 'bg-amber-950/20',
        barColor: 'bg-amber-400',
        activeSegments: 2,
      };
    case 'Strong':
      return {
        badgeText: 'Strong',
        colorClass: 'text-sky-400',
        borderClass: 'border-sky-500/40',
        bgClass: 'bg-sky-950/20',
        barColor: 'bg-sky-400',
        activeSegments: 3,
      };
    case 'Very Strong':
      return {
        badgeText: 'Very Strong',
        colorClass: 'text-emerald-400',
        borderClass: 'border-emerald-500/40',
        bgClass: 'bg-emerald-950/20',
        barColor: 'bg-emerald-400',
        activeSegments: 4,
      };
  }
}

export const PasswordCheckerSection: React.FC<PasswordCheckerSectionProps> = ({
  password,
  onPasswordChange,
  onSendToStorageLab,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const analysis: PasswordAnalysisResult = analyzePassword(password);
  const theme = getStrengthTheme(analysis.strength, analysis.isEmpty);

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback copy
      const el = document.createElement('textarea');
      el.value = password;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section aria-labelledby="checker-heading" className="space-y-6">
      {/* Header & Local Privacy Notice */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <p className="text-xs font-mono text-emerald-400 tracking-wide mb-1">
            01 · REAL-TIME ENTROPY & PATTERN DIAGNOSTICS
          </p>
          <h2 id="checker-heading" className="text-2xl font-bold text-slate-100 tracking-tight">
            Password Strength Analyzer
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Evaluate character diversity, information entropy in bits, and susceptibility to dictionary, sequential, and keyboard-walk attacks.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-400">
          <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>100% Client-Side Execution</span>
          <span aria-hidden="true">·</span>
          <span>Zero Network Transmission</span>
        </div>
      </div>

      {/* Main Input Card */}
      <div className="bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password-analyzer-input"
              className="text-sm font-medium text-slate-200"
            >
              Enter Password to Inspect
            </label>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              Length: <strong className="text-slate-200">{analysis.composition.length}</strong> chars
            </span>
          </div>

          <div className="relative flex items-center">
            <input
              id="password-analyzer-input"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="Type or paste a password to analyze..."
              autoComplete="off"
              spellCheck={false}
              className="w-full bg-[#070B14] border border-slate-700/80 focus:border-emerald-400 focus:outline-none rounded-lg pl-4 pr-36 py-3.5 text-base font-mono text-slate-100 placeholder:text-slate-500 transition-colors"
            />
            <div className="absolute right-2 flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 rounded-md transition-colors"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                disabled={!password}
                aria-label="Copy analyzed password"
                className="p-2 text-slate-400 hover:text-emerald-400 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-800/80 rounded-md transition-colors"
                title="Copy password"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => onPasswordChange('')}
                disabled={!password}
                aria-label="Clear password input"
                className="p-2 text-slate-400 hover:text-rose-400 disabled:opacity-40 disabled:pointer-events-none hover:bg-slate-800/80 rounded-md transition-colors"
                title="Clear input"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Preset Test Vectors for Instant Benchmarking */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">
              Quick Benchmark Test Vectors (click to load):
            </span>
            {password && (
              <button
                type="button"
                onClick={() => onSendToStorageLab(password)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-400 hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Test in PBKDF2 Storage Lab</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESET_EXAMPLES.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => onPasswordChange(preset.value)}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  password === preset.value
                    ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300'
                    : 'bg-[#070B14] border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Strength Meter & Primary Entropy Telemetry */}
        <div className="pt-3 border-t border-slate-800/80 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              {analysis.isEmpty ? (
                <Shield className="w-6 h-6 text-slate-500" />
              ) : analysis.strength === 'Weak' || analysis.strength === 'Medium' ? (
                <ShieldAlert className={`w-6 h-6 ${theme.colorClass}`} />
              ) : (
                <ShieldCheck className={`w-6 h-6 ${theme.colorClass}`} />
              )}
              <div>
                <div className="text-xs text-slate-400">Overall Security Rating</div>
                <div className={`text-xl font-bold tracking-tight ${theme.colorClass}`}>
                  {theme.badgeText}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 text-right">
              <div>
                <div className="text-xs text-slate-400">Effective Entropy</div>
                <div className="text-lg font-mono font-bold text-slate-100 tabular-nums">
                  {analysis.effectiveEntropyBits} <span className="text-xs font-normal text-slate-400">bits</span>
                </div>
              </div>
              <div className="border-l border-slate-800 pl-6">
                <div className="text-xs text-slate-400">Theoretical Pool Entropy</div>
                <div className="text-lg font-mono font-semibold text-slate-300 tabular-nums">
                  {analysis.rawEntropyBits} <span className="text-xs font-normal text-slate-400">bits</span>
                </div>
              </div>
              <div className="border-l border-slate-800 pl-6">
                <div className="text-xs text-slate-400">Character Pool (R)</div>
                <div className="text-lg font-mono font-semibold text-sky-400 tabular-nums">
                  {analysis.composition.poolSize} <span className="text-xs font-normal text-slate-400">chars</span>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Segment Strength Bar */}
          <div
            className="grid grid-cols-4 gap-2"
            role="progressbar"
            aria-valuenow={analysis.score}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Password strength meter"
          >
            {[1, 2, 3, 4].map((segment) => (
              <div
                key={segment}
                className={`h-2.5 rounded-sm transition-colors duration-150 ${
                  segment <= theme.activeSegments ? theme.barColor : 'bg-slate-800/90'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
            <span>Weak (&lt;38 bits)</span>
            <span>Medium (38–57 bits)</span>
            <span>Strong (58–79 bits)</span>
            <span>Very Strong (80+ bits)</span>
          </div>
        </div>
      </div>

      {/* Character Composition & Crack-Time Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Character Composition Matrix (5 cols) */}
        <div className="lg:col-span-5 bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Character Composition & Diversity
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Active character sets expand the base radix R in E = L × log₂(R).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {[
              {
                label: 'Lowercase (a–z)',
                active: analysis.composition.hasLowercase,
                count: analysis.composition.lowercaseCount,
                poolBonus: '+26 pool',
              },
              {
                label: 'Uppercase (A–Z)',
                active: analysis.composition.hasUppercase,
                count: analysis.composition.uppercaseCount,
                poolBonus: '+26 pool',
              },
              {
                label: 'Numbers (0–9)',
                active: analysis.composition.hasNumbers,
                count: analysis.composition.numberCount,
                poolBonus: '+10 pool',
              },
              {
                label: 'Symbols (!@#$)',
                active: analysis.composition.hasSymbols,
                count: analysis.composition.symbolCount,
                poolBonus: '+32 pool',
              },
            ].map((item) => (
              <div
                key={item.label}
                className={`p-3.5 rounded-lg border transition-colors ${
                  item.active
                    ? 'bg-emerald-950/15 border-emerald-500/35 text-slate-100'
                    : 'bg-[#070B14] border-slate-800/80 text-slate-400'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-medium">{item.label}</span>
                  {item.active ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-slate-600 shrink-0" />
                  )}
                </div>
                <div className="flex items-baseline justify-between font-mono">
                  <span className="text-lg font-bold tabular-nums">
                    {item.count}
                  </span>
                  <span className="text-xs text-slate-400">{item.poolBonus}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-300 font-mono">
            <span>Unique Characters: {analysis.composition.uniqueChars} / {analysis.composition.length}</span>
            <span>Classes Active: {analysis.composition.diversityCount} / 4</span>
          </div>
        </div>

        {/* Estimated Time to Crack Benchmark (7 cols) */}
        <div className="lg:col-span-7 bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Brute-Force Crack Time Simulations
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Expected time to exhaust 50% of keyspace (2^{analysis.effectiveEntropyBits} / 2) across attacker capabilities.
              </p>
            </div>
            <Cpu className="w-5 h-5 text-sky-400 shrink-0" />
          </div>

          <div className="divide-y divide-slate-800/80 border border-slate-800/80 rounded-lg bg-[#070B14]">
            {[
              {
                scenario: 'Online Web Login (Rate-Limited)',
                rate: '100 guesses / sec',
                duration: analysis.crackTimes.onlineThrottled,
                desc: 'Throttled API endpoint with IP lockout protection',
              },
              {
                scenario: 'Offline Salted PBKDF2-HMAC-SHA256',
                rate: '100,000 guesses / sec',
                duration: analysis.crackTimes.offlinePbkdf2Salted,
                desc: 'Leaked database protected with 310,000 PBKDF2 iterations',
              },
              {
                scenario: 'Offline Unsalted Fast Hash (Single GPU)',
                rate: '10 Billion guesses / sec',
                duration: analysis.crackTimes.offlineFastHashGpu,
                desc: 'Raw SHA-256 / MD5 attacked on consumer RTX 4090 GPU',
              },
              {
                scenario: 'Dedicated Multi-GPU Cracking Rig',
                rate: '500 Billion guesses / sec',
                duration: analysis.crackTimes.offlineGpuCluster,
                desc: '8x High-Density GPU Cluster running Hashcat',
              },
            ].map((row) => (
              <div
                key={row.scenario}
                className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-medium text-slate-200">{row.scenario}</div>
                  <div className="text-xs text-slate-400">
                    {row.desc} · <span className="font-mono text-slate-300">{row.rate}</span>
                  </div>
                </div>
                <div className="text-sm font-mono font-semibold text-emerald-400 tabular-nums sm:text-right shrink-0">
                  {row.duration}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pattern Vulnerabilities & Remediation Suggestions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Detected Predictable Patterns */}
        <div className="bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Pattern & Vulnerability Detection
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Scans for sequential runs, keyboard walks, dictionary roots, and repeated tokens.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400 tabular-nums">
              {analysis.findings.length} {analysis.findings.length === 1 ? 'finding' : 'findings'}
            </span>
          </div>

          {analysis.isEmpty ? (
            <div className="bg-[#070B14] border border-slate-800/80 rounded-lg p-5 text-sm text-slate-400">
              No password entered yet. Enter a password or choose a benchmark preset above to run pattern diagnostics.
            </div>
          ) : analysis.findings.length === 0 ? (
            <div className="bg-emerald-950/15 border border-emerald-500/30 rounded-lg p-5 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-emerald-300">
                  No Predictable Patterns Detected
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  This password avoided common dictionary roots, keyboard walks (such as qwerty), and sequential runs (such as 123456).
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {analysis.findings.map((finding) => (
                <div
                  key={finding.id}
                  className="bg-[#070B14] border border-rose-500/35 rounded-lg p-3.5 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-medium text-slate-100">
                        {finding.label}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 font-mono">
                        Matched token: <span className="text-rose-300">&quot;{finding.matchedSample}&quot;</span>
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-semibold text-rose-400 whitespace-nowrap shrink-0 tabular-nums">
                    -{finding.penaltyBits} bits
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Specific Actionable Suggestions */}
        <div className="bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 space-y-4">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              Targeted Hardening Recommendations
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Actionable steps to increase effective entropy and eliminate structural weaknesses.
            </p>
          </div>

          <ul className="space-y-2.5">
            {analysis.suggestions.map((suggestion, index) => (
              <li
                key={index}
                className="bg-[#070B14] border border-slate-800/80 rounded-lg p-3.5 flex items-start gap-3 text-sm text-slate-200"
              >
                <span className="font-mono text-xs font-bold text-emerald-400 mt-0.5 tabular-nums">
                  0{index + 1}.
                </span>
                <span className="leading-relaxed">{suggestion}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
