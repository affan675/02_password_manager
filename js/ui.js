// ui.js
// All DOM rendering, animations and event handling for the app.
(function (global) {
  'use strict';

  // Cached DOM references populated by init().
  let els = {};
  let lockoutTimerId = null;
  let deletePendingId = null;

  function $(sel) { return document.querySelector(sel); }

  function init() {
    els = {
      lockScreen:    $('#lockScreen'),
      vaultScreen:   $('#vaultScreen'),
      pinInputs:     Array.from(document.querySelectorAll('.pin-box')),
      unlockBtn:     $('#unlockBtn'),
      pinError:      $('#pinError'),
      attemptsEl:    $('#attempts'),
      lockoutEl:     $('#lockoutMsg'),
      pinCard:       $('#pinCard'),

      lockBtn:       $('#lockBtn'),
      siteInput:     $('#siteInput'),
      userInput:     $('#userInput'),
      passInput:     $('#passInput'),
      togglePass:    $('#togglePass'),
      genEasy:       $('#genEasy'),
      genMedium:     $('#genMedium'),
      genStrong:     $('#genStrong'),
      saveBtn:       $('#saveBtn'),
      list:          $('#passwordList'),
      emptyState:    $('#emptyState'),

      modal:         $('#deleteModal'),
      modalYes:      $('#modalYes'),
      modalNo:       $('#modalNo'),

      toastWrap:     $('#toastWrap'),
    };

    bindPinInputs();
    bindUnlock();
    bindVaultEvents();
    bindModal();
  }

  // ---------- View toggling ----------
  function showLockScreen() {
    els.vaultScreen.classList.remove('visible');
    els.lockScreen.classList.add('visible');
    resetPinInputs();
    setTimeout(() => els.pinInputs[0] && els.pinInputs[0].focus(), 50);
    refreshAttempts();
  }

  function showVault() {
    els.lockScreen.classList.remove('visible');
    els.vaultScreen.classList.add('visible');
  }

  // ---------- PIN input wiring ----------
  function bindPinInputs() {
    els.pinInputs.forEach((box, idx) => {
      box.addEventListener('input', (e) => {
        // Strip non-digits and keep only the last char.
        const v = e.target.value.replace(/\D/g, '');
        e.target.value = v.slice(-1);
        if (e.target.value && idx < els.pinInputs.length - 1) {
          els.pinInputs[idx + 1].focus();
        }
      });
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !e.target.value && idx > 0) {
          els.pinInputs[idx - 1].focus();
        } else if (e.key === 'Enter') {
          tryUnlock();
        }
      });
    });
  }

  function readPin() {
    return els.pinInputs.map(b => b.value).join('');
  }

  function resetPinInputs() {
    els.pinInputs.forEach(b => (b.value = ''));
    els.pinError.classList.remove('show');
  }

  function bindUnlock() {
    els.unlockBtn.addEventListener('click', tryUnlock);
  }

  async function tryUnlock() {
    if (PinAuth.isLockedOut()) { startLockoutCountdown(); return; }
    const pin = readPin();
    if (pin.length !== 6) {
      shakePinCard();
      return;
    }
    const res = await PinAuth.attemptUnlock(pin);
    if (res.ok) {
      els.pinError.classList.remove('show');
      els.pinCard.classList.add('unlocking');
      await App.handleUnlock();
      els.pinCard.classList.remove('unlocking');
    } else {
      shakePinCard();
      els.pinError.textContent = 'INVALID PIN';
      els.pinError.classList.add('show');
      refreshAttempts();
      resetPinInputs();
      els.pinInputs[0].focus();
      if (res.lockedOut) startLockoutCountdown();
    }
  }

  function shakePinCard() {
    els.pinCard.classList.remove('shake');
    // Force reflow so the animation can replay.
    void els.pinCard.offsetWidth;
    els.pinCard.classList.add('shake');
  }

  function refreshAttempts() {
    els.attemptsEl.textContent = `Attempts: ${PinAuth.getAttempts()} / ${PinAuth.MAX_ATTEMPTS}`;
  }

  function startLockoutCountdown() {
    if (lockoutTimerId) clearInterval(lockoutTimerId);
    const tick = () => {
      const left = PinAuth.lockoutRemaining();
      if (left <= 0) {
        clearInterval(lockoutTimerId);
        lockoutTimerId = null;
        els.lockoutEl.classList.remove('show');
        els.lockoutEl.textContent = '';
        refreshAttempts();
        return;
      }
      els.lockoutEl.textContent = `LOCKED — Try again in ${left}s`;
      els.lockoutEl.classList.add('show');
    };
    tick();
    lockoutTimerId = setInterval(tick, 1000);
  }

  // ---------- Vault events ----------
  function bindVaultEvents() {
    els.lockBtn.addEventListener('click', () => App.handleLock());

    els.togglePass.addEventListener('click', () => {
      const isPwd = els.passInput.type === 'password';
      els.passInput.type = isPwd ? 'text' : 'password';
      els.togglePass.textContent = isPwd ? '🙈' : '👁️';
    });

    els.genEasy.addEventListener('click',   () => fillGenerated('easy'));
    els.genMedium.addEventListener('click', () => fillGenerated('medium'));
    els.genStrong.addEventListener('click', () => fillGenerated('strong'));

    els.saveBtn.addEventListener('click', onSave);
  }

  function fillGenerated(level) {
    const pwd = Generator.generate(level);
    els.passInput.value = pwd;
    els.passInput.dataset.strength = level;
    pulseEl(els.passInput);
  }

  async function onSave() {
    const site = els.siteInput.value.trim();
    const user = els.userInput.value.trim();
    const pass = els.passInput.value;
    if (!site || !user || !pass) {
      showToast('Fill in all fields', 'error');
      return;
    }
    const strength = els.passInput.dataset.strength || autoStrength(pass);
    await PasswordManager.addPassword(site, user, pass, strength);
    els.siteInput.value = '';
    els.userInput.value = '';
    els.passInput.value = '';
    delete els.passInput.dataset.strength;
    renderPasswordList(true);
    showToast('Saved!', 'success');
    flashEl(els.saveBtn);
  }

  // Heuristic strength when the user types their own password.
  function autoStrength(p) {
    if (p.length >= 14 && /[^A-Za-z0-9]/.test(p)) return 'strong';
    if (p.length >= 10 && /[A-Z]/.test(p) && /\d/.test(p)) return 'medium';
    return 'easy';
  }

  // ---------- Password list rendering ----------
  function renderPasswordList(animateNew) {
    const list = PasswordManager.getAllPasswords();
    els.list.innerHTML = '';
    if (!list.length) {
      els.emptyState.classList.add('visible');
      return;
    }
    els.emptyState.classList.remove('visible');
    list.forEach((entry, i) => {
      const card = buildCard(entry);
      // Stagger the load animation; the newest card slides from top.
      if (animateNew && i === 0) card.classList.add('slide-in-top');
      else card.style.animationDelay = (i * 40) + 'ms';
      els.list.appendChild(card);
    });
  }

  function buildCard(entry) {
    const card = document.createElement('div');
    card.className = 'pw-card';
    card.dataset.id = entry.id;

    const letter = (entry.site[0] || '?').toUpperCase();
    const hue = hashHue(entry.site);

    card.innerHTML = `
      <div class="pw-avatar" style="background: hsl(${hue} 70% 45%);">${letter}</div>
      <div class="pw-info">
        <div class="pw-site">${escapeHtml(entry.site)}
          <span class="pw-strength pw-strength-${entry.strength}">${entry.strength}</span>
        </div>
        <div class="pw-user">${escapeHtml(entry.username)}</div>
        <div class="pw-pass-row">
          <span class="pw-pass" data-shown="false">••••••••</span>
          <button class="icon-btn pw-toggle" title="Show / hide">👁️</button>
        </div>
      </div>
      <div class="pw-actions">
        <button class="btn-ghost pw-copy">COPY</button>
        <button class="btn-danger-ghost pw-del" title="Delete">🗑</button>
      </div>
    `;

    const passEl = card.querySelector('.pw-pass');
    card.querySelector('.pw-toggle').addEventListener('click', () => {
      const shown = passEl.dataset.shown === 'true';
      passEl.dataset.shown = shown ? 'false' : 'true';
      passEl.textContent = shown ? '••••••••' : entry.password;
    });
    card.querySelector('.pw-copy').addEventListener('click', () => copyPassword(entry, passEl));
    card.querySelector('.pw-del').addEventListener('click', () => openDeleteModal(entry.id));

    return card;
  }

  function hashHue(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360;
    return h;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[c]);
  }

  async function copyPassword(entry, passEl) {
    try {
      await navigator.clipboard.writeText(entry.password);
      pulseEl(passEl);
      showToast('COPIED!', 'success');
    } catch (e) {
      showToast('Copy failed', 'error');
    }
  }

  // ---------- Delete modal ----------
  function bindModal() {
    els.modalYes.addEventListener('click', confirmDelete);
    els.modalNo.addEventListener('click', closeDeleteModal);
    els.modal.addEventListener('click', (e) => {
      if (e.target === els.modal) closeDeleteModal();
    });
  }

  function openDeleteModal(id) {
    deletePendingId = id;
    els.modal.classList.add('visible');
  }

  function closeDeleteModal() {
    deletePendingId = null;
    els.modal.classList.remove('visible');
  }

  async function confirmDelete() {
    const id = deletePendingId;
    closeDeleteModal();
    if (!id) return;
    const card = els.list.querySelector(`.pw-card[data-id="${id}"]`);
    if (card) card.classList.add('slide-out');
    setTimeout(async () => {
      await PasswordManager.deletePassword(id);
      renderPasswordList();
      showToast('Deleted', 'success');
    }, 280);
  }

  // ---------- Toast & micro-animations ----------
  function showToast(message, type) {
    const t = document.createElement('div');
    t.className = 'toast toast-' + (type || 'info');
    t.textContent = message;
    els.toastWrap.appendChild(t);
    requestAnimationFrame(() => t.classList.add('show'));
    setTimeout(() => {
      t.classList.remove('show');
      setTimeout(() => t.remove(), 350);
    }, 2500);
  }

  function pulseEl(el) {
    el.classList.remove('pulse');
    void el.offsetWidth;
    el.classList.add('pulse');
  }

  function flashEl(el) {
    el.classList.remove('flash');
    void el.offsetWidth;
    el.classList.add('flash');
  }

  global.UI = { init, showLockScreen, showVault, renderPasswordList, showToast };
})(window);
