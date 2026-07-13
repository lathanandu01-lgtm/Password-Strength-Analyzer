/**
 * Interactive Educational Academy.
 * Provides deep insights into entropy, hashing, salting, database security, and modern NIST standards.
 * Perfect for a cryptography or web development internship report!
 */

import React, { useState, useEffect } from 'react';
import { BookOpen, ShieldCheck, Key, RefreshCw, Layers, Award, Terminal, ShieldAlert, Newspaper, ExternalLink, Globe, Clock } from 'lucide-react';

export default function EducationalAcademy() {
  const [activeTopic, setActiveTopic] = useState<'entropy' | 'hashing' | 'salting' | 'nist' | 'rotation' | 'news'>('entropy');
  
  const [newsData, setNewsData] = useState<any | null>(null);
  const [loadingNews, setLoadingNews] = useState<boolean>(false);
  const [newsError, setNewsError] = useState<string | null>(null);

  const fetchNews = async () => {
    setLoadingNews(true);
    setNewsError(null);
    try {
      const res = await fetch("/api/security-news");
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      const data = await res.json();
      setNewsData(data);
    } catch (err: any) {
      console.error(err);
      setNewsError(err.message || "Could not retrieve latest security news feed.");
    } finally {
      setLoadingNews(false);
    }
  };

  useEffect(() => {
    if (activeTopic === 'news' && !newsData && !loadingNews) {
      fetchNews();
    }
  }, [activeTopic]);

  const topics = [
    {
      id: 'entropy' as const,
      title: 'Password Entropy Math',
      icon: Key,
      summary: 'Learn how guessing complexity is measured in bits of information.'
    },
    {
      id: 'hashing' as const,
      title: 'Hashing vs Encryption',
      icon: Terminal,
      summary: 'Why servers must never encrypt your password, only hash it with a slow algorithm.'
    },
    {
      id: 'salting' as const,
      title: 'Cryptographic Salting',
      icon: Layers,
      summary: 'How salting prevents precomputed rainbow table lookups and hash matching.'
    },
    {
      id: 'nist' as const,
      title: 'Modern NIST Guidelines',
      icon: ShieldCheck,
      summary: 'Why older complexity guidelines (like forced numbers and symbols) are now obsolete.'
    },
    {
      id: 'rotation' as const,
      title: 'Secure Reuse Prevention',
      icon: RefreshCw,
      summary: 'How databases safely check for old passwords without storing plaintexts.'
    },
    {
      id: 'news' as const,
      title: 'NIST & Security News',
      icon: Newspaper,
      summary: 'Real-time grounded search on the latest NIST guidelines & password standards.'
    }
  ];

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
      <div className="flex items-center space-x-3 mb-6">
        <div className="bg-indigo-50 p-2 rounded-lg text-indigo-600">
          <BookOpen className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-2xl font-display font-semibold text-gray-900">Cryptographic Study Hub</h2>
          <p className="text-sm text-gray-500">Perfect reference materials for your internship on password security & web development</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Navigation Sidebar */}
        <div className="lg:col-span-4 space-y-2">
          {topics.map((t) => {
            const Icon = t.icon;
            const isSelected = activeTopic === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTopic(t.id)}
                className={`w-full text-left p-4 rounded-xl transition-all border ${
                  isSelected
                    ? 'bg-indigo-50/60 border-indigo-200 text-indigo-900 shadow-xs'
                    : 'bg-gray-50/50 hover:bg-gray-50 border-transparent text-gray-700'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`p-1.5 rounded-lg mt-0.5 ${isSelected ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-200 text-gray-500'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm leading-tight">{t.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{t.summary}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Content Pane */}
        <div className="lg:col-span-8 bg-gray-50/50 rounded-2xl border border-gray-100 p-6 md:p-8">
          {activeTopic === 'entropy' && (
            <div className="space-y-6">
              <div>
                <span className="bg-indigo-100 text-indigo-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">Mathematics of Entropy</span>
                <h3 className="text-xl font-display font-bold text-gray-950 mt-2">How Entropy Measures Guessing Space</h3>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                  Cryptographers measure password strength using <strong>Entropy</strong> (specifically search-space entropy, measured in bits). It represents the number of binary decisions required to guess a password by brute force.
                </p>
              </div>

              {/* Entropy Formula Display */}
              <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs font-mono text-center">
                <div className="text-xs text-gray-400 uppercase tracking-wider mb-2">Entropy Formula</div>
                <div className="text-lg md:text-xl font-bold text-indigo-600 mb-1">E = L × log₂(R)</div>
                <div className="text-xs text-gray-500">
                  Where <span className="text-indigo-500 font-semibold">L</span> is length and <span className="text-indigo-500 font-semibold">R</span> is character pool size (variety).
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-sm text-gray-900 uppercase tracking-wider">Why Length Matters More than Variety</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Notice that length <code className="bg-white px-1.5 py-0.5 rounded border text-indigo-600 text-xs font-semibold">L</code> acts as a linear multiplier, whereas variety <code className="bg-white px-1.5 py-0.5 rounded border text-indigo-600 text-xs font-semibold">R</code> is inside a logarithm. This means doubling a password's length <strong>doubles</strong> its entropy bits, but doubling the pool size (adding symbols/caps) only adds a small fraction!
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-white p-4 rounded-xl border border-gray-100">
                  <div>
                    <span className="font-semibold block text-gray-800 mb-1">Standard Pool Sizes (R):</span>
                    <ul className="list-disc list-inside space-y-1 text-gray-600">
                      <li>Lowercase only: R = 26</li>
                      <li>Alphanumeric: R = 62</li>
                      <li>Alphanumeric + Symbols: R = 95</li>
                    </ul>
                  </div>
                  <div>
                    <span className="font-semibold block text-gray-800 mb-1">Entropy Levels (E):</span>
                    <ul className="list-disc list-inside space-y-1 text-gray-600">
                      <li>&lt; 40 bits: Weak (Instantly crackable)</li>
                      <li>50 - 70 bits: Medium (Safe for simple logins)</li>
                      <li>80+ bits: Cryptographically Unbreakable</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTopic === 'hashing' && (
            <div className="space-y-6">
              <div>
                <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">Security Arch</span>
                <h3 className="text-xl font-display font-bold text-gray-950 mt-2">Hashing vs. Encryption</h3>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                  In web development, a fundamental rule is: <strong>Passwords are never encrypted. They are strictly hashed.</strong>
                </p>
              </div>

              {/* Hashing vs Encryption Diagram */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-xs">
                  <div className="flex items-center space-x-2 text-rose-600 font-semibold text-xs uppercase tracking-wider mb-2">
                    <div className="w-1.5 h-1.5 bg-rose-600 rounded-full" />
                    <span>Encryption (Two-way)</span>
                  </div>
                  <p className="text-xs text-gray-500 mb-3">
                    Reversible. Requires a secret key. If an attacker gains the database and the key, they can decrypt everyone's password back into plain text.
                  </p>
                  <div className="bg-rose-50/50 p-2.5 rounded text-[11px] font-mono text-rose-800 border border-rose-100">
                    Plaintext ⇄ Encrypted ⇄ Plaintext
                  </div>
                </div>

                <div className="bg-white border border-gray-100 rounded-xl p-4 shadow-xs">
                  <div className="flex items-center space-x-2 text-emerald-600 font-semibold text-xs uppercase tracking-wider mb-2">
                    <div className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />
                    <span>Hashing (One-way)</span>
                  </div>
                  <p className="text-xs text-gray-500 mb-3">
                    Irreversible. Math-based mathematical compression. Even the server operator cannot retrieve the password; they only compare incoming hashes.
                  </p>
                  <div className="bg-emerald-50/50 p-2.5 rounded text-[11px] font-mono text-emerald-800 border border-emerald-100">
                    Plaintext ➔ Hash ➔ (No reverse!)
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-sm text-gray-900 uppercase tracking-wider">Why use Slow Hashes (bcrypt, Argon2) instead of SHA-256?</h4>
                <p className="text-sm text-gray-600 leading-relaxed">
                  General purpose hash functions like <strong>MD5, SHA-1, and SHA-256</strong> are designed to be extremely fast (for checking integrity of gigabytes of data). Because they are fast, attackers can guess billions of hashes per second using GPUs.
                </p>
                <p className="text-sm text-gray-600 leading-relaxed">
                  For password storage, we use <strong>Key Derivation Functions</strong> (KDFs) like <strong>bcrypt, scrypt, or Argon2</strong>. They are intentionally designed to be slow, memory-hard, and computationally expensive. This limits an attacker with custom hardware to just a few thousand guesses per second, neutralizing brute force.
                </p>
              </div>
            </div>
          )}

          {activeTopic === 'salting' && (
            <div className="space-y-6">
              <div>
                <span className="bg-purple-100 text-purple-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">Defeating Rainbow Tables</span>
                <h3 className="text-xl font-display font-bold text-gray-950 mt-2">What is Cryptographic Salting?</h3>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                  If two users have the same password <code className="bg-white px-1.5 py-0.5 rounded border text-indigo-600 text-xs">soccer123</code>, they would generate the exact same SHA-256 hash in the database.
                </p>
              </div>

              <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs text-sm space-y-4">
                <div className="flex items-center justify-between border-b border-gray-50 pb-3">
                  <div className="font-semibold text-gray-700">Without Salt:</div>
                  <div className="font-mono text-rose-600 text-xs">hash("soccer123") = aa8f33d4...</div>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div className="font-semibold text-gray-700">With Salt (Random string per user):</div>
                  <div className="font-mono text-emerald-600 text-xs text-right">
                    hash("soccer123" + "x9F2a") = 3d508ae1... <br />
                    hash("soccer123" + "zK1pB") = f8907ca3...
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold text-sm text-gray-900 uppercase tracking-wider">Salting Prevents Two Main Attacks:</h4>
                <ul className="list-disc list-inside space-y-2 text-sm text-gray-600 leading-relaxed">
                  <li>
                    <strong>Rainbow Tables:</strong> Attackers compile billions of pre-calculated hashes of common words. A unique salt makes their entire library useless, because they'd have to regenerate the table specifically for your unique random salt.
                  </li>
                  <li>
                    <strong>Identical Lookups:</strong> If a database has two identical hashes, an attacker knows those two accounts share a password. Salting ensures every single password hash is unique, even if the plaintext is identical.
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTopic === 'nist' && (
            <div className="space-y-6">
              <div>
                <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">NIST SP 800-63B Standards</span>
                <h3 className="text-xl font-display font-bold text-gray-950 mt-2">The Obsoletion of Character-Class Mandates</h3>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                  National Institute of Standards and Technology (NIST) guidelines are the global authority on digital authentication. In their latest update, they overturned older, complex password requirements.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-4">
                  <div className="font-semibold text-xs text-rose-800 uppercase tracking-wider mb-1">❌ Obsolete Rules (Legacy)</div>
                  <ul className="list-disc list-inside text-xs text-rose-700 space-y-1">
                    <li>Forced symbols and numbers (e.g. "P@$$w0rd!")</li>
                    <li>Periodic expiration (e.g. rotate every 90 days)</li>
                    <li>Inflexible maximum character limits</li>
                  </ul>
                  <p className="text-[11px] text-rose-600 mt-2">
                    Why? Users bypass forced rules by choosing highly predictable patterns (capitalizing only the first letter, appending '1!') and taking down post-it notes of rotated passwords.
                  </p>
                </div>

                <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-4">
                  <div className="font-semibold text-xs text-emerald-800 uppercase tracking-wider mb-1">✓ Modern NIST SP 800-63B Rules</div>
                  <ul className="list-disc list-inside text-xs text-emerald-700 space-y-1">
                    <li>Allow extremely long passphrases (up to 64+ characters)</li>
                    <li>Screen against known compromised/leaked lists</li>
                    <li>No forced rotations unless a breach is suspected</li>
                  </ul>
                  <p className="text-[11px] text-emerald-600 mt-2">
                    Why? A 4-word passphrase (diceware) like <span className="font-semibold text-emerald-800">"correct horse battery staple"</span> is incredibly secure against offline dictionary searches, yet extremely easy to remember!
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTopic === 'rotation' && (
            <div className="space-y-6">
              <div>
                <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">Enterprise Best Practice</span>
                <h3 className="text-xl font-display font-bold text-gray-950 mt-2">Preventing Password Reuse Safely</h3>
                <p className="text-sm text-gray-600 mt-2 leading-relaxed">
                  Many secure organizations prevent users from reusing their last 5-10 passwords. However, <strong>how can a server check if your new password is identical to an old one, if the server doesn't store plaintexts?</strong>
                </p>
              </div>

              <div className="bg-white border border-gray-100 rounded-xl p-5 shadow-xs space-y-3">
                <div className="text-xs font-semibold text-gray-700 uppercase">The Check Cycle:</div>
                <ol className="list-decimal list-inside text-xs text-gray-600 space-y-2">
                  <li>User submits a prospective new password (e.g. <span className="font-mono text-indigo-600 font-semibold">my_new_pass_123</span>).</li>
                  <li>Server fetches the stored hashes of past passwords for that user from the database.</li>
                  <li>Server hashes the submitted password using the exact same salt and algorithm.</li>
                  <li>Server compares the newly generated hash with the array of past hashes.</li>
                  <li>If any hashes match, the server blocks the change. Plaintexts are <strong>never</strong> stored or exposed!</li>
                </ol>
              </div>

              <p className="text-xs text-gray-500 italic">
                💡 Tip: Try our "Reuse Prevention Simulator" tab in this application to see this cycle in action with real-time SHA-256 cryptographic hashes!
              </p>
            </div>
          )}

          {activeTopic === 'news' && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <span className="bg-indigo-100 text-indigo-800 text-xs font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5">
                    <Globe className="w-3 h-3" />
                    <span>Live Search Grounded Feed</span>
                  </span>
                  <h3 className="text-xl font-display font-bold text-gray-950 mt-2">Latest Password Security Recommendations</h3>
                </div>
                <button
                  type="button"
                  onClick={fetchNews}
                  disabled={loadingNews}
                  className="self-start sm:self-center text-xs bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 text-indigo-700 font-semibold py-1.5 px-3 rounded-lg border border-indigo-150 transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingNews ? 'animate-spin' : ''}`} />
                  <span>Refresh Feed</span>
                </button>
              </div>

              {loadingNews ? (
                <div className="flex flex-col items-center justify-center py-12 bg-white rounded-xl border border-gray-150 shadow-3xs space-y-4">
                  <div className="relative flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
                    <Newspaper className="w-4 h-4 text-indigo-600 absolute" />
                  </div>
                  <div className="text-center">
                    <h4 className="text-sm font-semibold text-gray-800">Grounding Google Search...</h4>
                    <p className="text-xs text-gray-500 mt-1 max-w-xs">Querying latest NIST SP 800-63 guidelines and cryptographic consensus.</p>
                  </div>
                </div>
              ) : newsError ? (
                <div className="bg-rose-50/50 border border-rose-150 rounded-xl p-5 space-y-3">
                  <div className="flex items-start gap-3">
                    <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-sm text-rose-950">Feed Connection Failed</h4>
                      <p className="text-xs text-rose-700 mt-1">
                        {newsError}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={fetchNews}
                    className="text-xs bg-rose-600 hover:bg-rose-700 text-white font-semibold py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
                  >
                    Try Again
                  </button>
                </div>
              ) : newsData ? (
                <div className="space-y-6">
                  {/* Headline & Meta */}
                  <div className="bg-white border border-gray-150 rounded-xl p-5 shadow-3xs space-y-2">
                    <div className="flex items-center gap-2 text-xs text-gray-400 font-mono">
                      <Clock className="w-3.5 h-3.5 text-gray-405" />
                      <span>Last Updated: {newsData.lastUpdated || "Live Feed"}</span>
                    </div>
                    <h4 className="text-base font-bold text-gray-950 leading-snug">
                      {newsData.headline || "NIST Updates Consensus on Authentication Security"}
                    </h4>
                  </div>

                  {/* Key Takeaways Grid */}
                  <div className="space-y-3">
                    <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Key Takeaways & Consensus</h5>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {newsData.keyTakeaways?.map((item: any, idx: number) => (
                        <div key={idx} className="bg-white border border-gray-150 rounded-xl p-4 shadow-3xs flex flex-col justify-between">
                          <div>
                            <span className="text-[10px] font-bold font-mono text-indigo-600 uppercase block mb-1">Takeaway #0{idx + 1}</span>
                            <h6 className="font-semibold text-sm text-gray-900 leading-tight mb-1.5">{item.title}</h6>
                            <p className="text-xs text-gray-500 leading-relaxed">{item.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Concrete Recommendations with Badges */}
                  <div className="space-y-3">
                    <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Recommended vs Deprecated Practices</h5>
                    <div className="space-y-3">
                      {newsData.recommendations?.map((item: any, idx: number) => {
                        const isRec = item.status?.toUpperCase() === 'RECOMMENDED';
                        const isDep = item.status?.toUpperCase() === 'DEPRECATED';
                        
                        let pillClass = "bg-blue-50 text-blue-700 border-blue-100";
                        if (isRec) pillClass = "bg-emerald-50 text-emerald-700 border-emerald-100";
                        if (isDep) pillClass = "bg-rose-50 text-rose-700 border-rose-100";

                        return (
                          <div key={idx} className="bg-white border border-gray-150 rounded-xl p-4 shadow-3xs flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <h6 className="font-semibold text-sm text-gray-900">{item.title}</h6>
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${pillClass}`}>
                                  {item.status || "UPDATED"}
                                </span>
                              </div>
                              <p className="text-xs text-gray-600 leading-relaxed">{item.rule}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Verified Sources */}
                  <div className="space-y-3">
                    <h5 className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Verified Grounded Sources</h5>
                    <div className="flex flex-wrap gap-2.5">
                      {newsData.sources?.map((src: any, idx: number) => (
                        <a
                          key={idx}
                          href={src.url}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-white hover:bg-gray-50 border border-gray-200 hover:border-gray-300 text-xs font-medium text-indigo-700 py-2 px-3 rounded-xl transition-all inline-flex items-center gap-1.5 shadow-3xs cursor-pointer"
                        >
                          <Globe className="w-3.5 h-3.5 text-indigo-500" />
                          <span className="truncate max-w-[200px]">{src.title || "Industry Report"}</span>
                          <ExternalLink className="w-3 h-3 text-gray-400 shrink-0" />
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Behind the Scenes Info */}
                  <div className="bg-indigo-50/40 rounded-xl p-3.5 border border-indigo-100 text-[11px] text-indigo-800 leading-relaxed">
                    💡 <strong>Search Grounding Audit:</strong> This section runs an on-demand, server-side search query grounded directly on current index publications. It analyzes real-time NIST SP 800-63 documentation and reputable OWASP standards, dynamically mapping them into your study guide.
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <button
                    type="button"
                    onClick={fetchNews}
                    className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors cursor-pointer"
                  >
                    Load Live Security Feed
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 border-t border-gray-100 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-gray-400">
        <div className="flex items-center space-x-2">
          <Award className="w-4 h-4 text-indigo-500" />
          <span>Internship Learning Aid • Modern Web Cryptography Standards</span>
        </div>
        <div className="mt-2 md:mt-0 font-mono">
          NIST 800-63B Compliant Analysis Core
        </div>
      </div>
    </div>
  );
}
