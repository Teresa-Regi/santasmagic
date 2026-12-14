/**
 * SantaMagic — Festive Christmas Gallery & Full-Screen Lightbox
 * 8 high-resolution Christmas scenes with lazy loading, fallback SVG data URL,
 * smooth hover zoom, full-screen lightbox, and keyboard/button navigation.
 */
(function (global) {
  'use strict';

  const GALLERY_ITEMS = [
    {
      src: 'assets/images/gallery-1-tree.jpg',
      tag: 'Christmas Tree',
      title: 'Midnight Evergreen Majesty',
      desc: 'A towering snow-dusted pine dressed in champagne gold lights and crimson glass baubles under starry skies.'
    },
    {
      src: 'assets/images/gallery-2-village.jpg',
      tag: 'Snow-Covered Village',
      title: 'Whistler Winter Promenade',
      desc: 'Snow-laden alpine streets glowing with golden street lanterns and festive evening wonder.'
    },
    {
      src: 'assets/images/gallery-3-santa.jpg',
      tag: 'Santa Claus',
      title: 'Lantern Before Midnight Flight',
      desc: 'Santa Claus preparing his ornate red-and-gold sleigh with brass lantern light in the snowy forest.'
    },
    {
      src: 'assets/images/gallery-4-reindeer.jpg',
      tag: 'Reindeer',
      title: 'Guardians of the Northern Pines',
      desc: 'Majestic winter reindeer standing in frosted snow beneath subtle emerald-gold northern starlight.'
    },
    {
      src: 'assets/images/gallery-5-decorations.jpg',
      tag: 'Christmas Decorations',
      title: 'Ornaments & Warm Bokeh',
      desc: 'Festive handcrafted baubles and evergreen boughs bathed in soft golden holiday bokeh.'
    },
    {
      src: 'assets/images/gallery-6-landscape.jpg',
      tag: 'Winter Landscape',
      title: 'Moonlit Alpine Valley',
      desc: 'Crisp snowdrifts, towering winter pines, and a distant golden cabin beneath a luminous full moon.'
    },
    {
      src: 'assets/images/gallery-7-lights.jpg',
      tag: 'Christmas Lights',
      title: 'Lantern-Lit Christmas Square',
      desc: 'Snow-blanketed cottages and golden street lamps glowing around an illuminated holiday pine.'
    },
    {
      src: 'assets/images/gallery-8-gifts.jpg',
      tag: 'Wrapped Gifts',
      title: 'Heirloom Keepsake Parcels',
      desc: 'Deep emerald, crimson, and midnight parcels tied in satin champagne-gold ribbons by the hearth.'
    }
  ];

  const FALLBACK_SVG =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#091a3a"/>
            <stop offset="100%" stop-color="#072b23"/>
          </linearGradient>
        </defs>
        <rect width="800" height="1000" fill="url(#g)"/>
        <circle cx="400" cy="420" r="90" fill="none" stroke="#e6c57a" stroke-width="4" opacity="0.7"/>
        <text x="400" y="438" text-anchor="middle" fill="#e6c57a" font-family="Georgia,serif" font-size="64">✦</text>
        <text x="400" y="560" text-anchor="middle" fill="#f6f8fc" font-family="Georgia,serif" font-size="28">SantaMagic Gallery</text>
      </svg>`
    );

  function initGallery() {
    const grid = document.getElementById('gallery-grid');
    const lightbox = document.getElementById('gallery-lightbox');
    const backdrop = document.getElementById('lightbox-backdrop');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');
    const lbImg = document.getElementById('lightbox-img');
    const lbCounter = document.getElementById('lightbox-counter');
    const lbTitle = document.getElementById('lightbox-title');
    const lbDesc = document.getElementById('lightbox-desc');

    if (!grid || !lightbox) return;

    let currentIdx = 0;
    let lastFocusedEl = null;

    function showSlide(index) {
      currentIdx = (index + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
      const item = GALLERY_ITEMS[currentIdx];
      lbImg.src = item.src;
      lbImg.alt = `${item.title} — ${item.desc}`;
      lbCounter.textContent = `${currentIdx + 1} / ${GALLERY_ITEMS.length}`;
      lbTitle.textContent = item.title;
      lbDesc.textContent = item.desc;

      if (typeof gsap !== 'undefined') {
        gsap.fromTo(lbImg, { opacity: 0.4, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'power2.out' });
      }
    }

    function openLightbox(index, triggerEl) {
      lastFocusedEl = triggerEl || document.activeElement;
      showSlide(index);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      if (closeBtn) closeBtn.focus();
      if (global.SantaAudio) global.SantaAudio.playSparkle();
    }

    function closeLightbox() {
      lightbox.hidden = true;
      document.body.style.overflow = '';
      if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
        lastFocusedEl.focus();
      }
    }

    const fragment = document.createDocumentFragment();
    GALLERY_ITEMS.forEach((item, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gallery-card';
      card.setAttribute('aria-label', `Open ${item.title} in lightbox`);

      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.title;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.addEventListener('error', () => {
        if (img.src !== FALLBACK_SVG) img.src = FALLBACK_SVG;
      });

      const overlay = document.createElement('div');
      overlay.className = 'gallery-overlay';
      overlay.innerHTML = `
        <span class="gallery-tag">${item.tag}</span>
        <h3 class="gallery-title">${item.title}</h3>
      `;

      card.appendChild(img);
      card.appendChild(overlay);
      card.addEventListener('click', () => openLightbox(idx, card));
      fragment.appendChild(card);
    });

    grid.appendChild(fragment);

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (backdrop) backdrop.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', () => showSlide(currentIdx - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => showSlide(currentIdx + 1));

    lbImg.addEventListener('error', () => {
      if (lbImg.src !== FALLBACK_SVG) lbImg.src = FALLBACK_SVG;
    });

    document.addEventListener('keydown', (e) => {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showSlide(currentIdx - 1);
      if (e.key === 'ArrowRight') showSlide(currentIdx + 1);
    });
  }

  document.addEventListener('DOMContentLoaded', initGallery);
})(window);
