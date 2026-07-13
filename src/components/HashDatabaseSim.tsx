/**
 * Simulated Database Reuse Prevention Console.
 * Demonstrates how enterprise databases check against password histories using hashes,
 * ensuring no plaintexts are stored or exposed.
 */

import React, { useState, useEffect } from 'react';
import { Database, ShieldAlert, ShieldCheck, Key, Plus, RefreshCw, Trash2, HelpCircle } from 'lucide-react';
import { sha256, calculateCryptographicEntropy, analyzePassword } from '../utils/crypto';
import { HistoryItem } from '../types';

interface TestedPasswordItem {
  id: string;
  passwordText: string;
  maskedPassword: string;
  entropy: number;
  score: number;
  timestamp: string;
  status: 'passed' | 'reused' | 'weak';
  label: string;
}

export default function HashDatabaseSim() {
  const [dbHistory, setDbHistory] = useState<HistoryItem[]>([
    {
      timestamp: '2026-05-01 09:12',
      sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', // empty
      maskedPassword: '••••••••',
      label: 'Initial Setup'
    }
  ]);

  const [registerInput, setRegisterInput] = useState<string>('');
  const [registerLabel, setRegisterLabel] = useState<string>('My Corporate Account');
  const [testInput, setTestInput] = useState<string>('');
  
  const [isHashing, setIsHashing] = useState<boolean>(false);
  const [registeredHash, setRegisteredHash] = useState<string>('');
  const [currentTestHash, setCurrentTestHash] = useState<string>('');
  const [comparisonResult, setComparisonResult] = useState<{
    checked: boolean;
    matched: boolean;
    matchedIndex?: number;
    hash?: string;
  }>({ checked: false, matched: false });

  const [testedHistory, setTestedHistory] = useState<TestedPasswordItem[]>([
    {
      id: 'init-1',
      passwordText: '123456',
      maskedPassword: '1****6',
      entropy: 11.6,
      score: 5,
      timestamp: '09:02:10',
      status: 'weak',
      label: 'Initial Simple Attempt'
    },
    {
      id: 'init-2',
      passwordText: 'soccer123',
      maskedPassword: 's*******3',
      entropy: 33.2,
      score: 15,
      timestamp: '09:03:15',
      status: 'reused',
      label: 'Reused Corporate pass'
    },
    {
      id: 'init-3',
      passwordText: 'SuperSecret99!',
      maskedPassword: 'S************!',
      entropy: 78.4,
      score: 75,
      timestamp: '09:05:40',
      status: 'passed',
      label: 'Complex String'
    },
    {
      id: 'init-4',
      passwordText: 'correct-horse-battery-staple',
      maskedPassword: 'c**************************e',
      entropy: 131.1,
      score: 100,
      timestamp: '09:08:22',
      status: 'passed',
      label: 'Diceware Passphrase'
    }
  ]);
  const [hoveredBar, setHoveredBar] = useState<TestedPasswordItem | null>(null);

  const logTestedPassword = (pwd: string, status: 'passed' | 'reused' | 'weak', customLabel?: string) => {
    if (!pwd || !pwd.trim()) return;
    
    setTestedHistory(prev => {
      if (prev.length > 0 && prev[prev.length - 1].passwordText === pwd) {
        return prev;
      }
      
      const analysis = analyzePassword(pwd);
      const { entropy } = calculateCryptographicEntropy(pwd);
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
      
      const l = pwd.length;
      const masked = l <= 2 
        ? '••' 
        : pwd[0] + '•'.repeat(l - 2) + pwd[l - 1];

      const newItem: TestedPasswordItem = {
        id: `test-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        passwordText: pwd,
        maskedPassword: masked,
        entropy: parseFloat(entropy.toFixed(1)),
        score: analysis.score,
        timestamp: timeStr,
        status,
        label: customLabel || `Test #${prev.length + 1}`
      };
      
      return [...prev, newItem];
    });
  };

  // Pre-populate database with some realistic old password hashes
  useEffect(() => {
    async function seedHistory() {
      const p1 = "soccer123";
      const p2 = "SuperSecret99!";
      const h1 = await sha256(p1);
      const h2 = await sha256(p2);
      
      setDbHistory([
        {
          timestamp: '2026-02-15 14:22',
          sha256Hash: h1,
          maskedPassword: 's********3',
          label: 'Q1 Corporate Account'
        },
        {
          timestamp: '2026-05-10 08:45',
          sha256Hash: h2,
          maskedPassword: 'S*************!',
          label: 'Q2 VPN Access'
        }
      ]);
    }
    seedHistory();
  }, []);

  // Live calculation of current registration hash
  useEffect(() => {
    if (!registerInput) {
      setRegisteredHash('');
      return;
    }
    setIsHashing(true);
    const timeout = setTimeout(async () => {
      const hash = await sha256(registerInput);
      setRegisteredHash(hash);
      setIsHashing(false);
    }, 150);
    return () => clearTimeout(timeout);
  }, [registerInput]);

  // Live comparison for test/rotation input
  useEffect(() => {
    if (!testInput) {
      setComparisonResult({ checked: false, matched: false });
      setCurrentTestHash('');
      return;
    }

    const timeout = setTimeout(async () => {
      const hash = await sha256(testInput);
      setCurrentTestHash(hash);
      
      const matchedIndex = dbHistory.findIndex(item => item.sha256Hash === hash);
      const matched = matchedIndex !== -1;

      setComparisonResult({
        checked: true,
        matched,
        matchedIndex: matched ? matchedIndex : undefined,
        hash
      });
    }, 200);

    return () => clearTimeout(timeout);
  }, [testInput, dbHistory]);

  // Debounce-log tested passwords to session history
  useEffect(() => {
    if (!testInput || !testInput.trim()) return;

    const timeout = setTimeout(async () => {
      const hash = await sha256(testInput);
      const matched = dbHistory.some(item => item.sha256Hash === hash);
      const analysis = analyzePassword(testInput);
      
      let status: 'passed' | 'reused' | 'weak' = 'passed';
      if (matched) {
        status = 'reused';
      } else if (analysis.score < 30 || analysis.isCommon) {
        status = 'weak';
      }

      logTestedPassword(testInput, status, "Candidate Check");
    }, 1000); // 1-second delay so we log the final password

    return () => clearTimeout(timeout);
  }, [testInput, dbHistory]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerInput.trim()) return;

    const hash = await sha256(registerInput);
    
    // Mask password: keep first and last chars, replace others with bullets
    const l = registerInput.length;
    const masked = l <= 2 
      ? '••' 
      : registerInput[0] + '•'.repeat(l - 2) + registerInput[l - 1];

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newItem: HistoryItem = {
      timestamp: formattedDate,
      sha256Hash: hash,
      maskedPassword: masked,
      label: registerLabel.trim() || 'Custom Credential'
    };

    setDbHistory(prev => [newItem, ...prev]);

    // Log to entropy growth chart
    const analysis = analyzePassword(registerInput);
    const status = analysis.isCommon ? 'weak' : 'passed';
    logTestedPassword(registerInput, status, registerLabel.trim() || 'Registered PW');

    setRegisterInput('');
    setRegisterLabel('Corporate Account');
  };

  const handleClearHistory = () => {
    setDbHistory([]);
  };

  const handleDeleteItem = (indexToDelete: number) => {
    setDbHistory(prev => prev.filter((_, idx) => idx !== indexToDelete));
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
      <div className="flex items-center space-x-3 mb-6">
        <div className="bg-amber-50 p-2 rounded-lg text-amber-600">
          <Database className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-display font-semibold text-gray-900">Database Reuse Prevention Console</h2>
          <p className="text-sm text-gray-500">Simulate how enterprise security policies prevent reusing past credentials using irreversible hashing</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Interactive Hashing Simulations */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Step 1: Simulated Registration (Add Old Passwords to History) */}
          <div className="bg-gray-50/50 p-5 rounded-2xl border border-gray-100 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Step 1: Populating Database History</span>
              <span className="text-[10px] text-indigo-600 font-semibold bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">Server side mimicking</span>
            </div>
            
            <p className="text-xs text-gray-500 leading-relaxed">
              Register passwords here to populate your "secure password database". The system immediately converts them to SHA-256 hashes. Only the hashes are retained!
            </p>

            <form onSubmit={handleRegister} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">Enter Past Password</label>
                  <input
                    type="text"
                    value={registerInput}
                    onChange={(e) => setRegisterInput(e.target.value)}
                    placeholder="e.g. my_old_secret_1!"
                    className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2.5 font-mono outline-hidden focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-gray-500 mb-1">Label (e.g. Active Directory Q1)</label>
                  <input
                    type="text"
                    value={registerLabel}
                    onChange={(e) => setRegisterLabel(e.target.value)}
                    placeholder="e.g. AD Q1 Access"
                    className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2.5 outline-hidden focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>

              {registerInput && (
                <div className="bg-white p-3 rounded-lg border border-gray-100 text-[11px] font-mono space-y-1">
                  <div className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Live SHA-256 Hashing output:</div>
                  <div className="text-indigo-600 break-all">{registeredHash || 'Hashing...'}</div>
                </div>
              )}

              <button
                type="submit"
                disabled={!registerInput}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-medium text-xs py-2 px-4 rounded-xl flex items-center justify-center space-x-1.5 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Simulate Registration (Store Hash Only)</span>
              </button>
            </form>
          </div>

          {/* Step 2: Validate New Password (The actual reuse prevention test) */}
          <div className="bg-gray-50/50 p-5 rounded-2xl border border-gray-100 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Step 2: Password Rotation Attempt</span>
              <span className="text-[10px] text-amber-600 font-semibold bg-amber-50 border border-amber-100 px-2 py-0.5 rounded-full">The security check</span>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">
              Now, try to "change" your password by entering a new candidate. The system will hash it and compare it to the database hashes.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-semibold text-gray-500 mb-1">Candidate New Password</label>
                <input
                  type="text"
                  value={testInput}
                  onChange={(e) => setTestInput(e.target.value)}
                  placeholder="Type a password to test if reuse is blocked..."
                  className="w-full text-xs bg-white border border-gray-200 rounded-lg p-2.5 font-mono outline-hidden focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
                {testInput && (
                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={async () => {
                        const hash = await sha256(testInput);
                        const matched = dbHistory.some(item => item.sha256Hash === hash);
                        const analysis = analyzePassword(testInput);
                        let status: 'passed' | 'reused' | 'weak' = 'passed';
                        if (matched) status = 'reused';
                        else if (analysis.score < 30 || analysis.isCommon) status = 'weak';
                        logTestedPassword(testInput, status, "Candidate Manual Check");
                      }}
                      className="text-[10px] bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold py-1 px-2.5 border border-indigo-150 rounded-lg transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <span>⚡ Push to Entropy Chart Now</span>
                    </button>
                  </div>
                )}
              </div>

              {testInput && (
                <div className="space-y-3">
                  {/* Live Hash */}
                  <div className="bg-white p-3 rounded-lg border border-gray-100 text-[11px] font-mono space-y-1">
                    <div className="text-gray-400 text-[10px] uppercase font-bold tracking-wider">Computed Candidate Hash:</div>
                    <div className="text-gray-700 break-all">{currentTestHash || 'Hashing...'}</div>
                  </div>

                  {/* Results box */}
                  {comparisonResult.checked && (
                    <div className={`p-4 rounded-xl border flex items-start space-x-3 transition-all ${
                      comparisonResult.matched 
                        ? 'bg-rose-50 border-rose-100 text-rose-900' 
                        : 'bg-emerald-50 border-emerald-100 text-emerald-950'
                    }`}>
                      {comparisonResult.matched ? (
                        <>
                          <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-bold text-xs uppercase tracking-wider">❌ Password Reuse Detected & Blocked!</div>
                            <p className="text-xs mt-1 leading-relaxed text-rose-800">
                              This password matches the record <strong className="text-rose-900">"{dbHistory[comparisonResult.matchedIndex!].label}"</strong>. 
                              The database compared hashes and safely rejected this change. Plaintexts were never stored!
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                          <div>
                            <div className="font-bold text-xs uppercase tracking-wider">✅ Policy Passed: Secure Password Candidate</div>
                            <p className="text-xs mt-1 leading-relaxed text-emerald-800">
                              This password hash matches 0 items in your past password history list. It is safe to proceed with the password change!
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Side: Stored Hashed Database Dump */}
        <div className="lg:col-span-5 flex flex-col h-full justify-between">
          <div className="bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 p-5 flex-1 flex flex-col">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4 shrink-0">
              <div className="flex items-center space-x-2">
                <Database className="w-4 h-4 text-amber-500" />
                <span className="font-mono text-xs font-bold tracking-wider text-slate-300">USER_PASS_HISTORY</span>
              </div>
              <button
                type="button"
                onClick={handleClearHistory}
                disabled={dbHistory.length === 0}
                className="text-slate-500 hover:text-rose-400 disabled:opacity-30 p-1.5 rounded transition-colors"
                title="Clear Database"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* List items */}
            <div className="space-y-3 overflow-y-auto max-h-[360px] flex-1 pr-1 font-mono text-[11px]">
              {dbHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12 text-slate-600">
                  <Database className="w-8 h-8 mb-2 opacity-30" />
                  <span>No hashes stored.</span>
                  <span className="text-[9px] mt-1">Register some passwords on the left!</span>
                </div>
              ) : (
                dbHistory.map((item, idx) => (
                  <div key={idx} className="bg-slate-950 border border-slate-800/80 rounded-lg p-3 space-y-1.5 relative group">
                    <button
                      type="button"
                      onClick={() => handleDeleteItem(idx)}
                      className="absolute top-2 right-2 text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Delete record"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <div className="flex justify-between items-center text-slate-400 text-[10px]">
                      <span className="text-amber-500 font-bold">{item.label}</span>
                      <span>{item.timestamp}</span>
                    </div>
                    <div className="text-slate-300 flex justify-between">
                      <span>Masked:</span>
                      <span className="font-bold text-slate-400">{item.maskedPassword}</span>
                    </div>
                    <div className="space-y-0.5">
                      <div className="text-slate-500 text-[9px] uppercase font-bold tracking-wider">SHA-256 Hash Hex:</div>
                      <div className="text-emerald-400 bg-slate-900/50 p-1.5 rounded border border-emerald-950/40 break-all select-all leading-tight">
                        {item.sha256Hash}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-4 border-t border-slate-800 pt-3 text-[10px] text-slate-500 text-center shrink-0">
              ⚡ Safe Cryptographic Storage Mimicry
            </div>
          </div>
        </div>

      </div>

      {/* Dynamic Session Entropy Growth Dashboard Section */}
      <div className="mt-8 border-t border-gray-150 pt-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-indigo-100 uppercase">Live Session Telemetry</span>
              <h3 className="text-lg font-display font-bold text-gray-950">Password Entropy Growth Chart</h3>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Visualizing the cryptographic strength (entropy in bits) of your tested passwords in chronological order. Watch the growth curve as you design better phrases!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTestedHistory([])}
            disabled={testedHistory.length === 0}
            className="self-start sm:self-center text-[11px] bg-gray-50 hover:bg-gray-105 disabled:opacity-30 border border-gray-200 text-gray-600 font-semibold py-1.5 px-3 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Session Chart</span>
          </button>
        </div>

        {testedHistory.length === 0 ? (
          <div className="bg-gray-50/50 rounded-2xl border border-gray-150 border-dashed p-10 text-center flex flex-col items-center justify-center">
            <Database className="w-10 h-10 text-gray-300 mb-3 animate-pulse" />
            <h4 className="font-semibold text-sm text-gray-700">No tested passwords in session chart</h4>
            <p className="text-xs text-gray-500 mt-1 max-w-sm">
              Type in "Candidate New Password" or register a password in the inputs above to automatically populate the growth chart.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-gray-50/50 border border-gray-100 rounded-2xl p-5 md:p-6">
            
            {/* Chart Area - 8 columns */}
            <div className="lg:col-span-8 space-y-3 flex flex-col justify-between">
              
              {/* The Graph Visual Grid */}
              <div className="relative h-48 bg-white border border-gray-150 rounded-xl px-4 pt-8 pb-3 shadow-3xs flex items-end justify-between gap-1.5 md:gap-3 group/chart">
                
                {/* Horizontal Guide Lines */}
                <div className="absolute inset-x-0 top-[25%] border-b border-dashed border-gray-100 pointer-events-none" />
                <div className="absolute inset-x-0 top-[50%] border-b border-dashed border-gray-100 pointer-events-none" />
                <div className="absolute inset-x-0 top-[75%] border-b border-dashed border-gray-100 pointer-events-none" />
                
                {/* Guide Labels */}
                <div className="absolute left-2 top-2 text-[9px] font-mono text-gray-400 select-none bg-white/80 px-1 rounded">
                  Max: {Math.max(120, ...testedHistory.map(h => h.entropy)).toFixed(0)} bits
                </div>
                <div className="absolute left-2 top-[50%] -translate-y-1/2 text-[9px] font-mono text-gray-400 select-none bg-white/80 px-1 rounded">
                  80 bits (NIST Cryptographic standard)
                </div>
                <div className="absolute left-2 bottom-6 text-[9px] font-mono text-gray-400 select-none bg-white/80 px-1 rounded">
                  40 bits (Vulnerable limit)
                </div>

                {/* Interactive Columns/Bars */}
                <div className="flex items-end w-full h-full gap-2 md:gap-3.5 pt-4">
                  {testedHistory.map((item, index) => {
                    const maxEntropy = Math.max(120, ...testedHistory.map(h => h.entropy));
                    const percentHeight = Math.min(100, Math.max(5, (item.entropy / maxEntropy) * 100));
                    
                    let barColorClass = "bg-emerald-500 hover:bg-emerald-400 border-emerald-600/20 text-emerald-950";
                    if (item.status === "reused") {
                      barColorClass = "bg-rose-500 hover:bg-rose-400 border-rose-600/20 text-rose-950";
                    } else if (item.status === "weak") {
                      barColorClass = "bg-amber-500 hover:bg-amber-400 border-amber-600/20 text-amber-950";
                    }
                    
                    const isHovered = hoveredBar?.id === item.id;

                    return (
                      <div
                        key={item.id}
                        onMouseEnter={() => setHoveredBar(item)}
                        onMouseLeave={() => setHoveredBar(null)}
                        className="flex-1 flex flex-col items-center h-full justify-end group/bar cursor-pointer"
                      >
                        {/* Bar Segment */}
                        <div
                          style={{ height: `${percentHeight}%` }}
                          className={`w-full rounded-t-md transition-all duration-300 relative border-x border-t ${barColorClass} ${
                            isHovered 
                              ? "brightness-110 scale-x-[1.05] shadow-xs" 
                              : "opacity-85 hover:opacity-100"
                          }`}
                        >
                          {/* Inside Bar Mini bits info on high bars */}
                          {percentHeight > 30 && (
                            <span className="absolute inset-x-0 -top-6 text-center text-[10px] font-bold font-mono text-gray-750 scale-0 group-hover/bar:scale-100 transition-transform bg-white/95 border border-gray-150 px-1 py-0.5 rounded shadow-2xs z-10">
                              {item.entropy}b
                            </span>
                          )}
                        </div>
                        
                        {/* Label underneath */}
                        <span className="text-[9px] font-mono text-gray-400 mt-1.5 truncate max-w-[45px] text-center select-none">
                          #{index + 1}
                        </span>
                      </div>
                    );
                  })}
                </div>

              </div>

              {/* Chart Legend */}
              <div className="flex flex-wrap items-center gap-4 text-[10px] text-gray-500 px-1">
                <span className="font-semibold uppercase tracking-wider text-[9px] text-gray-400">Legend:</span>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded bg-emerald-500" />
                  <span>Strong / Acceptable (&gt;= 40 bits)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded bg-amber-500" />
                  <span>Vulnerable / Weak (&lt; 40 bits)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded bg-rose-500" />
                  <span>Blocked / Reused Hash</span>
                </div>
              </div>

            </div>

            {/* Inspector details panel - 4 columns */}
            <div className="lg:col-span-4 bg-white rounded-xl border border-gray-150 p-4 shadow-3xs flex flex-col justify-between">
              {(() => {
                const activeInspectionItem = hoveredBar || (testedHistory.length > 0 ? testedHistory[testedHistory.length - 1] : null);
                if (activeInspectionItem) {
                  return (
                    <div className="space-y-4">
                      <div className="border-b border-gray-100 pb-2 flex justify-between items-center">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">Active telemetry Audit</span>
                        <span className="text-[10px] font-mono text-gray-400">{activeInspectionItem.timestamp}</span>
                      </div>

                      <div className="space-y-2">
                        <div>
                          <span className="text-[10px] font-semibold text-gray-400 uppercase block mb-0.5">Context label</span>
                          <div className="text-xs font-bold text-gray-800 leading-tight">{activeInspectionItem.label}</div>
                        </div>

                        <div>
                          <span className="text-[10px] font-semibold text-gray-400 uppercase block mb-0.5">Masked Input</span>
                          <div className="text-xs font-mono font-bold text-gray-600">{activeInspectionItem.maskedPassword}</div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div className="bg-gray-50 p-2 rounded-lg border border-gray-100">
                            <span className="text-[9px] font-semibold text-gray-400 uppercase block leading-none mb-1">Entropy</span>
                            <span className="font-mono text-xs font-bold text-gray-900">{activeInspectionItem.entropy} bits</span>
                          </div>
                          <div className="bg-gray-50 p-2 rounded-lg border border-gray-100">
                            <span className="text-[9px] font-semibold text-gray-400 uppercase block leading-none mb-1">Strength</span>
                            <span className="font-mono text-xs font-bold text-gray-900">{activeInspectionItem.score}/100</span>
                          </div>
                        </div>
                      </div>

                      {/* Status evaluation */}
                      <div className={`p-3 rounded-lg border text-[11px] leading-tight flex items-start gap-2 ${
                        activeInspectionItem.status === 'passed'
                          ? 'bg-emerald-50 border-emerald-100 text-emerald-800'
                          : activeInspectionItem.status === 'reused'
                          ? 'bg-rose-50 border-rose-100 text-rose-800'
                          : 'bg-amber-50 border-amber-100 text-amber-800'
                      }`}>
                        <div className="font-bold uppercase shrink-0">
                          {activeInspectionItem.status === 'passed' ? 'PASS:' : activeInspectionItem.status === 'reused' ? 'REUSE:' : 'WEAK:'}
                        </div>
                        <div>
                          {activeInspectionItem.status === 'passed' && "Meets security guidelines. Highly resilient against dictionary and brute-force checks."}
                          {activeInspectionItem.status === 'reused' && "Change blocked! Matches past password hashes. Safely prevented reuse."}
                          {activeInspectionItem.status === 'weak' && "Highly vulnerable. Susceptible to dictionary or patterns."}
                        </div>
                      </div>
                    </div>
                  );
                }
                return (
                  <div className="h-full flex items-center justify-center text-center py-6 text-gray-400">
                    <span className="text-xs">Hover over any bar to inspect telemetry.</span>
                  </div>
                );
              })()}
              <div className="text-[9px] text-gray-400 mt-2 text-center pt-2 border-t border-gray-100 font-mono">
                Session Telemetry Log Core
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}
