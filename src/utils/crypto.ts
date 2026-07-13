/**
 * Cryptographic, entropy, and formatting utilities for Password Strength Analyzer.
 * Perfect educational resource for learning entropy, hashing, and crack times.
 */

import { PasswordAnalysis, PasswordGeneratorOptions } from "../types";
import { COMMON_PASSWORDS } from "../data/commonPasswords";
import { detectKeyboardWalks, detectSequences, detectRepeatedCharacters } from "./keyboardPatterns";

// Easy to remember words for Diceware generator
export const DICEWARE_WORD_LIST = [
  "apple", "banana", "coffee", "sunset", "bottle", "guitar", "window", "forest", "castle", "winter",
  "summer", "planet", "silver", "golden", "crypto", "rocket", "bridge", "spring", "garden", "market",
  "school", "doctor", "lawyer", "driver", "wizard", "knight", "dragon", "palace", "temple", "safari",
  "island", "desert", "stream", "valley", "canyon", "meadow", "harbor", "anchor", "jacket", "helmet",
  "camera", "pencil", "magnet", "hammer", "bucket", "ladder", "candle", "fabric", "marble", "carpet",
  "pillow", "blanket", "wallet", "mirror", "basket", "ticket", "button", "ribbon", "pocket", "cookie",
  "muffin", "cherry", "orange", "tomato", "potato", "carrot", "garlic", "cheese", "butter", "honey",
  "yogurt", "teapot", "kettle", "saucer", "napkin", "cactus", "bamboo", "monkey", "rabbit", "donkey",
  "kitten", "puppy", "falcon", "eagle", "parrot", "dolphin", "turtle", "lizard", "spider", "beetle",
  "butterfly", "canvas", "sketch", "pencil", "bristle", "shadow", "feather", "fountain", "puzzle", "fabric",
  "velvet", "bronze", "copper", "indigo", "cobalt", "sienna", "amber", "quartz", "granite", "pebble"
];

/**
 * Calculates Shannon Entropy of a string:
 * H = -sum(P(xi) * log2(P(xi)))
 * Measures how predictable individual character distribution is.
 */
export function calculateShannonEntropy(pwd: string): number {
  if (!pwd) return 0;
  const len = pwd.length;
  const frequencies: Record<string, number> = {};

  for (const char of pwd) {
    frequencies[char] = (frequencies[char] || 0) + 1;
  }

  let entropy = 0;
  for (const char in frequencies) {
    const p = frequencies[char] / len;
    entropy -= p * Math.log2(p);
  }

  return parseFloat(entropy.toFixed(2));
}

/**
 * Calculates Standard Cryptographic Entropy (Search Space Entropy):
 * E = L * log2(R)
 * Where L is length and R is the size of the character pool.
 */
export function calculateCryptographicEntropy(pwd: string): { entropy: number; poolSize: number; details: string } {
  if (!pwd) return { entropy: 0, poolSize: 0, details: "Empty password" };

  let poolSize = 0;
  const pools: string[] = [];

  const hasLower = /[a-z]/.test(pwd);
  const hasUpper = /[A-Z]/.test(pwd);
  const hasDigit = /[0-9]/.test(pwd);
  // Standard symbols: Space and common ASCII punctuation
  const hasSymbol = /[^a-zA-Z0-9]/.test(pwd);

  if (hasLower) {
    poolSize += 26;
    pools.push("Lowercase (26)");
  }
  if (hasUpper) {
    poolSize += 26;
    pools.push("Uppercase (26)");
  }
  if (hasDigit) {
    poolSize += 10;
    pools.push("Digits (10)");
  }
  if (hasSymbol) {
    poolSize += 33;
    pools.push("Symbols (33)");
  }

  const entropy = pwd.length * Math.log2(poolSize);
  return {
    entropy: parseFloat(entropy.toFixed(2)),
    poolSize,
    details: pools.join(" + ")
  };
}

/**
 * Formats seconds into a high-fidelity human readable time phrase.
 */
