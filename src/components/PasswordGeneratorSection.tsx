import React, { useState, useEffect, useCallback } from 'react';
import {
  RefreshCw,
  Copy,
  Check,
  Sliders,
  ShieldCheck,
  ArrowUpRight,
  Layers,
  AlertCircle,
} from 'lucide-react';
import {
  GeneratorOptions,
  GeneratedPasswordItem,
  generatePasswordBatch,
} from '../utils/passwordGenerator';
import { StrengthLevel } from '../utils/passwordAnalyzer';

interface PasswordGeneratorSectionProps {
  onSelectForAnalysis: (password: string) => void;
  onSelectForStorageLab: (password: string) => void;
}

function getStrengthColor(strength: StrengthLevel): string {
  switch (strength) {
    case 'Weak':
      return 'text-rose-400';
    case 'Medium':
      return 'text-amber-400';
    case 'Strong':
      return 'text-sky-400';
    case 'Very Strong':
      return 'text-emerald-400';
  }
}

export const PasswordGeneratorSection: React.FC<PasswordGeneratorSectionProps> = ({
  onSelectForAnalysis,
  onSelectForStorageLab,
}) => {
  const [options, setOptions] = useState<GeneratorOptions>({
    length: 18,
    includeUppercase: true,
    includeLowercase: true,
    includeNumbers: true,
    includeSymbols: true,
    excludeConfusing: true,
    count: 5,
  });

  const [generatedList, setGeneratedList] = useState<GeneratedPasswordItem[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [validationNotice, setValidationNotice] = useState<string | null>(null);

  const handleGenerate = useCallback((currentOpts: GeneratorOptions) => {
    try {
      const batch = generatePasswordBatch(currentOpts);
      setGeneratedList(batch);
      setValidationNotice(null);
    } catch (err) {
      setValidationNotice(
        err instanceof Error ? err.message : 'Unable to generate password with current settings.'
      );
    }
  }, []);

  useEffect(() => {
    handleGenerate(options);
  }, [options, handleGenerate]);

  const toggleCharacterClass = (
    key: 'includeUppercase' | 'includeLowercase' | 'includeNumbers' | 'includeSymbols'
  ) => {
    const activeCount =
      (options.includeUppercase ? 1 : 0) +
      (options.includeLowercase ? 1 : 0) +
      (options.includeNumbers ? 1 : 0) +
      (options.includeSymbols ? 1 : 0);

    if (options[key] && activeCount <= 1) {
      setValidationNotice('At least one character set (Uppercase, Lowercase, Numbers, or Symbols) must remain enabled.');
      return;
    }

    setValidationNotice(null);
    setOptions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleLengthChange = (newLen: number) => {
    const clamped = Math.min(64, Math.max(8, Number.isNaN(newLen) ? 8 : newLen));
    setOptions((prev) => ({ ...prev, length: clamped }));
  };

  const copyPassword = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const copyAllPasswords = async () => {
    if (generatedList.length === 0) return;
    const allText = generatedList.map((item) => item.password).join('\n');
    try {
      await navigator.clipboard.writeText(allText);
    } catch {
      const el = document.createElement('textarea');
      el.value = allText;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 1800);
  };

  const primaryItem = generatedList[0];

  return (
    <section aria-labelledby="generator-heading" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <p className="text-xs font-mono text-sky-400 tracking-wide mb-1">
            02 · CSPRNG KEY GENERATION (WEB CRYPTO API)
          </p>
          <h2 id="generator-heading" className="text-2xl font-bold text-slate-100 tracking-tight">
            Cryptographically Secure Password Generator
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Generates uniform high-entropy passwords via <code className="text-slate-300">window.crypto.getRandomValues()</code> with rejection sampling and unbiased Fisher-Yates shuffling.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleGenerate(options)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Generate New Batch</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Configuration Panel (5 cols) */}
        <div className="lg:col-span-5 bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              <h3 className="text-base font-semibold text-slate-100">Generator Parameters</h3>
            </div>
            <span className="text-xs font-mono text-slate-400">CSPRNG Active</span>
          </div>

          {/* Length Slider & Quick Presets */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="generator-length-slider" className="text-sm font-medium text-slate-200">
                Password Length (8–64)
              </label>
              <span className="text-lg font-mono font-bold text-emerald-400 tabular-nums">
                {options.length} chars
              </span>
            </div>

            <input
              id="generator-length-slider"
              type="range"
              min={8}
              max={64}
              value={options.length}
              onChange={(e) => handleLengthChange(parseInt(e.target.value, 10))}
              className="w-full accent-emerald-400 cursor-pointer h-2 bg-slate-800 rounded-lg"
            />

            <div className="flex items-center justify-between gap-1.5 pt-1">
              {[8, 12, 16, 20, 24, 32, 48, 64].map((presetLen) => (
                <button
                  key={presetLen}
                  type="button"
                  onClick={() => handleLengthChange(presetLen)}
                  className={`flex-1 py-1 text-xs font-mono rounded border transition-colors tabular-nums ${
                    options.length === presetLen
                      ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-semibold'
                      : 'bg-[#070B14] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {presetLen}
                </button>
              ))}
            </div>
          </div>

          {/* Character Classes */}
          <div className="space-y-2.5">
            <div className="text-sm font-medium text-slate-200">Character Pools</div>
            {[
              {
                key: 'includeUppercase' as const,
                label: 'Uppercase Letters',
                sample: 'A–Z',
                checked: options.includeUppercase,
              },
              {
                key: 'includeLowercase' as const,
                label: 'Lowercase Letters',
                sample: 'a–z',
                checked: options.includeLowercase,
              },
              {
                key: 'includeNumbers' as const,
                label: 'Numeric Digits',
                sample: '0–9',
                checked: options.includeNumbers,
              },
              {
                key: 'includeSymbols' as const,
                label: 'Special Symbols',
                sample: '!@#$%^&*()',
                checked: options.includeSymbols,
              },
            ].map((item) => (
              <label
                key={item.key}
                className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                  item.checked
                    ? 'bg-[#070B14] border-emerald-500/35 text-slate-100'
                    : 'bg-[#070B14]/60 border-slate-800/80 text-slate-400'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => toggleCharacterClass(item.key)}
                    className="w-4 h-4 accent-emerald-400 rounded cursor-pointer"
                  />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
                <span className="text-xs font-mono text-slate-400">{item.sample}</span>
              </label>
            ))}
          </div>

          {/* Ambiguous Character Exclusion */}
          <div className="pt-2 border-t border-slate-800/80">
            <label className="flex items-start justify-between gap-3 p-3 rounded-lg border border-slate-800 bg-[#070B14] cursor-pointer">
              <div className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={options.excludeConfusing}
                  onChange={() =>
                    setOptions((prev) => ({
                      ...prev,
                      excludeConfusing: !prev.excludeConfusing,
                    }))
                  }
                  className="w-4 h-4 mt-0.5 accent-emerald-400 rounded cursor-pointer"
                />
                <div>
                  <div className="text-sm font-medium text-slate-200">
                    Exclude Confusing Characters
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    Omits visually ambiguous glyphs: <code className="text-sky-300 font-mono">O, 0, I, l, 1</code>
                  </div>
                </div>
              </div>
            </label>
          </div>

          {/* Batch Quantity Selector */}
          <div className="pt-2 border-t border-slate-800/80 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-200">Batch Generation Count</span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {options.count} {options.count === 1 ? 'password' : 'passwords'}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 3, 5, 10].map((qty) => (
                <button
                  key={qty}
                  type="button"
                  onClick={() => setOptions((prev) => ({ ...prev, count: qty }))}
                  className={`py-2 text-xs font-mono font-medium rounded-lg border transition-colors ${
                    options.count === qty
                      ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                      : 'bg-[#070B14] border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {qty} {qty === 1 ? 'Key' : 'Keys'}
                </button>
              ))}
            </div>
          </div>

          {validationNotice && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-amber-950/30 border border-amber-500/40 flex items-start gap-2.5 text-xs text-amber-300"
            >
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <span>{validationNotice}</span>
            </div>
          )}
        </div>

        {/* Right Output Panel (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Featured Primary Generated Password */}
          {primaryItem && (
            <div className="bg-[#0D1322] border border-emerald-500/35 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span className="text-xs font-mono text-emerald-400">
                    PRIMARY GENERATED CREDENTIAL
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
                  <span className={getStrengthColor(primaryItem.analysis.strength)}>
                    {primaryItem.analysis.strength}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-slate-200">
                    {primaryItem.analysis.effectiveEntropyBits} bits entropy
                  </span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="text-slate-400">
                    Pool R={primaryItem.analysis.composition.poolSize}
                  </span>
                </div>
              </div>

              <div className="bg-[#070B14] border border-slate-800 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div
                  data-testid="primary-generated-password"
                  className="font-mono text-lg sm:text-xl font-bold text-slate-100 break-all tracking-wider select-all"
                >
                  {primaryItem.password}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyPassword(primaryItem.id, primaryItem.password)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedId === primaryItem.id ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Password</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                <span className="text-slate-400">
                  Offline PBKDF2 Crack Estimate:{' '}
                  <strong className="text-slate-200 font-mono">
                    {primaryItem.analysis.crackTimes.offlinePbkdf2Salted}
                  </strong>
                </span>
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onSelectForAnalysis(primaryItem.password)}
                    className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Inspect in Strength Analyzer</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectForStorageLab(primaryItem.password)}
                    className="inline-flex items-center gap-1 text-sky-400 hover:text-sky-300 font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Hash in Storage Lab</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Full Generated Batch Table */}
          <div className="bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-400" />
                <h3 className="text-base font-semibold text-slate-100">
                  Generated Password Batch ({generatedList.length})
                </h3>
              </div>

              {generatedList.length > 1 && (
                <button
                  type="button"
                  onClick={copyAllPasswords}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[#070B14] hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedAll ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400">Copied All ({generatedList.length})</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy All</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="divide-y divide-slate-800/80 border border-slate-800/80 rounded-lg bg-[#070B14]">
              {generatedList.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-900/40 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono text-slate-500 tabular-nums">
                        #{idx + 1}
                      </span>
                      <span className="font-mono text-sm font-semibold text-slate-100 break-all select-all">
                        {item.password}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs font-mono text-slate-400 tabular-nums">
                      <span className={getStrengthColor(item.analysis.strength)}>
                        {item.analysis.strength}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.analysis.effectiveEntropyBits} bits</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.password.length} chars</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSelectForAnalysis(item.password)}
                      className="px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      Analyze
                    </button>
                    <button
                      type="button"
                      onClick={() => copyPassword(item.id, item.password)}
                      aria-label={`Copy generated password ${idx + 1}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-md transition-colors whitespace-nowrap shrink-0"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
