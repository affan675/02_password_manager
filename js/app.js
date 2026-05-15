// app.js
// Entry point / orchestrator. Wires the modules together on DOM ready.
(function (global) {
  'use strict';

  async function bootstrap() {
    // 1. Initialise PIN auth (precomputes the valid hash).
    await PinAuth.init();

    // 2. Make sure UI knows about saved vault presence (lock screen first).
    UI.init();
    UI.showLockScreen();

    // 3. Cursor trail is initialised by js/cursor.js (self-bootstrapping).
  }

  // Called by UI after a successful PIN entry.
  async function handleUnlock() {
    // Generate a fresh session key (only kept in memory).
    const key = await Storage.generateSessionKey();
    PasswordManager.setSessionKey(key);

    // If a vault exists, decrypt it into memory; otherwise start empty.
    const enc = Storage.loadVault();
    if (enc) {
      try {
        const list = await Storage.decryptVault(enc, key);
        PasswordManager.setAll(Array.isArray(list) ? list : []);
      } catch (e) {
        // Corrupt or wrong-key vault: reset to empty rather than crash.
        console.warn('Vault decryption failed, starting fresh.', e);
        PasswordManager.setAll([]);
      }
    } else {
      PasswordManager.setAll([]);
    }

    UI.showVault();
    UI.renderPasswordList();
  }

  // Called by UI when the user clicks LOCK.
  async function handleLock() {
    // Persist current state encrypted, then destroy the session key.
    await PasswordManager.persist();
    PasswordManager.destroySession();
    UI.showLockScreen();
  }

  global.App = { bootstrap, handleUnlock, handleLock };

  document.addEventListener('DOMContentLoaded', bootstrap);
})(window);
 