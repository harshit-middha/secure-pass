import React, { useState } from 'react';
import {
  CheckCircle2,
  ShieldCheck,
  Key,
  Smartphone,
  UserX,
  FileKey,
  RotateCcw,
} from 'lucide-react';

interface SecurityTipItem {
  id: string;
  number: string;
  title: string;
  summary: string;
  whyItMatters: string;
  actionChecklistLabel: string;
  doExample: string;
  dontExample: string;
}

const SECURITY_TIPS: SecurityTipItem[] = [
  {
    id: 'unique-passwords',
    number: '01',
    title: 'Use Unique Passwords for Every Account',
    summary:
      'Never share a password across two different websites, applications, or university portals.',
    whyItMatters:
      'Isolates breach blast radius. If a third-party service is compromised, attackers cannot use credential stuffing to unlock your email, cloud storage, or financial accounts.',
    actionChecklistLabel: 'All my critical accounts (Email, Banking, GitHub, Cloud) use 100% distinct passwords.',
    doExample: 'Distinct random 20-char credential per service stored in a vault.',
    dontExample: 'Reusing "Sanyam@2026!" across Gmail, LinkedIn, and campus Wi-Fi.',
  },
  {
    id: 'long-passphrases',
    number: '02',
    title: 'Prefer Long Passphrases or 16+ Character Random Keys',
    summary:
      'For master passwords you must type from memory, combine 4 to 5 unrelated random words separated by symbols or spaces.',
    whyItMatters:
      'A 4-word random passphrase (e.g., "cobalt-velvet-orbit-glacier-7!") reaches >75 bits of entropy while remaining effortless for humans to remember without sticky notes.',
    actionChecklistLabel: 'My master password or primary device login is at least 16 characters or 4+ random words long.',
    doExample: 'timber#falcon$quartz!meadow9',
    dontExample: 'P@ssw0rd1!',
  },
  {
    id: 'password-manager',
    number: '03',
    title: 'Use a Dedicated Password Manager',
    summary:
      'Store credentials in an encrypted zero-knowledge password manager (such as Bitwarden, 1Password, or KeePassXC) rather than browser plain notes.',
    whyItMatters:
      'You only need to memorize one strong master passphrase. Furthermore, password managers verify the exact domain origin before auto-filling, blocking homograph phishing sites.',
    actionChecklistLabel: 'I use an encrypted password manager with origin-bound auto-fill enabled.',
    doExample: 'AES-256 / ChaCha20 encrypted vault locked with a strong master passphrase + 2FA.',
    dontExample: 'Saving passwords in an unencrypted spreadsheet or reusing memorable patterns.',
  },
  {
    id: 'enable-2fa',
    number: '04',
    title: 'Enable Two-Factor Authentication (2FA / MFA)',
    summary:
      'Require a second cryptographic possession factor—such as a TOTP Authenticator app (Aegis, Ente Auth, Google Authenticator) or FIDO2 security key.',
    whyItMatters:
      'Blocks over 99.9% of automated credential-stuffing attacks even if an adversary somehow obtains your password.',
    actionChecklistLabel: 'I have enabled app-based TOTP or hardware security key 2FA on my email and primary accounts.',
    doExample: 'FIDO2 Passkey / Hardware Key or TOTP Authenticator App with offline backup codes.',
    dontExample: 'Relying solely on a single password or unprotected SMS OTP when stronger MFA is available.',
  },
  {
    id: 'avoid-personal-info',
    number: '05',
    title: 'Avoid Personal Information in Passwords',
    summary:
      'Never include your name, birth year, pet name, phone number digits, college roll number, or hometown inside any password.',
    whyItMatters:
      'Targeted OSINT profiling tools (like CUPP — Common User Passwords Profiler) scrape social media profiles to generate custom wordlists combining a target’s name, birthday, and employer.',
    actionChecklistLabel: 'None of my passwords contain my name, birth year, phone digits, or public profile data.',
    doExample: 'Unrelated CSPRNG symbols and characters with zero personal correlation.',
    dontExample: 'Rahul_CSE_2004! or Mumbai@9876',
  },
];