export function formatSeconds(seconds: number): string {
  if (seconds === Infinity || seconds > 1e25) {
    return "Infinite (exceeds age of the universe)";
  }

  const ms = seconds * 1000;
  if (ms < 1) return "< 1 millisecond";
  if (seconds < 1) return `${Math.round(ms)} milliseconds`;
  if (seconds < 60) return `${seconds.toFixed(1)} seconds`;

  const minutes = seconds / 60;
  if (minutes < 60) return `${Math.round(minutes)} minutes`;

  const hours = minutes / 60;
  if (hours < 24) return `${Math.round(hours)} hours`;

  const days = hours / 24;
  if (days < 30.5) return `${Math.round(days)} days`;

  const months = days / 30.5;
  if (months < 12) return `${Math.round(months)} months`;

  const years = days / 365.25;
  if (years < 1000) return `${Math.round(years)} years`;
  if (years < 1e6) return `${(years / 1000).toFixed(1)}k years`;
  if (years < 1e9) return `${(years / 1e6).toFixed(1)} million years`;
  if (years < 1e12) return `${(years / 1e9).toFixed(1)} billion years`;

  return "Trillions of years";
}

/**
 * Estimate cracking times across 4 models
 */
export function estimateCrackTimes(entropy: number): {
  onlineThrottled: string;
  onlineUnthrottled: string;
  offlineBcrypt: string;
  offlineGPU: string;
} {
  // Total possible combinations
  const guesses = Math.pow(2, entropy);

  // Attack speeds (guesses per second)
  const SPEED_ONLINE_THROTTLED = 100 / 3600; // 100 attempts per hour
  const SPEED_ONLINE_UNTHROTTLED = 10000;    // 10k attempts per second
  const SPEED_OFFLINE_BCRYPT = 10000;        // 10k bcrypt guesses/sec (slow hashing algorithm)
  const SPEED_OFFLINE_GPU = 10000000000;     // 10 billion fast-hash (SHA-256/MD5) guesses/sec on dual GPU rig

  return {
    onlineThrottled: formatSeconds(guesses / SPEED_ONLINE_THROTTLED),
    onlineUnthrottled: formatSeconds(guesses / SPEED_ONLINE_UNTHROTTLED),
    offlineBcrypt: formatSeconds(guesses / SPEED_OFFLINE_BCRYPT),
    offlineGPU: formatSeconds(guesses / SPEED_OFFLINE_GPU),
  };
}

/**
 * Perform complete, rich analysis on a user password.
 */
