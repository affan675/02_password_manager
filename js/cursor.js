// cursor.js — colorful custom cursor with rainbow trail + click bursts.
// Self-initialising; renders onto #cursorCanvas (created if missing).
(function () {
  'use strict';

  function start() {
    let canvas = document.getElementById('cursorCanvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.id = 'cursorCanvas';
      document.body.appendChild(canvas);
    }
    const ctx = canvas.getContext('2d');

    let w = 0, h = 0, dpr = 1;
    const resize = () => {
      dpr = window.devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let mx = w / 2, my = h / 2;
    let cx = mx, cy = my;
    let visible = false;
    const trail = [];
    const TRAIL_LEN = 28;
    const particles = [];
    let hue = 0;

    window.addEventListener('mousemove', (e) => {
      mx = e.clientX; my = e.clientY; visible = true;
    });
    window.addEventListener('mouseleave', () => { visible = false; });
    window.addEventListener('mouseenter', () => { visible = true; });

    window.addEventListener('mousedown', (e) => {
      const baseHue = hue;
      for (let i = 0; i < 18; i++) {
        const a = (Math.PI * 2 * i) / 18;
        const sp = 2 + Math.random() * 4;
        particles.push({
          x: e.clientX, y: e.clientY,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: 1, hue: (baseHue + i * 20) % 360,
        });
      }
    });

    function loop() {
      // Smooth follow
      cx += (mx - cx) * 0.35;
      cy += (my - cy) * 0.35;
      hue = (hue + 4) % 360;

      trail.push({ x: cx, y: cy, hue });
      if (trail.length > TRAIL_LEN) trail.shift();

      // Soft fade for motion blur effect
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      if (visible) {
        // Rainbow trail
        for (let i = 0; i < trail.length; i++) {
          const t = trail[i];
          const ratio = i / trail.length;
          const r = 2 + ratio * 10;
          ctx.globalAlpha = 0.08 + ratio * 0.6;
          ctx.fillStyle = `hsl(${t.hue}, 100%, 60%)`;
          ctx.shadowColor = `hsl(${t.hue}, 100%, 60%)`;
          ctx.shadowBlur = 18;
          ctx.beginPath();
          ctx.arc(t.x, t.y, r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Outer glow ring
        ctx.globalAlpha = 0.6;
        ctx.strokeStyle = `hsl(${(hue + 180) % 360}, 100%, 70%)`;
        ctx.shadowColor = `hsl(${(hue + 180) % 360}, 100%, 70%)`;
        ctx.shadowBlur = 25;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.stroke();

        // Core dot — bright white
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = `hsl(${hue}, 100%, 70%)`;
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Click-burst particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy;
        p.vx *= 0.94; p.vy *= 0.94;
        p.life -= 0.025;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        ctx.globalAlpha = p.life;
        ctx.fillStyle = `hsl(${p.hue}, 100%, 65%)`;
        ctx.shadowColor = `hsl(${p.hue}, 100%, 65%)`;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      ctx.globalCompositeOperation = 'source-over';
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();