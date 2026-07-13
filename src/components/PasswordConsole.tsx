/**
 * Interactive Password Console component.
 * Evaluates strength, length, complexity, Shannon entropy, patterns, and breach datasets.
 * Features realistic attack vector time estimators and step-by-step math breakdowns.
 */

import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, ShieldAlert, ShieldCheck, AlertCircle, Info, HelpCircle, Activity, Sparkles } from 'lucide-react';
import { analyzePassword, calculateShannonEntropy, calculateCryptographicEntropy } from '../utils/crypto';
import { PasswordAnalysis } from '../types';

export default function PasswordConsole() {
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(true);
  const [analysis, setAnalysis] = useState<PasswordAnalysis>(analyzePassword(''));
  const [shannonEntropy, setShannonEntropy] = useState<number>(0);
  const [cryptoEntropyDetails, setCryptoEntropyDetails] = useState<{ entropy: number; poolSize: number; details: string }>({ entropy: 0, poolSize: 0, details: "" });

  useEffect(() => {
    const res = analyzePassword(password);
    setAnalysis(res);
    setShannonEntropy(calculateShannonEntropy(password));
    setCryptoEntropyDetails(calculateCryptographicEntropy(password));
  }, [password]);

  // Color mapping based on score
  const getScoreColor = (score: number) => {
    if (score === 0) return { bg: 'bg-rose-500', text: 'text-rose-600', fill: '#ef4444', label: 'Compromised' };
    if (score < 30) return { bg: 'bg-rose-500', text: 'text-rose-600', fill: '#ef4444', label: 'Vulnerable' };
    if (score < 55) return { bg: 'bg-amber-500', text: 'text-amber-600', fill: '#f59e0b', label: 'Moderate' };
    if (score < 80) return { bg: 'bg-indigo-600', text: 'text-indigo-600', fill: '#4f46e5', label: 'Strong' };
    return { bg: 'bg-emerald-500', text: 'text-emerald-600', fill: '#10b981', label: 'Exceptional' };
  };

  const style = getScoreColor(analysis.score);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Section: Analyzer Core (Console, Parameters, Meter) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Header */}
          <div>
            <h2 className="text-xl font-display font-bold text-gray-950">Password Strength Lab</h2>
            <p className="text-xs text-gray-500 mt-1">Enter any credential below to run live cryptographic and pattern-recognition analyses</p>
          </div>

          {/* Interactive Console Terminal */}
          <div className="relative">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Passphrase Console</label>
              <span className="text-[10px] font-mono text-gray-400">Length: {password.length} chars</span>
            </div>
            
            <div className="relative flex items-center bg-gray-50 border border-gray-200 focus-within:border-indigo-400 focus-within:ring-2 focus-within:ring-indigo-100 rounded-xl px-4 py-3.5 transition-all">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Type password to evaluate..."
                className="w-full bg-transparent outline-hidden font-mono text-sm tracking-wider text-gray-900 placeholder:text-gray-400 placeholder:font-sans placeholder:tracking-normal"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-gray-600 ml-2"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* live Segmented Strength Meter */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-600">Calculated Security Score:</span>
              <span className="text-xs font-bold font-mono" style={{ color: style.fill }}>
                {analysis.score}/100 ({style.label})
              </span>
            </div>
            {/* Visual Bar */}
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden flex space-x-0.5">
              <div className={`h-full transition-all duration-300 ${analysis.score >= 5 ? style.bg : 'bg-gray-100'}`} style={{ width: `${Math.min(25, analysis.score)}%` }} />
              <div className={`h-full transition-all duration-300 ${analysis.score >= 25 ? style.bg : 'bg-gray-100'}`} style={{ width: `${Math.max(0, Math.min(25, analysis.score - 25))}%` }} />
              <div className={`h-full transition-all duration-300 ${analysis.score >= 50 ? style.bg : 'bg-gray-100'}`} style={{ width: `${Math.max(0, Math.min(25, analysis.score - 50))}%` }} />
              <div className={`h-full transition-all duration-300 ${analysis.score >= 75 ? style.bg : 'bg-gray-100'}`} style={{ width: `${Math.max(0, Math.min(25, analysis.score - 75))}%` }} />
            </div>
          </div>

          {/* Character composition checklist */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Pool Composition Check</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: "Lowercase (a-z)", active: analysis.hasLowercase },
                { label: "Uppercase (A-Z)", active: analysis.hasUppercase },
                { label: "Numbers (0-9)", active: analysis.hasDigits },
                { label: "Symbols (!@#$)", active: analysis.hasSymbols }
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`flex items-center space-x-2 p-2.5 rounded-xl border text-xs font-medium transition-all ${
                    item.active
                      ? 'bg-emerald-50/40 border-emerald-100 text-emerald-800'
                      : 'bg-gray-50/50 border-gray-100 text-gray-400'
                  }`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full ${item.active ? 'bg-emerald-500' : 'bg-gray-300'}`} />
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Shannon Entropy & Cryptographic Entropy Breakdowns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Search Space Entropy Card */}
            <div className="bg-gray-50/50 rounded-xl p-4 border border-gray-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Search Space Entropy</span>
                <HelpCircle className="w-3.5 h-3.5 text-gray-400" title="E = L * log2(Pool Size). Measures absolute brute-force difficulty." />
              </div>
              <div className="flex items-baseline space-x-1.5">
                <span className="font-mono text-xl font-bold text-gray-900">{cryptoEntropyDetails.entropy}</span>
                <span className="text-[10px] text-gray-500 font-medium">bits</span>
              </div>
              <p className="text-[10px] text-gray-500 leading-tight">
                Variety pool size of <strong className="text-gray-700">{cryptoEntropyDetails.poolSize} chars</strong>. {cryptoEntropyDetails.details}.
              </p>
            </div>

            {/* Shannon Entropy Card */}
            <div className="bg-gray-50/50 rounded-xl p-4 border border-gray-100 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Shannon Entropy</span>
                <HelpCircle className="w-3.5 h-3.5 text-gray-400" title="Calculates predictability based on character frequencies within the string." />
              </div>
              <div className="flex items-baseline space-x-1.5">
                <span className="font-mono text-xl font-bold text-gray-900">{shannonEntropy}</span>
                <span className="text-[10px] text-gray-500 font-medium">bits / char</span>
              </div>
              <p className="text-[10px] text-gray-500 leading-tight">
                Measures internal patterns. Repetitions drop Shannon entropy to near 0, signaling redundancy.
              </p>
            </div>

          </div>

          {/* Patterns & Compromise Warnings */}
          <div className="bg-amber-50/30 rounded-xl p-4 border border-amber-100/50 space-y-2.5 text-xs text-amber-900/90 leading-relaxed">
            <div className="font-semibold text-amber-900 flex items-center space-x-1.5 uppercase tracking-wider text-[10px]">
              <Activity className="w-3.5 h-3.5" />
              <span>Pattern & Compromise Report</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="flex justify-between items-center bg-white px-2.5 py-1.5 rounded-lg border border-gray-100">
                <span>Leaked List Matched:</span>
                <span className={`font-bold ${analysis.isCommon ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {analysis.isCommon ? `YES (#${analysis.commonRank})` : 'NO'}
                </span>
              </div>
              <div className="flex justify-between items-center bg-white px-2.5 py-1.5 rounded-lg border border-gray-100">
                <span>Keyboard Sliders:</span>
                <span className={`font-bold ${analysis.keyboardPatternDetected ? 'text-rose-500' : 'text-emerald-600'}`}>
                  {analysis.keyboardPatternDetected ? 'DETECTED' : 'CLEAN'}
                </span>
              </div>
              <div className="flex justify-between items-center bg-white px-2.5 py-1.5 rounded-lg border border-gray-100">
                <span>Alphabet/Numeric Chain:</span>
                <span className={`font-bold ${analysis.sequenceDetected ? 'text-rose-500' : 'text-emerald-600'}`}>
                  {analysis.sequenceDetected ? 'DETECTED' : 'CLEAN'}
                </span>
              </div>
              <div className="flex justify-between items-center bg-white px-2.5 py-1.5 rounded-lg border border-gray-100">
                <span>Direct Repetitions:</span>
                <span className={`font-bold ${analysis.repeatedDetected ? 'text-rose-500' : 'text-emerald-600'}`}>
                  {analysis.repeatedDetected ? 'DETECTED' : 'CLEAN'}
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Right Section: Real-world Brute-force estimators & dynamic recommendations */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
          
          {/* Brute Force Time Estimators */}
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 pb-2">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Attack Crack Times</span>
              <span className="text-[10px] text-gray-400 italic">Guesses per environment</span>
            </div>

            <div className="space-y-2.5">
              {[
                { 
                  name: "Online Throttled", 
                  desc: "Locks out after 100 attempts/hr", 
                  time: analysis.crackTimes.onlineThrottled,
                  color: "bg-emerald-50 border-emerald-100 text-emerald-900"
                },
                { 
                  name: "Online Unthrottled", 
                  desc: "API brute force (10k attempts/sec)", 
                  time: analysis.crackTimes.onlineUnthrottled,
                  color: "bg-gray-50 border-gray-150 text-gray-900"
                },
                { 
                  name: "Offline Slow-Hash", 
                  desc: "Targeted bcrypt hack (10k guesses/sec)", 
                  time: analysis.crackTimes.offlineBcrypt,
                  color: "bg-slate-50 border-slate-200 text-slate-900 font-medium"
                },
                { 
                  name: "Offline GPU Cluster", 
                  desc: "SHA-256 leaks (10 billion guesses/sec)", 
                  time: analysis.crackTimes.offlineGPU,
                  color: password.length > 0 && analysis.score < 50 
                    ? "bg-rose-50 border-rose-100 text-rose-900" 
                    : "bg-gray-50 border-gray-150 text-gray-900"
                }
              ].map((item, idx) => (
                <div key={idx} className={`p-3 rounded-xl border flex flex-col justify-between ${item.color}`}>
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold leading-none">{item.name}</span>
                    <span className="text-[9px] opacity-75">{item.desc}</span>
                  </div>
                  <div className="font-mono text-xs font-bold break-all mt-1.5 tracking-tight text-right select-all">
                    {item.time}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Feedbacks Panel */}
          <div className="bg-gray-50/50 rounded-xl p-4 border border-gray-100 space-y-3 flex-1 flex flex-col justify-between">
            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-gray-600 uppercase tracking-wider">Feedback & Action Plan</div>
              
              {/* Warnings List */}
              {analysis.warnings.length > 0 && (
                <div className="space-y-1.5">
                  {analysis.warnings.map((w, idx) => (
                    <div key={idx} className="flex items-start space-x-2 text-[11px] text-rose-700 bg-rose-50/50 p-2 rounded-lg border border-rose-100/30">
                      <ShieldAlert className="w-3.5 h-3.5 shrink-0 text-rose-500 mt-0.5" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Suggestions List */}
              {analysis.suggestions.length > 0 && (
                <div className="space-y-1.5">
                  {analysis.suggestions.map((s, idx) => (
                    <div key={idx} className="flex items-start space-x-2 text-[11px] text-indigo-950 bg-indigo-50/30 p-2 rounded-lg border border-indigo-100/30">
                      <Sparkles className="w-3.5 h-3.5 shrink-0 text-indigo-500 mt-0.5" />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Micro educational note */}
            {password.length > 0 && (
              <div className="border-t border-gray-150/50 pt-3 flex items-start space-x-2">
                <Info className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
                <p className="text-[10px] text-gray-500 leading-normal">
                  <strong>Did you know?</strong> An extra characters boost security substantially compared to adding special characters. Keep them long and customized!
                </p>
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
