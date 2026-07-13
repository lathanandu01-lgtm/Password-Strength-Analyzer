/**
 * Cryptographically Secure Alternative Password Generator
 * Generates both highly random strings and memorably strong Diceware passphrases
 * uses window.crypto.getRandomValues.
 */

import React, { useState, useEffect } from 'react';
import { RefreshCw, Copy, Check, Info, ShieldCheck, HelpCircle } from 'lucide-react';
import { generateAlternative, calculateCryptographicEntropy } from '../utils/crypto';
import { PasswordGeneratorOptions } from '../types';

export default function AlternativeGenerator() {
  const [genType, setGenType] = useState<'random' | 'diceware'>('diceware');
  const [randomLen, setRandomLen] = useState<number>(16);
  const [numWords, setNumWords] = useState<number>(4);
  const [wordSeparator, setWordSeparator] = useState<string>('-');
  const [useUppercase, setUseUppercase] = useState<boolean>(true);
  const [useDigits, setUseDigits] = useState<boolean>(true);
  const [useSymbols, setUseSymbols] = useState<boolean>(true);
  const [excludeSimilar, setExcludeSimilar] = useState<boolean>(true);

  const [generatedPassword, setGeneratedPassword] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [entropyResult, setEntropyResult] = useState<{ entropy: number; poolSize: number; details: string }>({ entropy: 0, poolSize: 0, details: "" });

  const handleGenerate = () => {
    const opts: PasswordGeneratorOptions = {
      length: randomLen,
      useUppercase,
      useLowercase: true,
      useDigits,
      useSymbols,
      excludeSimilar,
      type: genType,
      numWords,
      wordSeparator
    };
    const password = generateAlternative(opts);
    setGeneratedPassword(password);
    setCopied(false);

    // Calculate details for output
    const entDetails = calculateCryptographicEntropy(password);
    setEntropyResult(entDetails);
  };

  useEffect(() => {
    handleGenerate();
  }, [genType, randomLen, numWords, wordSeparator, useUppercase, useDigits, useSymbols, excludeSimilar]);

  const handleCopy = () => {
    if (!generatedPassword) return;
    navigator.clipboard.writeText(generatedPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Human-friendly strength estimation
  const getStrengthLabel = (entropy: number) => {
    if (entropy < 40) return { label: "Weak Alternative", color: "text-rose-600 bg-rose-50 border-rose-100" };
    if (entropy < 65) return { label: "Strong Alternative", color: "text-amber-700 bg-amber-50 border-amber-100" };
    if (entropy < 85) return { label: "Very Strong", color: "text-indigo-700 bg-indigo-50 border-indigo-100" };
    return { label: "Cryptographically Unbreakable", color: "text-emerald-700 bg-emerald-50 border-emerald-100" };
  };

  const strength = getStrengthLabel(entropyResult.entropy);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
      <div className="flex items-center space-x-3 mb-6">
        <div className="bg-emerald-50 p-2 rounded-lg text-emerald-600">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-display font-semibold text-gray-900">Secure Password Architect</h2>
          <p className="text-sm text-gray-500">Generate high-entropy credentials using cryptographically secure random numbers</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls Panel */}
        <div className="lg:col-span-5 space-y-6">
          {/* Mode selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Generation Methodology</label>
            <div className="grid grid-cols-2 gap-2 bg-gray-50 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setGenType('diceware')}
                className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all ${
                  genType === 'diceware'
                    ? 'bg-white text-gray-900 shadow-xs'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Diceware Passphrase
              </button>
              <button
                type="button"
                onClick={() => setGenType('random')}
                className={`py-2 px-3 text-xs font-semibold rounded-lg transition-all ${
                  genType === 'random'
                    ? 'bg-white text-gray-900 shadow-xs'
                    : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                Random Characters
              </button>
            </div>
          </div>

          {/* Conditional settings based on type */}
          {genType === 'diceware' ? (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-gray-600">Word Count: <span className="font-mono text-indigo-600 font-bold">{numWords}</span></label>
                  <span className="text-[11px] text-gray-400">NIST recommends 4+</span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="8"
                  value={numWords}
                  onChange={(e) => setNumWords(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-2">Word Separator</label>
                <select
                  value={wordSeparator}
                  onChange={(e) => setWordSeparator(e.target.value)}
                  className="w-full text-xs bg-gray-50 border border-gray-200 rounded-lg p-2.5 text-gray-800 font-mono outline-hidden focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                >
                  <option value="-">Hyphen ( - )</option>
                  <option value=".">Dot ( . )</option>
                  <option value="_">Underscore ( _ )</option>
                  <option value=" ">Space (   )</option>
                  <option value="">None (Concat)</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-semibold text-gray-600">Length: <span className="font-mono text-indigo-600 font-bold">{randomLen}</span></label>
                  <span className="text-[11px] text-gray-400">Aim for 12+</span>
                </div>
                <input
                  type="range"
                  min="8"
                  max="32"
                  value={randomLen}
                  onChange={(e) => setRandomLen(parseInt(e.target.value))}
                  className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              <div className="space-y-2 pt-2">
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Parameters</label>
                
                <label className="flex items-center space-x-2.5 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useUppercase}
                    onChange={(e) => setUseUppercase(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 bg-gray-50 border-gray-300 rounded-sm focus:ring-indigo-500 focus:ring-2"
                  />
                  <span>Include Uppercase letters (A-Z)</span>
                </label>

                <label className="flex items-center space-x-2.5 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useDigits}
                    onChange={(e) => setUseDigits(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 bg-gray-50 border-gray-300 rounded-sm focus:ring-indigo-500 focus:ring-2"
                  />
                  <span>Include Digits (0-9)</span>
                </label>

                <label className="flex items-center space-x-2.5 text-xs text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useSymbols}
                    onChange={(e) => setUseSymbols(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 bg-gray-50 border-gray-300 rounded-sm focus:ring-indigo-500 focus:ring-2"
                  />
                  <span>Include Symbols (!@#$%)</span>
                </label>

                <label className="flex items-center space-x-2.5 text-xs text-gray-700 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={excludeSimilar}
                    onChange={(e) => setExcludeSimilar(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 bg-gray-50 border-gray-300 rounded-sm focus:ring-indigo-500 focus:ring-2"
                  />
                  <span className="text-gray-500">Exclude similar characters (l, 1, I, o, 0)</span>
                </label>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleGenerate}
            className="w-full bg-gray-900 hover:bg-gray-950 text-white font-medium text-xs py-3 px-4 rounded-xl flex items-center justify-center space-x-2 transition-all shadow-xs"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Generate New Alternative</span>
          </button>
        </div>

        {/* Display Output & Entropy breakdown */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="bg-gray-50/50 rounded-2xl border border-gray-100 p-6 space-y-5">
            <div>
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider block mb-2">Cryptographic Core Output</span>
              <div className="flex items-center space-x-3 bg-white p-4 rounded-xl border border-gray-100 shadow-2xs">
                <div className="font-mono text-base md:text-lg text-indigo-900 font-semibold break-all select-all flex-1">
                  {generatedPassword}
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  title="Copy password"
                  className="bg-gray-50 hover:bg-gray-100 text-gray-600 hover:text-indigo-600 p-2.5 rounded-lg border border-gray-100 transition-all shrink-0 relative"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              {copied && <span className="text-[11px] text-emerald-600 font-semibold mt-1.5 block">Copied securely to clipboard!</span>}
            </div>

            {/* Live Entropy Evaluation */}
            <div className="border-t border-gray-100 pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-500">Entropy Evaluation</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${strength.color}`}>
                  {strength.label}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-2xs">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase">Entropy bits</span>
                  <div className="font-mono text-xl font-bold text-gray-900">{entropyResult.entropy} bits</div>
                </div>
                <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-2xs">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase">Pool size (R)</span>
                  <div className="font-mono text-xl font-bold text-gray-900">{entropyResult.poolSize} characters</div>
                </div>
              </div>

              <p className="text-xs text-gray-500 leading-relaxed">
                This alternative generates <strong className="text-gray-900">{Math.pow(2, entropyResult.entropy).toExponential(1)}</strong> total unique combinations. It is completely safe from GPU or parallel supercomputing attacks.
              </p>
            </div>
          </div>

          {/* Educational Note */}
          <div className="bg-indigo-50/50 border border-indigo-100 rounded-xl p-4 flex items-start space-x-3">
            <Info className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
            <div className="text-xs text-indigo-900/90 leading-relaxed">
              <strong>Internship Concept: True Randomness</strong><br />
              Unlike standard <code className="bg-indigo-100/50 px-1 rounded text-indigo-800 text-[10px]">Math.random()</code> (which uses predictable PRNG algorithms and can be forecasted by attackers), this tool utilizes <code className="bg-indigo-100/50 px-1 rounded text-indigo-800 text-[10px]">crypto.getRandomValues()</code>. It queries the system's entropy pool, making the passwords genuinely cryptographically secure and unguessable.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