export function analyzePassword(pwd: string): PasswordAnalysis {
  const len = pwd.length;

  if (!pwd) {
    return {
      length: 0,
      entropy: 0,
      poolSize: 0,
      hasUppercase: false,
      hasLowercase: false,
      hasDigits: false,
      hasSymbols: false,
      isCommon: false,
      keyboardPatternDetected: false,
      sequenceDetected: false,
      repeatedDetected: false,
      warnings: ["Enter a password to begin analysis."],
      suggestions: ["Type a password to test its strength."],
      score: 0,
      crackTimes: {
        onlineThrottled: "Instant",
        onlineUnthrottled: "Instant",
        offlineBcrypt: "Instant",
        offlineGPU: "Instant"
      }
    };
  }

  const hasUppercase = /[A-Z]/.test(pwd);
  const hasLowercase = /[a-z]/.test(pwd);
  const hasDigits = /[0-9]/.test(pwd);
  const hasSymbols = /[^a-zA-Z0-9]/.test(pwd);

  const { entropy, poolSize } = calculateCryptographicEntropy(pwd);
  const shannon = calculateShannonEntropy(pwd);

  // Match against common passwords
  const lowerPwd = pwd.toLowerCase();
  const commonIndex = COMMON_PASSWORDS.findIndex(cp => lowerPwd === cp);
  const isCommon = commonIndex !== -1;

  // Patterns
  const keyboardPatternDetected = detectKeyboardWalks(pwd);
  const sequenceDetected = detectSequences(pwd);
  const repeatedDetected = detectRepeatedCharacters(pwd);

  const warnings: string[] = [];
  const suggestions: string[] = [];

  // Rules & Warnings
  if (isCommon) {
    warnings.push(`Extremely high risk: This matches a top-leaked password (ranked #${commonIndex + 1} in demonstration breach dataset).`);
    suggestions.push("Never use compromised or common passwords. Choose a custom phrase.");
  }

  if (len < 8) {
    warnings.push("Too short: Less than 8 characters is highly vulnerable to instant brute forcing.");
    suggestions.push("Increase length to at least 12 or 16 characters (length increases search spaces exponentially!).");
  } else if (len < 12) {
    warnings.push("Moderate length: 8-11 characters can be cracked offline quickly if hashes are leaked.");
    suggestions.push("Aim for 12-16 characters to establish durable safety.");
  }

  // Pool coverage warnings
  const poolsUsed = [hasLowercase, hasUppercase, hasDigits, hasSymbols].filter(Boolean).length;
  if (poolsUsed < 3 && len < 16) {
    warnings.push(`Low character variety: Only using ${poolsUsed} character type${poolsUsed === 1 ? "" : "s"}.`);
    suggestions.push("Include a mixture of uppercase letters, digits, or punctuation marks.");
  }

  // Pattern warnings
  if (keyboardPatternDetected) {
    warnings.push("Keyboard sequence walk detected (e.g. 'qwe', 'asd').");
    suggestions.push("Avoid sliding your fingers sequentially across the keyboard.");
  }
  if (sequenceDetected) {
    warnings.push("Sequential letters or numbers detected (e.g. 'abc', '123').");
    suggestions.push("Avoid using chronological sequences or alphabetic chains.");
  }
  if (repeatedDetected) {
    warnings.push("Repeated characters or predictable loops detected (e.g. 'aaaa', 'abab').");
    suggestions.push("Introduce variation and avoid immediate character duplication.");
  }

  // Calculate score (0-100)
  let score = 0;

  if (pwd.length > 0) {
    // Score relies on cryptographic entropy as baseline (80 bits is highly secure)
    score = Math.min(100, Math.round((entropy / 80) * 100));

    // Heavy penalties for structural vulnerabilities
    if (isCommon) {
      score = 0; // Compromised is always 0
    } else {
      if (keyboardPatternDetected) score -= 15;
      if (sequenceDetected) score -= 15;
      if (repeatedDetected) score -= 15;
      if (len < 8) score -= 25;
      else if (len < 12) score -= 10;

      // Small bonus for Shannon distribution if not repetitive
      if (shannon > 3.5) score += 10;
      else if (shannon < 2) score -= 15;

      // Ensure clamp
      score = Math.max(5, Math.min(100, score));
    }
  }

  // Base suggestion if clean
  if (warnings.length === 0) {
    suggestions.push("Outstanding choice! Keep this password stored securely in a local or cloud password manager.");
  }

  return {
    length: len,
    entropy,
    poolSize,
    hasUppercase,
    hasLowercase,
    hasDigits,
    hasSymbols,
    isCommon,
    commonRank: isCommon ? commonIndex + 1 : undefined,
    keyboardPatternDetected,
    sequenceDetected,
    repeatedDetected,
    warnings,
    suggestions,
    score,
    crackTimes: estimateCrackTimes(entropy)
  };
}

/**
 * Hashes a string using standard client-side SHA-256.
 * Perfect for showing interns how passwords are safely compared (not stored in plaintext!).
 */
export async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Securely generates random alternatives (either Diceware passphrase or random string)
 * using window.crypto.getRandomValues for true cryptographic security.
 */
export function generateAlternative(options: PasswordGeneratorOptions): string {
  if (options.type === 'diceware') {
    const words: string[] = [];
    const array = new Uint32Array(options.numWords);
    crypto.getRandomValues(array);

    for (let i = 0; i < options.numWords; i++) {
      const index = array[i] % DICEWARE_WORD_LIST.length;
      let word = DICEWARE_WORD_LIST[index];
      words.push(word);
    }

    return words.join(options.wordSeparator);
  } else {
    // Generate secure random character string
    let chars = "";
    if (options.useLowercase) chars += "abcdefghijklmnopqrstuvwxyz";
    if (options.useUppercase) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (options.useDigits) chars += "0123456789";
    if (options.useSymbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";

    if (options.excludeSimilar) {
      // Exclude l, 1, I, o, 0, O, |, etc.
      chars = chars.replace(/[l1Io0O|]/g, "");
    }

    if (chars.length === 0) {
      chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    }

    let password = "";
    const array = new Uint32Array(options.length);
    crypto.getRandomValues(array);

    for (let i = 0; i < options.length; i++) {
      password += chars[array[i] % chars.length];
    }

    return password;
  }
}
