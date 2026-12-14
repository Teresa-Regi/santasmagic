/**
 * SantaMagic — Celebration Canvas, Confetti/Sparkle Fireworks & Finale Trigger
 */
(function (global) {
  'use strict';

  const prefersReducedMotion =
    global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initCelebration() {
    const canvas = document.getElementById('celebration-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = Math.min(global.devicePixelRatio || 1, 2);
    const particles = [];
    let rafId = null;

    const COLORS = ['#ffe4a1', '#e6c57a', '#ffffff', '#d42636', '#1e8a63', '#ffcf6b'];

    function resize() {
      width = global.innerWidth;
      height = global.innerHeight;
      dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function ensureLoop() {
      if (rafId !== null) return;
      rafId = global.requestAnimationFrame(tick);
    }

    function tick() {
      ctx.clearRect(0, 0, width, height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.rot += p.rotSpeed;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;

        if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = global.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    }

    function burstAt(x, y, count = 48) {
      if (prefersReducedMotion) return;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.2 + Math.random() * 6.8;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.4,
          gravity: 0.12 + Math.random() * 0.08,
          size: 2.2 + Math.random() * 3.8,
          rot: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 0.18,
          life: 1,
          decay: 0.011 + Math.random() * 0.012,
          color: COLORS[i % COLORS.length],
          shape: i % 3 === 0 ? 'ribbon' : 'spark'
        });
      }
      ensureLoop();
    }

    function launchFinale() {
      const waves = [
        [0.25, 0.45, 70, 0],
        [0.75, 0.42, 70, 220],
        [0.5, 0.3, 95, 440],
        [0.35, 0.58, 65, 720],
        [0.65, 0.55, 65, 940]
      ];
      waves.forEach(([nx, ny, cnt, delay]) => {
        setTimeout(() => burstAt(width * nx, height * ny, cnt), delay);
      });
    }

    resize();
    global.addEventListener('resize', resize, { passive: true });

    global.SantaCelebration = {
      burstAt,
      launchFinale
    };

    const celebrateBtn = document.getElementById('celebrate-btn');
    const greetingEl = document.getElementById('celebration-greeting');
    const finaleStar = document.getElementById('finale-star-wrap');

    if (celebrateBtn) {
      celebrateBtn.addEventListener('click', () => {
        launchFinale();
        if (greetingEl) {
          greetingEl.classList.remove('hidden');
          if (typeof gsap !== 'undefined') {
            gsap.fromTo(
              greetingEl,
              { y: 18, opacity: 0 },
              { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out' }
            );
          }
        }
        if (finaleStar && typeof gsap !== 'undefined') {
          gsap.fromTo(
            finaleStar,
            { scale: 1.32 },
            { scale: 1, duration: 1.1, ease: 'elastic.out(1, 0.4)' }
          );
        }
        if (global.SantaAudio) global.SantaAudio.playCelebration();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initCelebration);
})(window);