export const SecurityTipsSection: React.FC = () => {
  const [checkedIds, setCheckedIds] = useState<string[]>([
    'unique-passwords',
    'avoid-personal-info',
  ]);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const completedCount = checkedIds.length;
  const totalCount = SECURITY_TIPS.length;
  const readinessPercentage = Math.round((completedCount / totalCount) * 100);

  return (
    <section aria-labelledby="tips-heading" className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <p className="text-xs font-mono text-emerald-400 tracking-wide mb-1">
            05 · DEFENSIVE HYGIENE & OPERATIONAL GUIDELINES
          </p>
          <h2 id="tips-heading" className="text-2xl font-bold text-slate-100 tracking-tight">
            Practical Password Security Recommendations
          </h2>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Five foundational cybersecurity controls that protect user identities against offline cracking, credential stuffing, and targeted OSINT profiling.
          </p>
        </div>
      </div>

      {/* Interactive Personal Security Posture Checklist */}
      <div className="bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <h3 className="text-base font-bold text-slate-100">
                Interactive Personal Security Posture Self-Audit
              </h3>
              <p className="text-xs text-slate-400">
                Check off each defensive practice below to evaluate your current credential security readiness.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-slate-400">Posture Readiness</div>
              <div className="text-lg font-mono font-bold text-emerald-400 tabular-nums">
                {completedCount} / {totalCount} ({readinessPercentage}%)
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCheckedIds([])}
              className="p-2 text-xs text-slate-400 hover:text-slate-200 bg-[#070B14] border border-slate-800 rounded-lg transition-colors"
              title="Reset checklist"
              aria-label="Reset security audit checklist"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5">
          {SECURITY_TIPS.map((tip) => {
            const isChecked = checkedIds.includes(tip.id);
            return (
              <label
                key={tip.id}
                className={`flex items-center justify-between gap-4 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                  isChecked
                    ? 'bg-emerald-950/15 border-emerald-500/40 text-slate-100'
                    : 'bg-[#070B14] border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleCheck(tip.id)}
                    className="w-4 h-4 accent-emerald-400 rounded cursor-pointer shrink-0"
                  />
                  <span className="text-sm font-medium">{tip.actionChecklistLabel}</span>
                </div>
                <span className="text-xs font-mono text-slate-400 shrink-0">
                  {isChecked ? 'Verified' : 'Pending'}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Detailed 5 Best-Practice Pillar Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {SECURITY_TIPS.map((tip, index) => (
          <div
            key={tip.id}
            className={`bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 flex flex-col justify-between space-y-4 ${
              index === SECURITY_TIPS.length - 1 ? 'lg:col-span-2' : ''
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-bold text-emerald-400">
                    RECOMMENDATION {tip.number}
                  </span>
                </div>
                {tip.id === 'unique-passwords' && <Key className="w-4 h-4 text-sky-400" />}
                {tip.id === 'long-passphrases' && <FileKey className="w-4 h-4 text-sky-400" />}
                {tip.id === 'password-manager' && <ShieldCheck className="w-4 h-4 text-sky-400" />}
                {tip.id === 'enable-2fa' && <Smartphone className="w-4 h-4 text-sky-400" />}
                {tip.id === 'avoid-personal-info' && <UserX className="w-4 h-4 text-sky-400" />}
              </div>

              <h3 className="text-lg font-bold text-slate-100">{tip.title}</h3>
              <p className="text-sm text-slate-200 leading-relaxed">{tip.summary}</p>
              <p className="text-xs text-slate-400 leading-relaxed">{tip.whyItMatters}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t border-slate-800/80 text-xs font-mono">
              <div className="bg-[#070B14] border border-emerald-500/30 rounded-lg p-3">
                <div className="text-emerald-400 font-semibold flex items-center gap-1.5 mb-1">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>Recommended Practice</span>
                </div>
                <div className="text-slate-300 break-words">{tip.doExample}</div>
              </div>

              <div className="bg-[#070B14] border border-rose-500/30 rounded-lg p-3">
                <div className="text-rose-400 font-semibold mb-1">Avoid This Pattern</div>
                <div className="text-slate-400 break-words">{tip.dontExample}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
