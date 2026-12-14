/**
 * SantaMagic — Global Sky Canvas: Twinkling Stars, Realistic Multi-Depth Snowfall,
 * Floating Golden Magical Particles, and Subtle Pointer Sparkle Trail.
 */
(function (global) {
  'use strict';

  const prefersReducedMotion =
    global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initGlobalSky() {
    const canvas = document.getElementById('global-sky-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(global.devicePixelRatio || 1, 2);

    const stars = [];
    const snowflakes = [];
    const goldDust = [];

    function resize() {
      width = global.innerWidth;
      height = global.innerHeight;
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles();
    }

    function seedParticles() {
      const area = width * height;
      const starCount = Math.min(180, Math.max(70, Math.floor(area / 11000)));
      const snowCount = prefersReducedMotion ? 24 : Math.min(130, Math.max(55, Math.floor(area / 14000)));
      const goldCount = prefersReducedMotion ? 10 : Math.min(42, Math.max(18, Math.floor(area / 42000)));

      stars.length = 0;
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height * 0.72,
          r: Math.random() * 1.6 + 0.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.8,
          warm: Math.random() > 0.72
        });
      }

      snowflakes.length = 0;
      for (let i = 0; i < snowCount; i++) {
        const depth = Math.random(); // 0 = far, 1 = near
        snowflakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.9 + depth * 2.8,
          vy: 0.35 + depth * 1.25,
          vx: (Math.random() - 0.5) * 0.45,
          swayAmp: 0.35 + depth * 0.85,
          swayPhase: Math.random() * Math.PI * 2,
          opacity: 0.25 + depth * 0.65
        });
      }

      goldDust.length = 0;
      for (let i = 0; i < goldCount; i++) {
        goldDust.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 1.0 + Math.random() * 2.2,
          vy: -(0.12 + Math.random() * 0.35),
          vx: (Math.random() - 0.5) * 0.28,
          phase: Math.random() * Math.PI * 2,
          opacity: 0.2 + Math.random() * 0.55
        });
      }
    }

    let time = 0;
    function render() {
      ctx.clearRect(0, 0, width, height);
      time += 0.016;

      // 1. Twinkling Stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const alpha = prefersReducedMotion ? 0.65 : 0.28 + 0.68 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = s.warm
          ? `rgba(255, 229, 175, ${alpha.toFixed(3)})`
          : `rgba(232, 242, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // 2. Floating Golden Magical Particles
      for (let i = 0; i < goldDust.length; i++) {
        const g = goldDust[i];
        if (!prefersReducedMotion) {
          g.y += g.vy;
          g.x += g.vx + Math.sin(time + g.phase) * 0.14;
          if (g.y < -12) {
            g.y = height + 12;
            g.x = Math.random() * width;
          }
          if (g.x < -10) g.x = width + 10;
          if (g.x > width + 10) g.x = -10;
        }
        const glowAlpha = g.opacity * (0.6 + 0.4 * Math.sin(time * 2 + g.phase));
        const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r * 3.5);
        grad.addColorStop(0, `rgba(255, 234, 170, ${glowAlpha.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 210, 115, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Multi-Depth Snowfall
      for (let i = 0; i < snowflakes.length; i++) {
        const f = snowflakes[i];
        if (!prefersReducedMotion) {
          f.y += f.vy;
          f.x += f.vx + Math.sin(time * 1.1 + f.swayPhase) * f.swayAmp * 0.45;
          if (f.y > height + 10) {
            f.y = -10;
            f.x = Math.random() * width;
          }
          if (f.x > width + 10) f.x = -10;
          if (f.x < -10) f.x = width + 10;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(246, 250, 255, ${f.opacity.toFixed(3)})`;
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        global.requestAnimationFrame(render);
      }
    }

    resize();
    global.addEventListener('resize', resize, { passive: true });
    render();
  }

  function initCursorMagic() {
    if (prefersReducedMotion) return;
    const canvas = document.getElementById('cursor-magic-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = global.innerWidth;
    let height = global.innerHeight;
    let dpr = Math.min(global.devicePixelRatio || 1, 2);
    const motes = [];
    let lastSpawn = 0;

    function resize() {
      width = global.innerWidth;
      height = global.innerHeight;
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    global.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'touch') return;
        const now = performance.now();
        if (now - lastSpawn < 24) return;
        lastSpawn = now;
        for (let i = 0; i < 2; i++) {
          motes.push({
            x: e.clientX + (Math.random() - 0.5) * 8,
            y: e.clientY + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 0.9,
            vy: -0.3 - Math.random() * 0.7,
            life: 1,
            size: 1.4 + Math.random() * 2.2
          });
        }
        if (motes.length > 90) motes.splice(0, motes.length - 90);
      },
      { passive: true }
    );

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (let i = motes.length - 1; i >= 0; i--) {
        const m = motes[i];
        m.x += m.vx;
        m.y += m.vy;
        m.life -= 0.028;
        if (m.life <= 0) {
          motes.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.size * 2.5);
        grad.addColorStop(0, `rgba(255, 232, 166, ${(m.life * 0.85).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 215, 130, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      global.requestAnimationFrame(tick);
    }

    resize();
    global.addEventListener('resize', resize, { passive: true });
    tick();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initGlobalSky();
    initCursorMagic();
  });
})(window);
