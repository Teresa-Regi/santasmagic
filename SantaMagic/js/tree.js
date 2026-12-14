/**
 * SantaMagic — Interactive Enchanted Christmas Tree
 * Multi-tiered evergreen SVG, glowing golden star topper, 34 fairy lights,
 * 10 unique clickable ornaments with distinct animations & harmonic chimes,
 * decorative garlands, wrapped presents, and "Light Up the Tree" illumination.
 */
(function (global) {
  'use strict';

  const ORNAMENTS = [
    {
      id: 0, cx: 240, cy: 138, r: 12, color: '#d42636', highlight: '#ff96a1',
      name: 'Crimson Hearth Bauble',
      blessing: 'Sparks a warm crimson pulse — may love fill every corner of your home.',
      anim: 'pulse'
    },
    {
      id: 1, cx: 205, cy: 184, r: 13, color: '#e6c57a', highlight: '#fff5d4',
      name: 'Champagne Filigree Sphere',
      blessing: 'Rings with golden shimmer — wishing you bright moments all year long.',
      anim: 'spin'
    },
    {
      id: 2, cx: 274, cy: 196, r: 12, color: '#1d7858', highlight: '#7ef0c7',
      name: 'Emerald Pine Drop',
      blessing: 'Releases emerald winter dew — peace and renewal for the coming year.',
      anim: 'bounce'
    },
    {
      id: 3, cx: 180, cy: 248, r: 14, color: '#2759a6', highlight: '#9ac4ff',
      name: 'Midnight Sapphire Globe',
      blessing: 'Glows like winter starlight — may your quietest wishes take flight.',
      anim: 'pulse'
    },
    {
      id: 4, cx: 242, cy: 256, r: 13, color: '#c41c2c', highlight: '#ff8f99',
      name: 'Ruby Velvet Crown',
      blessing: 'Dances in festive rhythm — sending joy and laughter to your table.',
      anim: 'swing'
    },
    {
      id: 5, cx: 304, cy: 262, r: 13, color: '#e6c57a', highlight: '#fff6d8',
      name: 'Gilded Star Medallion',
      blessing: 'Cascades golden stardust — courage and wonder for every new dawn.',
      anim: 'spin'
    },
    {
      id: 6, cx: 152, cy: 330, r: 14, color: '#d99636', highlight: '#ffe8b8',
      name: 'Amber Lantern Bauble',
      blessing: 'Flares with candlelight — warmth on the coldest winter evenings.',
      anim: 'bounce'
    },
    {
      id: 7, cx: 218, cy: 336, r: 15, color: '#1b6d50', highlight: '#7de6bf',
      name: 'Nordic Evergreen Jewel',
      blessing: 'Twinkles with forest magic — steadfast friendship and gentle grace.',
      anim: 'swing'
    },
    {
      id: 8, cx: 282, cy: 344, r: 14, color: '#b51b2b', highlight: '#ff8a95',
      name: 'Holly Berry Ornament',
      blessing: 'Bursts with festive cheer — celebration and gratitude around the hearth.',
      anim: 'pulse'
    },
    {
      id: 9, cx: 334, cy: 356, r: 13, color: '#dce6f7', highlight: '#ffffff',
      name: 'Frosted Moonstone Sphere',
      blessing: 'Scatters silver snow-sparkles — serenity beneath the midnight sky.',
      anim: 'spin'
    }
  ];

  const FAIRY_POSITIONS = [
    [232, 112], [250, 118], [218, 152], [244, 160], [268, 155],
    [194, 202], [225, 212], [256, 206], [286, 214], [174, 268],
    [206, 282], [238, 276], [268, 286], [302, 278], [156, 306],
    [192, 318], [226, 308], [258, 316], [292, 310], [322, 322],
    [138, 368], [174, 382], [208, 376], [246, 386], [282, 374],
    [318, 384], [348, 372], [122, 420], [164, 430], [206, 424],
    [248, 434], [292, 426], [332, 432], [362, 422]
  ];

  function initTree() {
    const host = document.getElementById('tree-svg-host');
    const stage = document.getElementById('christmas-tree-stage');
    const sparkleCanvas = document.getElementById('tree-sparkle-canvas');
    const lightBtn = document.getElementById('light-up-tree-btn');
    const starBtn = document.getElementById('sparkle-star-btn');
    const counterEl = document.getElementById('ornament-counter');
    const inspectorTitle = document.getElementById('inspector-title');
    const inspectorDesc = document.getElementById('inspector-desc');
    const inspectorIcon = document.getElementById('inspector-icon');

    if (!host || !stage) return;

    const discoveredSet = new Set();
    let isIlluminated = false;

    // Build SVG Tree
    const fairySVG = FAIRY_POSITIONS.map(
      ([x, y], i) => `
      <circle class="fairy-light" data-idx="${i}" cx="${x}" cy="${y}" r="3.6"
        fill="${i % 3 === 0 ? '#fff5cf' : i % 3 === 1 ? '#ffd27a' : '#ffe3ad'}"
        style="animation-delay:${(i * 0.08).toFixed(2)}s" />`
    ).join('');

    const ornamentSVG = ORNAMENTS.map(
      (o) => `
      <g class="tree-ornament" data-ornament-id="${o.id}" tabindex="0" role="button" aria-label="${o.name}" style="transform-origin:${o.cx}px ${o.cy}px">
        <line x1="${o.cx}" y1="${o.cy - o.r - 5}" x2="${o.cx}" y2="${o.cy - o.r}" stroke="#e6c57a" stroke-width="1.5"/>
        <rect x="${o.cx - 3}" y="${o.cy - o.r - 2}" width="6" height="4" rx="1" fill="#e6c57a"/>
        <circle cx="${o.cx}" cy="${o.cy}" r="${o.r}" fill="${o.color}" stroke="rgba(255,235,180,0.45)" stroke-width="1"/>
        <circle cx="${o.cx - o.r * 0.3}" cy="${o.cy - o.r * 0.3}" r="${o.r * 0.34}" fill="${o.highlight}" opacity="0.65"/>
      </g>`
    ).join('');

    host.innerHTML = `
      <svg viewBox="0 0 480 570" aria-label="Interactive Christmas Tree">
        <defs>
          <linearGradient id="trunkGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#2c170e"/>
            <stop offset="50%" stop-color="#4e2a1b"/>
            <stop offset="100%" stop-color="#24120a"/>
          </linearGradient>
          <linearGradient id="bough1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#175e48"/>
            <stop offset="100%" stop-color="#08281f"/>
          </linearGradient>
          <linearGradient id="bough2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#145340"/>
            <stop offset="100%" stop-color="#062119"/>
          </linearGradient>
          <radialGradient id="starTopGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffffff"/>
            <stop offset="45%" stop-color="#ffe29a"/>
            <stop offset="100%" stop-color="#c99335"/>
          </radialGradient>
        </defs>

        <!-- Snow Skirt Base -->
        <ellipse cx="240" cy="518" rx="170" ry="26" fill="rgba(220,235,255,0.16)"/>
        <!-- Trunk -->
        <rect x="218" y="454" width="44" height="62" rx="4" fill="url(#trunkGrad)"/>

        <!-- Tiered Pine Boughs (Bottom to Top) -->
        <path d="M240 278 L72 456 Q160 478 240 462 Q320 478 408 456 Z" fill="url(#bough2)" stroke="#0e4535" stroke-width="1.5"/>
        <path d="M240 206 L96 376 Q170 398 240 384 Q310 398 384 376 Z" fill="url(#bough1)" stroke="#114f3d" stroke-width="1.5"/>
        <path d="M240 144 L124 294 Q184 314 240 302 Q296 314 356 294 Z" fill="url(#bough2)" stroke="#135643" stroke-width="1.5"/>
        <path d="M240 94 L158 214 Q202 228 240 218 Q278 228 322 214 Z" fill="url(#bough1)" stroke="#17614c" stroke-width="1.5"/>
        <path d="M240 58 L192 146 Q218 156 240 150 Q262 156 288 146 Z" fill="url(#bough1)" stroke="#1a6c55" stroke-width="1.5"/>

        <!-- Subtle Snow Frosting Tips -->
        <path d="M72 456 Q90 460 108 452 M408 456 Q390 460 372 452 M96 376 Q116 380 132 372 M384 376 Q366 380 350 372"
          stroke="rgba(235,244,255,0.45)" stroke-width="3" stroke-linecap="round" fill="none"/>

        <!-- Decorative Golden Garlands & Crimson Ribbons -->
        <path d="M196 142 Q240 166 284 144" fill="none" stroke="#e6c57a" stroke-width="3" stroke-dasharray="4 4" opacity="0.82"/>
        <path d="M160 212 Q240 250 320 212" fill="none" stroke="#c72232" stroke-width="4.5" opacity="0.88"/>
        <path d="M126 292 Q240 342 354 292" fill="none" stroke="#e6c57a" stroke-width="3.5" stroke-dasharray="5 5" opacity="0.86"/>
        <path d="M98 374 Q240 432 382 374" fill="none" stroke="#c72232" stroke-width="5" opacity="0.88"/>
        <path d="M78 452 Q240 492 402 452" fill="none" stroke="#e6c57a" stroke-width="3.5" stroke-dasharray="5 5" opacity="0.82"/>

        <!-- Fairy Lights -->
        <g id="tree-fairy-lights">${fairySVG}</g>

        <!-- Wrapped Presents Beneath Tree -->
        <g id="tree-presents">
          <rect x="128" y="476" width="56" height="42" rx="4" fill="#9e1522" stroke="#e6c57a" stroke-width="1.2"/>
          <rect x="152" y="476" width="8" height="42" fill="#e6c57a"/>
          <rect x="128" y="493" width="56" height="7" fill="#e6c57a"/>

          <rect x="282" y="472" width="64" height="46" rx="4" fill="#0d4a3a" stroke="#e6c57a" stroke-width="1.2"/>
          <rect x="310" y="472" width="8" height="46" fill="#e6c57a"/>
          <rect x="282" y="491" width="64" height="7" fill="#e6c57a"/>

          <rect x="194" y="486" width="44" height="34" rx="4" fill="#18386e" stroke="#f2d58a" stroke-width="1.2"/>
          <rect x="213" y="486" width="6" height="34" fill="#f2d58a"/>
        </g>

        <!-- Clickable Ornaments -->
        <g id="tree-ornaments">${ornamentSVG}</g>

        <!-- Glowing Golden Star Topper (Clickable) -->
        <g class="tree-star-btn" id="tree-star-topper" tabindex="0" role="button" aria-label="Golden Star Topper — Click for golden sparkle explosion">
          <circle cx="240" cy="44" r="28" fill="rgba(255,224,145,0.22)"/>
          <path d="M240 12 L248 34 L272 35 L253 50 L260 72 L240 59 L220 72 L227 50 L208 35 L232 34 Z"
            fill="url(#starTopGrad)" stroke="#fff6d4" stroke-width="1.2"/>
        </g>
      </svg>
    `;

    // Local Sparkle Burst Canvas
    const particles = [];
    let ctx = null;
    if (sparkleCanvas) {
      ctx = sparkleCanvas.getContext('2d');
      const resize = () => {
        sparkleCanvas.width = stage.clientWidth;
        sparkleCanvas.height = stage.clientHeight;
      };
      resize();
      global.addEventListener('resize', resize, { passive: true });
    }

    function spawnTreeParticles(normX, normY, count, palette) {
      if (!sparkleCanvas || !ctx) return;
      const ox = normX * sparkleCanvas.width;
      const oy = normY * sparkleCanvas.height;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 4.5;
        particles.push({
          x: ox,
          y: oy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          r: 1.8 + Math.random() * 3.4,
          life: 1,
          color: palette[i % palette.length]
        });
      }
    }

    function renderSparkles() {
      if (ctx && sparkleCanvas) {
        ctx.clearRect(0, 0, sparkleCanvas.width, sparkleCanvas.height);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.05;
          p.life -= 0.02;
          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          ctx.globalAlpha = p.life;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      global.requestAnimationFrame(renderSparkles);
    }
    global.requestAnimationFrame(renderSparkles);

    function triggerStarExplosion() {
      spawnTreeParticles(0.5, 0.12, 75, ['#fff7d6', '#ffe08a', '#e6b84c', '#ffffff']);
      if (typeof gsap !== 'undefined') {
        const starEl = document.getElementById('tree-star-topper');
        if (starEl) {
          gsap.fromTo(
            starEl,
            { scale: 1.45, rotation: -18 },
            { scale: 1, rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)' }
          );
        }
      }
      if (inspectorIcon) inspectorIcon.textContent = '★';
      if (inspectorTitle) inspectorTitle.textContent = 'The Golden North Star';
      if (inspectorDesc) {
        inspectorDesc.textContent = 'A radiant burst of golden starlight crowns the tree and illuminates the winter night.';
      }
      if (global.SantaAudio) global.SantaAudio.playStarBurst();
    }

    function triggerOrnament(ornamentObj, el) {
      discoveredSet.add(ornamentObj.id);
      if (counterEl) {
        counterEl.textContent = `${discoveredSet.size} / ${ORNAMENTS.length} Ornaments Awakened`;
      }
      if (inspectorIcon) inspectorIcon.textContent = '✦';
      if (inspectorTitle) inspectorTitle.textContent = ornamentObj.name;
      if (inspectorDesc) inspectorDesc.textContent = ornamentObj.blessing;

      // Unique animation per ornament
      if (typeof gsap !== 'undefined') {
        if (ornamentObj.anim === 'spin') {
          gsap.fromTo(el, { rotation: 0, scale: 1.3 }, { rotation: 360, scale: 1, duration: 0.75, ease: 'back.out(1.6)' });
        } else if (ornamentObj.anim === 'bounce') {
          gsap.fromTo(el, { y: -14, scale: 1.25 }, { y: 0, scale: 1, duration: 0.7, ease: 'bounce.out' });
        } else if (ornamentObj.anim === 'swing') {
          gsap.fromTo(el, { rotation: -22 }, { rotation: 0, duration: 1.0, ease: 'elastic.out(1.2, 0.35)' });
        } else {
          gsap.fromTo(el, { scale: 1.48 }, { scale: 1, duration: 0.65, ease: 'elastic.out(1, 0.4)' });
        }
      }

      spawnTreeParticles(ornamentObj.cx / 480, ornamentObj.cy / 570, 26, [
        ornamentObj.highlight,
        '#ffe4a1',
        '#ffffff'
      ]);

      if (global.SantaAudio) global.SantaAudio.playChime(ornamentObj.id);
    }

    // Bind Ornament Click & Keyboard Events
    host.querySelectorAll('.tree-ornament').forEach((el) => {
      const id = Number(el.getAttribute('data-ornament-id'));
      const data = ORNAMENTS.find((o) => o.id === id);
      if (!data) return;

      const handle = () => triggerOrnament(data, el);
      el.addEventListener('click', handle);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handle();
        }
      });
    });

    // Bind Star Click
    const starEl = document.getElementById('tree-star-topper');
    if (starEl) {
      starEl.addEventListener('click', triggerStarExplosion);
      starEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerStarExplosion();
        }
      });
    }

    if (starBtn) {
      starBtn.addEventListener('click', triggerStarExplosion);
    }

    // Light Up the Tree Button
    if (lightBtn) {
      lightBtn.addEventListener('click', () => {
        isIlluminated = !isIlluminated;
        stage.classList.toggle('illuminated', isIlluminated);
        const label = lightBtn.querySelector('span:last-child');
        if (label) {
          label.textContent = isIlluminated ? 'Dim Tree Lights' : 'Light Up the Tree';
        }
        if (isIlluminated) {
          const lights = Array.from(host.querySelectorAll('.fairy-light')).reverse();
          lights.forEach((dot, idx) => {
            setTimeout(() => {
              dot.style.opacity = '1';
              dot.setAttribute('r', '4.8');
            }, idx * 24);
          });
          setTimeout(triggerStarExplosion, lights.length * 22);
        } else {
          host.querySelectorAll('.fairy-light').forEach((dot) => {
            dot.style.opacity = '';
            dot.setAttribute('r', '3.6');
          });
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initTree);
})(window);
