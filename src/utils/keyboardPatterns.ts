/**
 * Utility functions to detect keyboard walks, alphabetic/numeric sequences, and repeated characters.
 * Useful for explaining "pattern-based vulnerabilities" to interns and students.
 */

const KEYBOARD_ROWS = [
  "qwertyuiop",
  "asdfghjkl",
  "zxcvbnm",
  "1234567890"
];

/**
 * Checks for sequences like "qwe", "asd", "mnb", "098" of length 3 or more.
 */
export function detectKeyboardWalks(password: string): boolean {
  const clean = password.toLowerCase();
  if (clean.length < 3) return false;

  for (const row of KEYBOARD_ROWS) {
    // Check forward walks
    for (let i = 0; i < row.length - 2; i++) {
      const segment = row.substring(i, i + 3);
      if (clean.includes(segment)) {
        return true;
      }
    }
    // Check reverse walks
    const reversedRow = row.split("").reverse().join("");
    for (let i = 0; i < reversedRow.length - 2; i++) {
      const segment = reversedRow.substring(i, i + 3);
      if (clean.includes(segment)) {
        return true;
      }
    }
  }
  return false;
}

/**
 * Checks for standard alpha/numeric sequences of length 3 or more (e.g. "abc", "321", "xyz").
 */
export function detectSequences(password: string): boolean {
  const clean = password.toLowerCase();
  if (clean.length < 3) return false;

  const alphabet = "abcdefghijklmnopqrstuvwxyz";
  const reversedAlphabet = "zyxwvutsrqponmlkjihgfedcba";
  const numbers = "01234567890"; // Include 901
  const reversedNumbers = "09876543210";

  // Check alphabet forward & backward
  for (let i = 0; i < alphabet.length - 2; i++) {
    if (clean.includes(alphabet.substring(i, i + 3))) return true;
    if (clean.includes(reversedAlphabet.substring(i, i + 3))) return true;
  }

  // Check numbers forward & backward
  for (let i = 0; i < numbers.length - 2; i++) {
    if (clean.includes(numbers.substring(i, i + 3))) return true;
    if (clean.includes(reversedNumbers.substring(i, i + 3))) return true;
  }

  return false;
}

/**
 * Checks for repetitive elements like "aaa", "1111", or "abab" of length 3 or more.
 */
export function detectRepeatedCharacters(password: string): boolean {
  if (password.length < 3) return false;

  // Single character repeats like "aaa", "!!!"
  for (let i = 0; i < password.length - 2; i++) {
    if (password[i] === password[i + 1] && password[i] === password[i + 2]) {
      return true;
    }
  }

  // Two-character patterns like "abab"
  if (password.length >= 4) {
    for (let i = 0; i < password.length - 3; i++) {
      const p1 = password.substring(i, i + 2);
      const p2 = password.substring(i + 2, i + 4);
      if (p1 === p2) {
        return true;
      }
    }
  }

  return false;
}
