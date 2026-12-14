/**
 * SantaMagic — Christmas Wish Generator
 * Creates personalized heirloom greeting cards with Copy and Web Share API support.
 */
(function (global) {
  'use strict';

  const WISH_TEMPLATES = [
    (name) =>
      `May the quiet hush of midnight snow carry warmth to your hearth, ${name}, wonder to your eyes, and golden joy into every morning of the coming year.`,
    (name) =>
      `Across starlit skies and frosted pines, may this Christmas surround you, ${name}, with treasured laughter, gentle peace, and dreams that glow bright.`,
    (name) =>
      `Like lantern light spilling onto fresh winter snow, may your heart shine brightly this season, ${name}, blessed with love that lingers long after December.`,
    (name) =>
      `Wishing you a Christmas wrapped in quiet enchantment, ${name} — where every candle glows warmer, every memory feels sweeter, and every hope takes flight.`,
    (name) =>
      `May the timeless magic of Christmas Eve bring comfort to your doorstep, ${name}, harmony to your days, and endless wonder in the year ahead.`
  ];

  function initWishes() {
    const form = document.getElementById('wish-form');
    const nameInput = document.getElementById('wish-name-input');
    const salutationEl = document.getElementById('wish-salutation');
    const bodyEl = document.getElementById('wish-body');
    const wishCard = document.getElementById('wish-card');
    const copyBtn = document.getElementById('copy-wish-btn');
    const copyLabel = document.getElementById('copy-wish-label');
    const shareBtn = document.getElementById('share-wish-btn');
    const statusEl = document.getElementById('wish-status');

    if (!form || !nameInput || !salutationEl || !bodyEl) return;

    let templateIdx = 0;

    function showStatus(msg) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      clearTimeout(showStatus._t);
      showStatus._t = setTimeout(() => {
        statusEl.textContent = '';
      }, 3500);
    }

    function getFullWishText() {
      return `${salutationEl.textContent}\n\n${bodyEl.textContent.trim()}\n\n— Sent with SantaMagic`;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const rawName = nameInput.value.trim();
      const cleanName = rawName ? rawName.replace(/[<>]/g, '') : 'Friend';

      templateIdx = (templateIdx + 1) % WISH_TEMPLATES.length;
      salutationEl.textContent = `Dearest ${cleanName},`;
      bodyEl.textContent = WISH_TEMPLATES[templateIdx](cleanName);

      if (wishCard && typeof gsap !== 'undefined') {
        gsap.fromTo(
          wishCard,
          { y: 14, opacity: 0.55, scale: 0.98 },
          { y: 0, opacity: 1, scale: 1, duration: 0.65, ease: 'power3.out' }
        );
      }

      if (wishCard && global.SantaCelebration) {
        const rect = wishCard.getBoundingClientRect();
        global.SantaCelebration.burstAt(rect.left + rect.width / 2, rect.top + 30, 32);
      }
      if (global.SantaAudio) global.SantaAudio.playSparkle();
      showStatus(`Personalized Christmas wish crafted for ${cleanName}.`);
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const text = getFullWishText();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
          } else {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          }
          if (copyLabel) copyLabel.textContent = 'Copied!';
          showStatus('Christmas wish copied to your clipboard.');
          if (global.SantaAudio) global.SantaAudio.playChime(4);
          setTimeout(() => {
            if (copyLabel) copyLabel.textContent = 'Copy Wish';
          }, 2200);
        } catch (_) {
          showStatus('Please select the card text to copy manually.');
        }
      });
    }

    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        const text = getFullWishText();
        if (navigator.share) {
          try {
            await navigator.share({
              title: 'A Christmas Wish from SantaMagic',
              text
            });
            showStatus('Christmas wish shared with magic!');
            if (global.SantaAudio) global.SantaAudio.playChime(6);
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }

        // Graceful fallback when Web Share API is unavailable (e.g., desktop Chrome/Edge)
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            showStatus('Web Share unavailable here — wish copied to clipboard for sharing!');
          } else {
            showStatus('Share directly by copying the wish card text.');
          }
        } catch (_) {
          showStatus('Use Copy Wish to share your greeting.');
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initWishes);
})(window);
