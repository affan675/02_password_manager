// password-manager.js
// CRUD layer over the in-memory password list, plus encrypted persistence.
(function (global) {
  'use strict';

  let sessionKey = null; // CryptoKey, only present while unlocked.
  let passwords = [];    // Decrypted list while unlocked.

  function setSessionKey(key) { sessionKey = key; }
  function hasSession() { return sessionKey !== null; }

  // Replace the in-memory list (used on unlock to seed from decrypted vault).
  function setAll(list) { passwords = list || []; }

  function getAllPasswords() {
    if (!hasSession()) return [];
    return passwords.slice();
  }

  function getPasswordById(id) {
    if (!hasSession()) return null;
    return passwords.find(p => p.id === id) || null;
  }

  // Add a new entry then persist the encrypted vault.
  async function addPassword(site, username, password, strength) {
    if (!hasSession()) throw new Error('Vault is locked');
    const entry = {
      id: crypto.randomUUID(),
      site: String(site || '').trim(),
      username: String(username || '').trim(),
      password: String(password || ''),
      strength: strength || 'medium',
      createdAt: Date.now(),
    };
    passwords.unshift(entry); // Newest first for nicer rendering.
    await persist();
    return entry;
  }

  async function deletePassword(id) {
    if (!hasSession()) return;
    passwords = passwords.filter(p => p.id !== id);
    await persist();
  }

  // Encrypt the current list and write it to localStorage.
  async function persist() {
    if (!hasSession()) return;
    const enc = await Storage.encryptVault(passwords, sessionKey);
    Storage.saveVault(enc);
  }

  // Wipe everything from memory (called on lock).
  function destroySession() {
    sessionKey = null;
    passwords = [];
  }

  global.PasswordManager = {
    setSessionKey,
    hasSession,
    setAll,
    getAllPasswords,
    getPasswordById,
    addPassword,
    deletePassword,
    persist,
    destroySession,
  };
})(window);
