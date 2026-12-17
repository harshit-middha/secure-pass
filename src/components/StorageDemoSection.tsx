import React, { useState, useEffect, useCallback } from 'react';
import {
  Database,
  KeyRound,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Copy,
  Check,
  Lock,
  AlertTriangle,
} from 'lucide-react';
import {
  generateRandomSaltHex,
  runStorageDemonstration,
  verifyStoredPassword,
  StorageDemonstrationResult,
  VerificationResult,
} from '../utils/cryptoStorage';

interface StorageDemoSectionProps {
  initialPassword?: string;
}

const ITERATION_OPTIONS = [
  { label: '10,000 (Fast Demo)', value: 10000 },
  { label: '50,000 (Moderate)', value: 50000 },
  { label: '100,000 (Standard)', value: 100000 },
  { label: '310,000 (OWASP Recommended)', value: 310000 },
];

export const StorageDemoSection: React.FC<StorageDemoSectionProps> = ({
  initialPassword = 'CorrectHorseBatteryStaple!2026',
}) => {
  const [demoPassword, setDemoPassword] = useState(initialPassword);
  const [saltHex, setSaltHex] = useState(() => generateRandomSaltHex(16));
  const [iterations, setIterations] = useState(100000);
  const [storageResult, setStorageResult] = useState<StorageDemonstrationResult | null>(null);
  const [isComputing, setIsComputing] = useState(false);

  // Verification simulator state
  const [candidatePassword, setCandidatePassword] = useState(initialPassword);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (initialPassword) {
      setDemoPassword(initialPassword);
      setCandidatePassword(initialPassword);
    }
  }, [initialPassword]);

  const computeStorageHashes = useCallback(
    async (pwd: string, salt: string, iter: number) => {
      setIsComputing(true);
      try {
        const res = await runStorageDemonstration(pwd, salt, iter);
        setStorageResult(res);
        // Also run verification against current candidate password
        const verifyRes = await verifyStoredPassword(
          candidatePassword,
          salt,
          res.pbkdf2HashHex,
          iter
        );
        setVerificationResult(verifyRes);
      } finally {
        setIsComputing(false);
      }
    },
    [candidatePassword]
  );

  useEffect(() => {
    computeStorageHashes(demoPassword, saltHex, iterations);
  }, [demoPassword, saltHex, iterations, computeStorageHashes]);

  const handleRegenerateSalt = () => {
    const freshSalt = generateRandomSaltHex(16);
    setSaltHex(freshSalt);
  };

  const handleVerifyCandidate = async (candidate: string) => {
    setCandidatePassword(candidate);
    if (!storageResult) return;
    const res = await verifyStoredPassword(
      candidate,
      storageResult.saltHex,
      storageResult.pbkdf2HashHex,
      storageResult.iterations
    );
    setVerificationResult(res);
  };

  const handleCopyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      const el = document.createElement('textarea');
      el.value = value;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedField(key);
    setTimeout(() => setCopiedField(null), 1600);
  };

  return (
    <section aria-labelledby="storage-heading" className="space-y-6">
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <p className="text-xs font-mono text-emerald-400 tracking-wide mb-1">
            03 · CRYPTOGRAPHIC KEY DERIVATION & VERIFICATION LAB
          </p>
          <h2 id="storage-heading" className="text-2xl font-bold text-slate-100 tracking-tight">
            Secure Password Storage Demonstration
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Compare Plain-Text storage, unsalted SHA-256 fast hashing, and salted <code className="text-slate-300">PBKDF2-HMAC-SHA256</code> key stretching using the browser&apos;s native <code className="text-slate-300">SubtleCrypto</code> engine.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRegenerateSalt}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Generate New 128-Bit Salt</span>
        </button>
      </div>

      {/* Input & Work Factor Controls */}
      <div className="bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
          <div className="lg:col-span-6 space-y-2">
            <label
              htmlFor="storage-demo-password"
              className="block text-sm font-medium text-slate-200"
            >
              User Registration Password (Input to Storage Pipeline)
            </label>
            <input
              id="storage-demo-password"
              type="text"
              value={demoPassword}
              onChange={(e) => setDemoPassword(e.target.value)}
              placeholder="Enter password to hash..."
              className="w-full bg-[#070B14] border border-slate-700/80 focus:border-emerald-400 focus:outline-none rounded-lg px-4 py-3 font-mono text-sm text-slate-100"
            />
          </div>

          <div className="lg:col-span-6 space-y-2">
            <span className="block text-sm font-medium text-slate-200">
              PBKDF2-HMAC-SHA256 Iteration Work Factor
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ITERATION_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setIterations(opt.value)}
                  className={`px-3 py-2.5 text-xs font-mono rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                    iterations === opt.value
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-semibold'
                      : 'bg-[#070B14] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.value.toLocaleString()}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3-Column Comparison: Plain Text vs SHA-256 vs Salted PBKDF2-HMAC-SHA256 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {/* 1. Plain-Text Storage */}
        <div className="bg-[#0D1322] border border-rose-500/35 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-rose-400">
                METHOD 1 · CRITICAL VULNERABILITY
              </span>
              <ShieldAlert className="w-5 h-5 text-rose-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">
              Plain-Text Storage
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Storing passwords directly in a database column without cryptographic transformation.
            </p>

            <div className="bg-[#070B14] border border-rose-500/30 rounded-lg p-3.5 space-y-1.5">
              <div className="text-xs font-mono text-slate-400">
                Database Column: <code className="text-rose-300">users.password_plain</code>
              </div>
              <div className="font-mono text-sm text-rose-300 break-all select-all">
                {demoPassword || '(empty)'}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 space-y-2 text-xs text-slate-300">
            <div className="font-semibold text-rose-300 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Why Plain Text Must Never Be Used:</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Any SQL injection, misconfigured database backup, log leak, or rogue administrator immediately exposes 100% of user credentials with zero computation required.
            </p>
          </div>
        </div>

        {/* 2. Unsalted SHA-256 */}
        <div className="bg-[#0D1322] border border-amber-500/35 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-amber-400">
                METHOD 2 · EDUCATIONAL COMPARISON
              </span>
              <Database className="w-5 h-5 text-amber-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">
              Unsalted SHA-256 Fast Hash
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              One-way cryptographic digest designed for fast file integrity verification, not password storage.
            </p>

            <div className="bg-[#070B14] border border-amber-500/30 rounded-lg p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>256-Bit SHA-256 Digest (Hex)</span>
                <button
                  type="button"
                  aria-label="Copy SHA-256 digest"
                  onClick={() =>
                    storageResult && handleCopyValue('sha256', storageResult.sha256Hex)
                  }
                  className="text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
                >
                  {copiedField === 'sha256' ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              <div
                data-testid="sha256-hash-output"
                className="font-mono text-xs text-amber-300 break-all select-all leading-relaxed"
              >
                {storageResult ? storageResult.sha256Hex : 'Computing...'}
              </div>
              <div className="text-xs font-mono text-slate-400 pt-1 border-t border-slate-800/80 tabular-nums">
                Execution Time: {storageResult ? `${storageResult.sha256TimeMs} ms` : '...'} · Salt: None
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 space-y-2 text-xs text-slate-300">
            <div className="font-semibold text-amber-300">
              Vulnerability of Unsalted Fast Hashes:
            </div>
            <p className="text-slate-400 leading-relaxed">
              Because SHA-256 has no salt and computes in microseconds, two users with the same password have identical hashes, and GPUs can test <strong>10+ Billion hashes/sec</strong> or look up precomputed Rainbow Tables instantly.
            </p>
          </div>
        </div>

        {/* 3. Salted PBKDF2-HMAC-SHA256 */}
        <div className="bg-[#0D1322] border border-emerald-500/40 rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-emerald-400">
                METHOD 3 · PRODUCTION STANDARD
              </span>
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">
              Salted PBKDF2-HMAC-SHA256
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Combines a unique 128-bit cryptographic salt per user with {iterations.toLocaleString()} HMAC-SHA256 iterations.
            </p>

            <div className="bg-[#070B14] border border-emerald-500/30 rounded-lg p-3.5 space-y-2.5">
              <div>
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>128-Bit Random Salt (Hex)</span>
                  <button
                    type="button"
                    aria-label="Copy 128-bit random salt"
                    onClick={() => handleCopyValue('salt', saltHex)}
                    className="text-sky-400 hover:text-sky-300 inline-flex items-center gap-1"
                  >
                    {copiedField === 'salt' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <div
                  data-testid="pbkdf2-salt-output"
                  className="font-mono text-xs text-sky-300 break-all select-all mt-0.5"
                >
                  {saltHex}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800/80">
                <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                  <span>Derived Key (256-Bit PBKDF2 Hex)</span>
                  <button
                    type="button"
                    aria-label="Copy PBKDF2 derived key"
                    onClick={() =>
                      storageResult && handleCopyValue('pbkdf2', storageResult.pbkdf2HashHex)
                    }
                    className="text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
                  >
                    {copiedField === 'pbkdf2' ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
                <div
                  data-testid="pbkdf2-hash-output"
                  className="font-mono text-xs text-emerald-300 break-all select-all mt-0.5 leading-relaxed"
                >
                  {isComputing || !storageResult ? 'Deriving key...' : storageResult.pbkdf2HashHex}
                </div>
              </div>

              <div className="text-xs font-mono text-slate-400 pt-1 border-t border-slate-800/80 tabular-nums">
                Key Stretching Time: {storageResult ? `${storageResult.pbkdf2TimeMs} ms` : '...'} · {iterations.toLocaleString()} rounds
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80 space-y-2 text-xs text-slate-300">
            <div className="font-semibold text-emerald-300">
              How Salt + Key Stretching Defends Credentials:
            </div>
            <p className="text-slate-400 leading-relaxed">
              The unique random salt renders precomputed Rainbow Tables useless, while {iterations.toLocaleString()} iterations deliberately slow down offline GPU cracking by over 100,000×.
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Password Verification Simulator */}
      <div className="bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-emerald-400" />
              <h3 className="text-lg font-bold text-slate-100">
                Interactive Login Verification Simulator
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Since cryptographic hashes are one-way functions, the server never &quot;decrypts&quot; a stored password. Instead, it re-runs PBKDF2 with the stored salt and compares the resulting hashes in constant time.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleVerifyCandidate(demoPassword)}
              className="px-3 py-1.5 text-xs font-mono bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Load Matching Password
            </button>
            <button
              type="button"
              onClick={() => handleVerifyCandidate(`${demoPassword}_wrong`)}
              className="px-3 py-1.5 text-xs font-mono bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/40 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Simulate Wrong Attempt
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-3">
            <label
              htmlFor="verification-candidate-input"
              className="block text-sm font-medium text-slate-200"
            >
              Candidate Login Password to Verify
            </label>
            <input
              id="verification-candidate-input"
              type="text"
              value={candidatePassword}
              onChange={(e) => handleVerifyCandidate(e.target.value)}
              placeholder="Type candidate password to verify against stored hash..."
              className="w-full bg-[#070B14] border border-slate-700/80 focus:border-sky-400 focus:outline-none rounded-lg px-4 py-3 font-mono text-sm text-slate-100"
            />
            <div className="text-xs text-slate-400 font-mono">
              Stored Database Format:{' '}
              <span className="text-slate-300 break-all">
                {storageResult?.formattedStorageRecord}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7">
            {verificationResult && (
              <div
                data-testid="verification-status-box"
                className={`p-5 rounded-xl border space-y-3 ${
                  verificationResult.verified
                    ? 'bg-emerald-950/20 border-emerald-500/45'
                    : 'bg-rose-950/20 border-rose-500/45'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {verificationResult.verified ? (
                      <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-6 h-6 text-rose-400 shrink-0" />
                    )}
                    <div>
                      <div
                        className={`text-base font-bold ${
                          verificationResult.verified ? 'text-emerald-300' : 'text-rose-300'
                        }`}
                      >
                        {verificationResult.verified
                          ? 'Verification Succeeded — Hashes Match Exactly'
                          : 'Verification Failed — Derived Hash Mismatch (Avalanche Effect)'}
                      </div>
                      <div className="text-xs text-slate-400 font-mono tabular-nums">
                        Constant-Time XOR Check · Re-derived in {verificationResult.elapsedMs} ms
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-800/80 font-mono text-xs">
                  <div>
                    <span className="text-slate-400">Stored Database Hash:   </span>
                    <span className="text-emerald-300 break-all">
                      {verificationResult.expectedHashHex}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Candidate Derived Hash: </span>
                    <span
                      className={`break-all ${
                        verificationResult.verified ? 'text-emerald-300' : 'text-rose-300'
                      }`}
                    >
                      {verificationResult.computedHashHex}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
