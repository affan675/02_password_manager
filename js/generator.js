// generator.js
// Cryptographically-strong password generation at three difficulty levels.
(function (global) {
  'use strict';

  const LOWER = 'abcdefghijklmnopqrstuvwxyz';
  const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const DIGITS = '0123456789';
  const SYMBOLS = '!@#$%^&*()_-+=<>?{}[]~';

  // Pick `length` characters uniformly at random from `alphabet` using crypto RNG.
  function pickFrom(alphabet, length) {
    const out = new Array(length);
    const rand = new Uint32Array(length);
    crypto.getRandomValues(rand);
    for (let i = 0; i < length; i++) {
      out[i] = alphabet[rand[i] % alphabet.length];
    }
    return out.join('');
  }

  // 8 chars, lowercase + digits.
  function generateEasy() {
    return pickFrom(LOWER + DIGITS, 8);
  }

  // 12 chars, mixed case + digits.
  function generateMedium() {
    return pickFrom(LOWER + UPPER + DIGITS, 12);
  }

  // 16 chars, full alphabet incl. symbols.
  function generateStrong() {
    return pickFrom(LOWER + UPPER + DIGITS + SYMBOLS, 16);
  }

  function generate(level) {
    switch (level) {
      case 'easy':   return generateEasy();
      case 'medium': return generateMedium();
      case 'strong':
      default:       return generateStrong();
    }
  }

  global.Generator = { generateEasy, generateMedium, generateStrong, generate };
})(window);
