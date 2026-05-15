// pin-auth.js
// Handles PIN hashing, verification, attempt counter and lockout logic.
(function (global) {
  'use strict';

  // The single hardcoded valid PIN. There is no setup/reset flow.
  const VALID_PIN = '111119';

  // Holds the pre-computed SHA-256 hash of the valid PIN (hex string).
  let VALID_PIN_HASH = null;

  // In-memory counters (reset on page reload by design).
  let failedAttempts = 0;
  let lockoutUntil = 0; // epoch ms; 0 means not locked out.

  // Convert an ArrayBuffer to a hex string for easy comparison.
  function bufToHex(buffer) {
    const bytes = new Uint8Array(buffer);
    let hex = '';
    for (let i = 0; i < bytes.length; i++) {
      hex += bytes[i].toString(16).padStart(2, '0');
    }
    return hex;
  }

  // Compute SHA-256 of a string and return as a hex string.
  async function sha256Hex(str) {
    const data = new TextEncoder().encode(str);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return bufToHex(digest);
  }

  // Pre-compute and cache the hash of the valid PIN.
  async function init() {
    VALID_PIN_HASH = await sha256Hex(VALID_PIN);
  }

  // Returns the remaining lockout time in seconds (0 if not locked).
  function lockoutRemaining() {
    const ms = lockoutUntil - Date.now();
    return ms > 0 ? Math.ceil(ms / 1000) : 0;
  }

  function isLockedOut() {
    return lockoutRemaining() > 0;
  }

  // Attempt to unlock by hashing the input and comparing constant-time-ish.
  async function attemptUnlock(inputPin) {
    if (isLockedOut()) return { ok: false, lockedOut: true };
    if (!VALID_PIN_HASH) await init();

    const inputHash = await sha256Hex(String(inputPin));
    // Length is fixed (64 hex chars) so a simple equality check is fine.
    const ok = inputHash === VALID_PIN_HASH;

    if (ok) {
      failedAttempts = 0;
      return { ok: true };
    }

    failedAttempts += 1;
    if (failedAttempts >= 5) {
      // Lock out for 60 seconds and reset counter when timer expires.
      lockoutUntil = Date.now() + 60 * 1000;
      setTimeout(() => {
        failedAttempts = 0;
        lockoutUntil = 0;
      }, 60 * 1000);
    }
    return { ok: false, attempts: failedAttempts, lockedOut: isLockedOut() };
  }

  function getAttempts() { return failedAttempts; }

  // Public API exposed on window.PinAuth.
  global.PinAuth = {
    init,
    attemptUnlock,
    getAttempts,
    isLockedOut,
    lockoutRemaining,
    MAX_ATTEMPTS: 5,
  };
})(window);
