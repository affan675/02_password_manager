// storage.js
// Encrypted localStorage operations using AES-GCM 256 via Web Crypto.
(function (global) {
  'use strict';

  const STORAGE_KEY = 'vault';

  // ---------- Base64 helpers (for storing binary data as JSON strings) ----------
  function bufToB64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64ToBuf(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  }

  // Generate a new random AES-GCM 256-bit session key (CryptoKey object).
  async function generateSessionKey() {
    return crypto.subtle.generateKey(
      { name: 'AES-GCM', length: 256 },
      true,
      ['encrypt', 'decrypt']
    );
  }

  // Encrypt a JSON-serialisable value with the provided AES-GCM key.
  async function encryptVault(plainObj, sessionKey) {
    const iv = crypto.getRandomValues(new Uint8Array(12)); // 96-bit IV recommended for GCM.
    const data = new TextEncoder().encode(JSON.stringify(plainObj));
    const ciphertext = await crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      sessionKey,
      data
    );
    return { iv: bufToB64(iv), ciphertext: bufToB64(ciphertext) };
  }

  // Decrypt previously encrypted vault data back into the original object.
  async function decryptVault(encryptedObj, sessionKey) {
    const iv = new Uint8Array(b64ToBuf(encryptedObj.iv));
    const ct = b64ToBuf(encryptedObj.ciphertext);
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      sessionKey,
      ct
    );
    return JSON.parse(new TextDecoder().decode(plainBuf));
  }

  // Persist an encrypted vault object to localStorage.
  function saveVault(encryptedData) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(encryptedData));
  }

  // Read the encrypted vault from localStorage. Returns null if missing/corrupt.
  function loadVault() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function clearVault() { localStorage.removeItem(STORAGE_KEY); }

  global.Storage = {
    generateSessionKey,
    encryptVault,
    decryptVault,
    saveVault,
    loadVault,
    clearVault,
  };
})(window);
