/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  KeyRound,
  Database,
  BookOpen,
  CheckSquare,
  LayoutGrid,
  Lock,
} from 'lucide-react';
import { PasswordCheckerSection } from './components/PasswordCheckerSection';
import { PasswordGeneratorSection } from './components/PasswordGeneratorSection';
import { StorageDemoSection } from './components/StorageDemoSection';
import { SecurityEducationSection } from './components/SecurityEducationSection';
import { SecurityTipsSection } from './components/SecurityTipsSection';
import { generateSinglePassword } from './utils/passwordGenerator';

export type ActiveTab = 'all' | 'analyzer' | 'generator' | 'storage' | 'education' | 'tips';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('all');
  const [analyzerPassword, setAnalyzerPassword] = useState<string>('Password123');
  const [storageLabPassword, setStorageLabPassword] = useState<string>('CorrectHorseBatteryStaple!2026');

  const navigateToSection = (tab: ActiveTab, sectionId?: string) => {
    setActiveTab(tab);
    setTimeout(() => {
      if (tab !== 'all') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    }, 40);
  };

  const handleSelectForAnalysis = (pwd: string) => {
    setAnalyzerPassword(pwd);
    if (activeTab !== 'all' && activeTab !== 'analyzer') {
      setActiveTab('analyzer');
    } else {
      const el = document.getElementById('section-analyzer');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectForStorageLab = (pwd: string) => {
    setStorageLabPassword(pwd);
    if (activeTab !== 'all' && activeTab !== 'storage') {
      setActiveTab('storage');
    } else {
      const el = document.getElementById('section-storage');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleQuickGenerateAndAnalyze = () => {
    const freshKey = generateSinglePassword({
      length: 20,
      includeUppercase: true,
      includeLowercase: true,
      includeNumbers: true,
      includeSymbols: true,
      excludeConfusing: true,
    });
    setAnalyzerPassword(freshKey);
    navigateToSection('all', 'section-analyzer');
  };

  const sidebarItems: {
    id: ActiveTab;
    label: string;
    sectionId: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'all', label: 'All Security Modules', sectionId: 'workspace-top', icon: LayoutGrid },
    { id: 'analyzer', label: 'Strength Analyzer', sectionId: 'section-analyzer', icon: ShieldCheck },
    { id: 'generator', label: 'Password Generator', sectionId: 'section-generator', icon: KeyRound },
    { id: 'storage', label: 'PBKDF2 Storage Lab', sectionId: 'section-storage', icon: Database },
    { id: 'education', label: 'Attack Encyclopedia', sectionId: 'section-education', icon: BookOpen },
    { id: 'tips', label: 'Security Best Practices', sectionId: 'section-tips', icon: CheckSquare },
  ];

  return (
    <div id="workspace-top" className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col">
      {/* Top Navigation Bar — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-30 bg-[#070B14]/95 backdrop-blur-md border-b border-slate-800/90 px-6 py-3.5 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#workspace-top"
          onClick={(e) => {
            e.preventDefault();
            navigateToSection('all', 'workspace-top');
          }}
          className="text-lg font-bold tracking-tight text-slate-100 whitespace-nowrap shrink-0"
        >
          SecurePass
        </a>

        {/* Zone 2: 5 clean single-line text navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300"
        >
          <a
            href="#section-analyzer"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('all', 'section-analyzer');
            }}
            className="hover:text-emerald-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Analyzer
          </a>
          <a
            href="#section-generator"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('all', 'section-generator');
            }}
            className="hover:text-emerald-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Generator
          </a>
          <a
            href="#section-storage"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('all', 'section-storage');
            }}
            className="hover:text-emerald-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Storage Lab
          </a>
          <a
            href="#section-education"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('all', 'section-education');
            }}
            className="hover:text-emerald-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Attack Vectors
          </a>
          <a
            href="#section-tips"
            onClick={(e) => {
              e.preventDefault();
              navigateToSection('all', 'section-tips');
            }}
            className="hover:text-emerald-400 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Security Tips
          </a>
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleQuickGenerateAndAnalyze}
            className="px-4 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Generate 20-Char Key
          </button>
        </div>
      </header>

      {/* Main Workspace Container: Sidebar + Content Viewport */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-[1440px] w-full mx-auto lg:items-start">
        {/* Sidebar Navigation (260px on Desktop, horizontal scrollable bar on mobile/tablet) */}
        <aside
          aria-label="Module Filter Navigation"
          className="w-full lg:w-[260px] lg:sticky lg:top-[57px] lg:h-[calc(100vh-57px)] lg:overflow-y-auto shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800/90 bg-[#0A0F1D] p-4 lg:p-5 flex flex-col justify-between gap-6"
        >
          <div className="space-y-4">
            <div className="px-2 hidden lg:block">
              <div className="text-xs font-mono text-slate-400">
                SECURITY WORKSPACE
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                Filter view or inspect all modules
              </div>
            </div>

            <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToSection(item.id, item.sectionId)}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/80 border border-transparent'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Client-Side Cryptographic Architecture Summary Box */}
          <div className="hidden lg:block bg-[#070B14] border border-slate-800/90 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Zero-Knowledge Sandbox</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              All password analysis, CSPRNG generation, SHA-256 hashing, and PBKDF2-HMAC-SHA256 key derivation run strictly inside your browser&apos;s local Web Crypto API.
            </p>
            <div className="pt-2 border-t border-slate-800/80 text-xs font-mono text-slate-400 space-y-1">
              <div>CSPRNG: crypto.getRandomValues</div>
              <div>KDF: PBKDF2-HMAC-SHA256</div>
              <div>Telemetry: Offline / Local Only</div>
            </div>
          </div>
        </aside>

        {/* Primary Content Viewport */}
        <main className="flex-1 w-full min-w-0 p-4 sm:p-6 lg:p-10 space-y-12">
          {/* Top Hero Summary Banner */}
          <div className="bg-[#0D1322] border border-slate-800/90 rounded-xl p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-emerald-400">
                <span>CYBERSECURITY ENGINEERING SUITE</span>
                <span aria-hidden="true">·</span>
                <span>WEB CRYPTO API</span>
                <span aria-hidden="true">·</span>
                <span>NIST SP 800-63B ALIGNED</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 tracking-tight">
                SecurePass – Password Security Analyzer &amp; Generator
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Inspect password bit-entropy and structural vulnerabilities, generate unbiased cryptographically random credentials, benchmark salted PBKDF2-HMAC-SHA256 key stretching against plain-text and raw SHA-256 storage, and explore modern credential attack vectors.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 shrink-0 font-mono">
              <div className="bg-[#070B14] border border-slate-800 rounded-lg p-3.5">
                <div className="text-xs text-slate-400">KDF Standard</div>
                <div className="text-sm font-bold text-emerald-400 mt-0.5">PBKDF2-SHA256</div>
                <div className="text-xs text-slate-500 mt-0.5">128-bit Random Salt</div>
              </div>
              <div className="bg-[#070B14] border border-slate-800 rounded-lg p-3.5">
                <div className="text-xs text-slate-400">Key Range</div>
                <div className="text-sm font-bold text-sky-400 mt-0.5 tabular-nums">8–64 Chars</div>
                <div className="text-xs text-slate-500 mt-0.5">Up to 419.5 bits</div>
              </div>
            </div>
          </div>

          {/* Section A: Password Strength Checker */}
          {(activeTab === 'all' || activeTab === 'analyzer') && (
            <div id="section-analyzer" className="scroll-mt-20">
              <PasswordCheckerSection
                password={analyzerPassword}
                onPasswordChange={setAnalyzerPassword}
                onSendToStorageLab={handleSelectForStorageLab}
              />
            </div>
          )}

          {/* Section B: Secure Password Generator */}
          {(activeTab === 'all' || activeTab === 'generator') && (
            <div id="section-generator" className="scroll-mt-20">
              <PasswordGeneratorSection
                onSelectForAnalysis={handleSelectForAnalysis}
                onSelectForStorageLab={handleSelectForStorageLab}
              />
            </div>
          )}

          {/* Section D: Secure Password Storage Demonstration */}
          {(activeTab === 'all' || activeTab === 'storage') && (
            <div id="section-storage" className="scroll-mt-20">
              <StorageDemoSection initialPassword={storageLabPassword} />
            </div>
          )}

          {/* Section C: Password Security Education */}
          {(activeTab === 'all' || activeTab === 'education') && (
            <div id="section-education" className="scroll-mt-20">
              <SecurityEducationSection />
            </div>
          )}

          {/* Section E: Security Tips */}
          {(activeTab === 'all' || activeTab === 'tips') && (
            <div id="section-tips" className="scroll-mt-20">
              <SecurityTipsSection />
            </div>
          )}
        </main>
      </div>

      {/* Clean Footer */}
      <footer className="border-t border-slate-800/90 bg-[#070B14] px-6 py-5 mt-12">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div>
            SecurePass – Password Security Analyzer &amp; Generator · Client-Side Web Crypto Reference Architecture
          </div>
          <div className="flex items-center gap-4">
            <span>Zero Server Storage</span>
            <span aria-hidden="true">·</span>
            <span>PBKDF2-HMAC-SHA256</span>
            <span aria-hidden="true">·</span>
            <span>CSPRNG</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
