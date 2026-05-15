// cursor-trail.js
// Custom cursor dot, trailing particles and click bursts on a full-viewport canvas.
(function (global) {
  'use strict';

  let canvas, ctx;
  let mouseX = -100, mouseY = -100;
  let dotX = -100, dotY = -100;
  const trail = []; // Ring buffer of recent dot positions.
  const TRAIL_LEN = 20;
  const particles = []; // Click burst particles.

  function init() {
    canvas = document.getElementById('cursorCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mousedown', onClick);
    requestAnimationFrame(loop);
  }

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    canvas.style.width = innerWidth + 'px';
    canvas.style.height = innerHeight + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function onMove(e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  }

  function onClick(e) {
    // Spawn 8 particles in a burst.
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const speed = 2 + Math.random() * 2;
      particles.push({
        x: e.clientX,
        y: e.clientY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1, // Decays toward 0.
      });
    }
  }

  // Apply a tiny "magnetic" pull toward nearby interactive elements.
  function magneticAdjust(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el) return { x, y };
    const interactive = el.closest('button, input, .pw-card');
    if (!interactive) return { x, y };
    const r = interactive.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = cx - x, dy = cy - y;
    const d = Math.hypot(dx, dy);
    if (d > 40) return { x, y };
    // Nudge by a couple of pixels toward the centre.
    const pull = 0.08;
    return { x: x + dx * pull, y: y + dy * pull };
  }

  function loop() {
    // The dot follows the real mouse with no perceptible lag.
    const m = magneticAdjust(mouseX, mouseY);
    dotX = m.x;
    dotY = m.y;

    // Push current position into the trail ring buffer.
    trail.push({ x: dotX, y: dotY });
    if (trail.length > TRAIL_LEN) trail.shift();

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw the trail (oldest = smallest, faintest).
    for (let i = 0; i < trail.length; i++) {
      const t = trail[i];
      const ratio = i / trail.length;
      const radius = 1 + ratio * 3;
      const alpha = 0.05 + ratio * 0.75;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#7b2fff';
      ctx.shadowColor = '#7b2fff';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(t.x, t.y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw the main cursor dot on top.
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#00f0ff';
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Update + draw click-burst particles.
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.92;
      p.vy *= 0.92;
      p.life -= 0.04; // ~25 frames ≈ 0.5s at 60fps
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      ctx.globalAlpha = p.life;
      ctx.fillStyle = '#00f0ff';
      ctx.shadowColor = '#00f0ff';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    requestAnimationFrame(loop);
  }

  global.CursorTrail = { init };
})(window);
