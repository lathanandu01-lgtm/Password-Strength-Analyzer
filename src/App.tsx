/**
 * Main application component.
 * Assemblies PasswordConsole, AlternativeGenerator, HashDatabaseSim, and EducationalAcademy.
 * Framed inside an elegant, high-contrast, responsive dashboard.
 */

import React, { useState } from 'react';
import { ShieldCheck, ShieldAlert, Key, BookOpen, Database, Sparkles, Award, Lock } from 'lucide-react';
import PasswordConsole from './components/PasswordConsole';
import AlternativeGenerator from './components/AlternativeGenerator';
import HashDatabaseSim from './components/HashDatabaseSim';
import EducationalAcademy from './components/EducationalAcademy';

export default function App() {
  const [activeTab, setActiveTab] = useState<'analyzer' | 'generator' | 'database' | 'academy'>('analyzer');

  const tabs = [
    {
      id: 'analyzer' as const,
      label: 'Strength Analyzer',
      icon: Key,
      description: 'Entropy & Crack Estimators'
    },
    {
      id: 'generator' as const,
      label: 'Secure Generator',
      icon: Sparkles,
      description: 'Diceware & Random Cryptography'
    },
    {
      id: 'database' as const,
      label: 'Reuse Database',
      icon: Database,
      description: 'SHA-256 Rotation Policies'
    },
    {
      id: 'academy' as const,
      label: 'Cryptographic Academy',
      icon: BookOpen,
      description: 'Theoretical & Practical Guides'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-gray-900 selection:bg-indigo-100 selection:text-indigo-900 pb-16 flex flex-col justify-between">
      
      {/* Top Banner & Navigation */}
      <div>
        <header className="bg-white border-b border-gray-150 py-5 shadow-2xs">
          <div className="max-w-6xl mx-auto px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Title / Brand */}
            <div className="flex items-center space-x-3">
              <div className="bg-slate-900 text-amber-400 p-2.5 rounded-xl shadow-xs">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-display font-bold tracking-tight text-slate-950 flex items-center gap-2">
                  Password Strength Lab <span className="text-xs bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-sans font-medium tracking-normal mt-0.5">Internship Hub</span>
                </h1>
                <p className="text-xs text-slate-500 font-medium">An Interactive Workbench for Entropy Analysis, Hashing, and Defensive Security Policies</p>
              </div>
            </div>

            {/* Quick Badge */}
            <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-150 px-3.5 py-1.5 rounded-xl text-[11px] font-semibold text-emerald-800">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>NIST SP 800-63B Compliant Core</span>
            </div>
          </div>
        </header>

        {/* Dashboard Navigation Tabs */}
        <nav className="max-w-6xl mx-auto px-4 md:px-6 mt-6 md:mt-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 bg-gray-200/50 border border-gray-200/80 p-1.5 rounded-2xl">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-left py-2.5 px-3.5 rounded-xl transition-all ${
                    isActive
                      ? 'bg-white text-gray-950 shadow-xs scale-[1.01]'
                      : 'hover:bg-white/40 text-gray-500 hover:text-gray-900'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div className={`p-1.5 rounded-lg shrink-0 ${isActive ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="overflow-hidden">
                      <div className="font-semibold text-xs leading-none truncate">{tab.label}</div>
                      <div className="text-[9px] text-gray-400 mt-1 leading-none truncate">{tab.description}</div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Dynamic Display Panel */}
        <main className="max-w-6xl mx-auto px-4 md:px-6 mt-6">
          <div className="transition-all duration-300">
            {activeTab === 'analyzer' && <PasswordConsole />}
            {activeTab === 'generator' && <AlternativeGenerator />}
            {activeTab === 'database' && <HashDatabaseSim />}
            {activeTab === 'academy' && <EducationalAcademy />}
          </div>
        </main>
      </div>

      {/* Footer Credentials */}
      <footer className="max-w-6xl mx-auto px-4 md:px-6 mt-12 w-full">
        <div className="border-t border-gray-200 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4">
          <div className="flex items-center space-x-2">
            <Award className="w-4.5 h-4.5 text-indigo-500" />
            <span>Internship Portfolio Artifact • Digital Cryptographic Security Workbench</span>
          </div>
          <div className="flex items-center space-x-4">
            <span className="font-mono text-[10px]">SHA-256 Hashing Core</span>
            <span className="text-gray-300">|</span>
            <span className="font-mono text-[10px]">Web Crypto Secure Entropy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
