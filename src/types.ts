/**
 * Types and interfaces for Password Strength Analyzer
 */

export interface CrackTimes {
  onlineThrottled: string;    // e.g. 100 attempts/hour (throttled login)
  onlineUnthrottled: string;  // e.g. 10,000 attempts/sec (unthrottled API)
  offlineBcrypt: string;      // e.g. 10,000 attempts/sec (slow hash bcrypt)
  offlineGPU: string;         // e.g. 10^10 attempts/sec (fast hash SHA-256 on GPU cluster)
}

export interface PasswordAnalysis {
  length: number;
  entropy: number;            // in bits
  poolSize: number;
  hasUppercase: boolean;
  hasLowercase: boolean;
  hasDigits: boolean;
  hasSymbols: boolean;
  isCommon: boolean;          // matches common leaks
  commonRank?: number;        // rank if in common list
  keyboardPatternDetected: boolean;
  sequenceDetected: boolean;  // e.g. "abc", "123"
  repeatedDetected: boolean;  // e.g. "aaaa", "121212"
  warnings: string[];
  suggestions: string[];
  score: number;              // 0 (Danger) to 100 (Unbreakable)
  crackTimes: CrackTimes;
}

export interface HistoryItem {
  timestamp: string;
  sha256Hash: string;
  maskedPassword: string;
  label?: string;
}

export interface PasswordGeneratorOptions {
  length: number;
  useUppercase: boolean;
  useLowercase: boolean;
  useDigits: boolean;
  useSymbols: boolean;
  excludeSimilar: boolean;    // exclude l, 1, I, o, 0, O, etc.
  type: 'random' | 'diceware';
  numWords: number;
  wordSeparator: string;
}
