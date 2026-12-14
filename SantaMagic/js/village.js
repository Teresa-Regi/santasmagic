/**
 * SantaMagic — Magical Christmas Village
 * Interactive snow-covered alpine cottages, glowing windows, chimney smoke,
 * pine trees, vintage street lamps, starry sky canvas, and scroll parallax.
 */
(function (global) {
  'use strict';

  const VILLAGE_BUILDINGS = [
    {
      id: 'bakery',
      tag: 'East Hearth Lane',
      title: "Mrs. Claus's Gingerbread Bakery",
      story: 'Cinnamon, roasted nutmeg, and warm vanilla drift through frosted panes as fresh honey-ginger loaves cool for the midnight sleigh.',
      width: 148,
      height: 146,
      roofColor: '#1f3656',
      wallColor: '#1a273d',
      chimneySide: 'right',
      type: 'cottage'
    },
    {
      id: 'workshop',
      tag: 'Pinecroft Square',
      title: "The Toymaker's Timber Workshop",
      story: 'Inside, clockwork trains and carved wooden rocking horses shimmer beneath brass workbench lamps until the very last ribbon is tied.',
      width: 168,
      height: 158,
      roofColor: '#253c5e',
      wallColor: '#22314a',
      chimneySide: 'left',
      type: 'cottage'
    },
    {
      id: 'chapel',
      tag: 'Village Center',
      title: 'The Midnight Belfry Chapel',
      story: 'When the snow falls hushed and deep, its bronze bell tolls softly across the valley to welcome Christmas Eve.',
      width: 136,
      height: 238,
      roofColor: '#1b314f',
      wallColor: '#17263f',
      chimneySide: 'none',
      type: 'chapel'
    },
    {
      id: 'post',
      tag: 'Starlight Crossing',
      title: 'The Post Office of Wishes',
      story: 'Bundles of sealed letters addressed to the North Pole rest beside glowing lanterns, ready to be carried above the clouds.',
      width: 154,
      height: 148,
      roofColor: '#223859',
      wallColor: '#1b2b44',
      chimneySide: 'right',
      type: 'cottage'
    },
    {
      id: 'inn',
      tag: 'West Lantern Path',
      title: 'The Silver Pine Inn',
      story: 'Travelers warm their mittens beside crackling birchwood fires while golden light spills onto the snow-covered cobblestones.',
      width: 160,
      height: 152,
      roofColor: '#1e3555',
      wallColor: '#1d2b40',
      chimneySide: 'left',
      type: 'cottage'
    }
  ];

  function renderVillageStars() {
    const canvas = document.getElementById('village-stars-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    function draw() {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : 1200;
      const h = parent ? parent.clientHeight : 520;
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < 95; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h * 0.65;
        const r = Math.random() * 1.4 + 0.3;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 240, 222, ${(0.35 + Math.random() * 0.6).toFixed(2)})`;
        ctx.fill();
      }
    }

    draw();
    global.addEventListener('resize', draw, { passive: true });
  }

  function buildBuildingSVG(b) {
    if (b.type === 'chapel') {
      return `
        <svg viewBox="0 0 140 240" width="${b.width}" height="${b.height}" aria-hidden="true">
          <!-- Tower body -->
          <rect x="34" y="88" width="72" height="152" fill="${b.wallColor}" stroke="#394f75" stroke-width="1.5"/>
          <!-- Side wings -->
          <rect x="10" y="158" width="120" height="82" fill="${b.wallColor}" stroke="#394f75" stroke-width="1.5"/>
          <!-- Spire -->
          <polygon points="70,8 30,90 110,90" fill="${b.roofColor}"/>
          <!-- Snow on Spire -->
          <path d="M70 8 L46 56 Q58 62 70 54 Q82 62 94 56 Z" fill="#eaf2ff" opacity="0.9"/>
          <!-- Star finial -->
          <circle cx="70" cy="8" r="4" fill="#ffe4a1"/>
          <!-- Glowing Rose & Arched Windows -->
          <circle class="cottage-window" cx="70" cy="112" r="11" fill="#ffcf72"/>
          <path class="cottage-window" d="M58 186 V158 A12 12 0 0 1 82 158 V186 Z" fill="#ffcf72"/>
          <rect class="cottage-window" x="20" y="176" width="14" height="24" rx="7" fill="#ffd27d"/>
          <rect class="cottage-window" x="106" y="176" width="14" height="24" rx="7" fill="#ffd27d"/>
          <!-- Arched Wooden Door -->
          <path d="M58 240 V206 A12 12 0 0 1 82 206 V240 Z" fill="#3a2016" stroke="#c89a42" stroke-width="1.5"/>
          <!-- Wreath -->
          <circle cx="70" cy="212" r="6" fill="none" stroke="#1f7a53" stroke-width="3"/>
          <circle cx="70" cy="216" r="1.8" fill="#d42636"/>
        </svg>
      `;
    }

    const chimX = b.chimneySide === 'left' ? 28 : 112;
    return `
      <svg viewBox="0 0 160 155" width="${b.width}" height="${b.height}" aria-hidden="true">
        <!-- Chimney -->
        <rect x="${chimX}" y="14" width="18" height="44" fill="#4f2c27" stroke="#2c1714" stroke-width="1"/>
        <rect x="${chimX - 2}" y="12" width="22" height="5" rx="2" fill="#e9f2ff"/>
        <!-- Main Cottage Body -->
        <rect x="16" y="68" width="128" height="87" fill="${b.wallColor}" stroke="#394f75" stroke-width="1.5"/>
        <!-- Timber Beam Trim -->
        <line x1="16" y1="108" x2="144" y2="108" stroke="#2d3f60" stroke-width="3"/>
        <!-- Pitched Roof -->
        <polygon points="80,22 6,74 154,74" fill="${b.roofColor}"/>
        <!-- Thick Snow Drape on Roof -->
        <path d="M80 20 L6 74 Q26 84 44 74 Q64 84 80 73 Q98 84 116 74 Q134 84 154 74 Z" fill="#eaf2ff" opacity="0.92"/>
        <!-- Warm Glowing Windows -->
        <rect class="cottage-window" x="28" y="84" width="24" height="22" rx="2" fill="#ffd178"/>
        <line x1="40" y1="84" x2="40" y2="106" stroke="#2a1d13" stroke-width="2"/>
        <line x1="28" y1="95" x2="52" y2="95" stroke="#2a1d13" stroke-width="2"/>

        <rect class="cottage-window" x="108" y="84" width="24" height="22" rx="2" fill="#ffd178"/>
        <line x1="120" y1="84" x2="120" y2="106" stroke="#2a1d13" stroke-width="2"/>
        <line x1="108" y1="95" x2="132" y2="95" stroke="#2a1d13" stroke-width="2"/>

        <!-- Attic Window -->
        <circle class="cottage-window" cx="80" cy="52" r="9" fill="#ffd88b"/>
        <!-- Cozy Door & Wreath -->
        <rect x="67" y="114" width="26" height="41" rx="3" fill="#4b2619" stroke="#d5a64a" stroke-width="1.5"/>
        <circle cx="80" cy="128" r="6" fill="none" stroke="#18714a" stroke-width="3"/>
        <circle cx="80" cy="133" r="1.8" fill="#d42636"/>
        <!-- Snow Window Sills -->
        <rect x="26" y="105" width="28" height="4" rx="2" fill="#eef4ff"/>
        <rect x="106" y="105" width="28" height="4" rx="2" fill="#eef4ff"/>
      </svg>
    `;
  }

  function buildStreetLampHTML() {
    return `
      <div class="village-lamp" aria-hidden="true">
        <div class="lamp-halo"></div>
        <svg viewBox="0 0 24 118" width="24" height="118">
          <rect x="10.5" y="24" width="3" height="94" fill="#182233"/>
          <rect x="7" y="110" width="10" height="8" rx="2" fill="#182233"/>
          <polygon points="12,4 5,13 19,13" fill="#c79b44"/>
          <rect x="7" y="13" width="10" height="11" rx="2" fill="#ffdf8e"/>
        </svg>
      </div>
    `;
  }

  function buildVillagePineHTML() {
    return `
      <svg viewBox="0 0 70 115" width="64" height="106" aria-hidden="true" style="flex-shrink:0">
        <rect x="31" y="92" width="8" height="23" fill="#2e1b12"/>
        <polygon points="35,6 10,48 60,48" fill="#0d3d31"/>
        <polygon points="35,28 6,72 64,72" fill="#0a3329"/>
        <polygon points="35,50 2,96 68,96" fill="#082820"/>
        <path d="M35 6 L21 30 Q28 34 35 28 Q42 34 49 30 Z" fill="#e6f0ff" opacity="0.82"/>
        <circle cx="28" cy="40" r="2" fill="#ffe194"/>
        <circle cx="44" cy="60" r="2" fill="#ff5a67"/>
        <circle cx="22" cy="78" r="2" fill="#ffe194"/>
        <circle cx="48" cy="84" r="2" fill="#ffe194"/>
      </svg>
    `;
  }

  function initVillage() {
    renderVillageStars();
    const container = document.getElementById('village-houses-container');
    const storyTag = document.getElementById('village-story-tag');
    const storyTitle = document.getElementById('village-story-title');
    const storyText = document.getElementById('village-story-text');
    if (!container) return;

    const fragment = document.createDocumentFragment();

    VILLAGE_BUILDINGS.forEach((b, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cottage-item';
      btn.setAttribute('aria-label', `${b.title} — Click to read its Christmas story`);
      btn.innerHTML = `
        ${
          b.chimneySide !== 'none'
            ? `<div class="chimney-smoke-group" style="left:${b.chimneySide === 'left' ? '20%' : '70%'}">
                 <span class="smoke-puff"></span>
                 <span class="smoke-puff"></span>
                 <span class="smoke-puff"></span>
               </div>`
            : ''
        }
        ${buildBuildingSVG(b)}
      `;

      btn.addEventListener('click', () => {
        container.querySelectorAll('.cottage-item').forEach((el) => el.classList.remove('active'));
        btn.classList.add('active');
        if (storyTag) storyTag.textContent = b.tag;
        if (storyTitle) storyTitle.textContent = b.title;
        if (storyText) storyText.textContent = b.story;
        if (global.SantaAudio) global.SantaAudio.playChime(idx);
      });

      fragment.appendChild(btn);

      if (idx < VILLAGE_BUILDINGS.length - 1) {
        const spacer = document.createElement('div');
        spacer.style.display = 'flex';
        spacer.style.alignItems = 'flex-end';
        spacer.style.gap = '6px';
        spacer.innerHTML = idx % 2 === 0 ? buildStreetLampHTML() : buildVillagePineHTML();
        fragment.appendChild(spacer);
      }
    });

    container.appendChild(fragment);

    // Subtle Scroll Parallax for Village Layers
    const stage = document.getElementById('village-scene');
    if (stage && typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      const layers = stage.querySelectorAll('[data-parallax]');
      layers.forEach((layer) => {
        const speed = parseFloat(layer.getAttribute('data-parallax')) || 0.1;
        gsap.to(layer, {
          y: () => -70 * speed,
          ease: 'none',
          scrollTrigger: {
            trigger: stage,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initVillage);
})(window);
