
/**
 * SantaMagic — Three Personal Christmas Gifts
 * Gifts can only be opened on December 25, 2026.
 */
(function (global) {
  'use strict';

  const CHRISTMAS_YEAR = 2026;
  const CHRISTMAS_MONTH = 11; // December (0 = January)
  const CHRISTMAS_DAY = 25;

  const GIFTS = [
    {
      id: 'mother',
      title: 'For Amma',
      subtitle: 'A gift filled with love',
      wrapBg: 'linear-gradient(145deg, #a81835, #650d20)',
      lidBg: 'linear-gradient(145deg, #d12a48, #85152d)',
      message: 'Merry Christmas, Mom! ❤️🎄 You are the greatest blessing in my life, and no gift in this world could ever match the love, care, and happiness you give me every single day. Thank you for being my strength, my comfort, my biggest supporter, and the person who makes every place feel like home. Your endless sacrifices, warm hugs, and beautiful smile make my world brighter. This Christmas, I wish you all the happiness, peace, good health, and love that your heart deserves. May your days always be filled with laughter, your worries fade away, and your dreams come true. I may not say it every day, but I am forever grateful to have you as my mother. I love you more than words can ever express. Merry Christmas to my forever favourite person! ❤️✨🎅'
    },
    {
      id: 'father',
      title: 'For Pappa',
      subtitle: 'A gift filled with gratitude',
      wrapBg: 'linear-gradient(145deg, #145b49, #073326)',
      lidBg: 'linear-gradient(145deg, #1b8063, #0b4938)',
      message: 'Merry Christmas, Dad! ❤️🎄 You are one of the biggest blessings in my life, my silent strength, and my forever hero. Thank you for all the sacrifices you make, the countless things you do without expecting anything in return, and for always being there even when you dont express your love in words. Your hard work, guidance, and support mean more to me than I could ever explain. I may not say it often, but I notice every little thing you do for our family, and I am truly grateful for it. This Christmas, I wish you endless happiness, good health, peace, and all the beautiful things you deserve. May your smile never fade, your heart always stay happy, and all your dreams come true. I am so lucky to have you as my father. Love you always, Dad! ❤️✨🎅'
    },
    {
      id: 'sister',
      title: 'For Annuzz',
      subtitle: 'A gift filled with memories',
      wrapBg: 'linear-gradient(145deg, #344c83, #17284f)',
      lidBg: 'linear-gradient(145deg, #4968a5, #243c70)',
      message: 'Merry Christmas to my sweetest annuzzz! ❤️🎄 You are not just my sister but also my built-in best friend, my partner in crime, my biggest headache, and one of the most precious people in my life. Thank you for all the crazy moments, silly fights, endless laughter, little secrets, and memories that make life so much more beautiful. No matter how much we fight or tease each other, you will always have a special place in my heart that nobody else can ever replace. I hope this Christmas brings you endless happiness, love, success, and everything your heart wishes for.Also I wish you ace your exams and get into the best college.You got it Kiddoo!!!! May your life always be filled with beautiful surprises, unforgettable moments, and reasons to smile. Never stop being your crazy, beautiful self. So lucky to have you as my sister. Love you always! ❤️✨🎅'
    }
  ];

  function isChristmasDay() {
    const today = new Date();

    return (
      today.getFullYear() === CHRISTMAS_YEAR &&
      today.getMonth() === CHRISTMAS_MONTH &&
      today.getDate() === CHRISTMAS_DAY
    );
  }

  function initGifts() {
    const grid = document.getElementById('gifts-grid');
    if (!grid) return;

    grid.innerHTML = '';
    const fragment = document.createDocumentFragment();

    GIFTS.forEach((gift) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `gift-card personal-gift gift-${gift.id}`;
      card.setAttribute('aria-expanded', 'false');

      card.innerHTML = `
        <div class="gift-box-visual" aria-hidden="true">
          <div class="gift-glow-core"></div>
          <div class="gift-bow"></div>
          <div class="gift-lid" style="background:${gift.lidBg}">
            <div class="gift-ribbon-v"></div>
          </div>
          <div class="gift-body" style="background:${gift.wrapBg}">
            <div class="gift-ribbon-v"></div>
            <div class="gift-ribbon-h"></div>
          </div>
        </div>

        <div class="personal-gift-copy">
          <h3 class="gift-label">${gift.title}</h3>
          <p class="gift-hint"></p>
          <div class="gift-message-reveal hidden" aria-live="polite"></div>
          <span class="personal-gift-action"></span>
        </div>
      `;

      const msgEl = card.querySelector('.gift-message-reveal');
      const hintEl = card.querySelector('.gift-hint');
      const actionEl = card.querySelector('.personal-gift-action');

      function updateLockedMessage() {
        if (isChristmasDay()) return;

        const today = new Date();
        const christmasDate = new Date(
          CHRISTMAS_YEAR,
          CHRISTMAS_MONTH,
          CHRISTMAS_DAY
        );

        if (today < christmasDate) {
          hintEl.textContent = 'A special surprise awaits on December 25!';
          actionEl.textContent = '🔒 LOCKED UNTIL CHRISTMAS';
        } else {
          hintEl.textContent = 'This special surprise was available on Christmas Day.';
          actionEl.textContent = '🔒 CHRISTMAS SURPRISE CLOSED';
        }
      }

      updateLockedMessage();

      card.setAttribute(
        'aria-label',
        isChristmasDay()
          ? `${gift.title} — Open your Christmas message`
          : `${gift.title} — Locked until Christmas Day`
      );

      card.addEventListener('click', () => {

        // Check the date every time someone clicks.
        if (!isChristmasDay()) {
          updateLockedMessage();

          card.classList.remove('opened');
          card.setAttribute('aria-expanded', 'false');

          if (msgEl) {
            msgEl.textContent = '';
            msgEl.classList.add('hidden');
          }

          return;
        }

        const isOpened = card.classList.toggle('opened');
        card.setAttribute('aria-expanded', String(isOpened));

        if (isOpened) {
          if (msgEl) {
            msgEl.textContent = gift.message;
            msgEl.classList.remove('hidden');
          }

          if (hintEl) {
            hintEl.textContent = 'A little message, from the heart ❤️';
          }

          if (actionEl) {
            actionEl.textContent = 'CLOSE PRESENT';
          }

          const rect = card.getBoundingClientRect();

          if (global.SantaCelebration) {
            global.SantaCelebration.burstAt(
              rect.left + rect.width / 2,
              rect.top + rect.height * 0.36,
              54
            );
          }

          if (global.SantaAudio) {
            global.SantaAudio.playGiftOpen();
          }

        } else {
          if (msgEl) msgEl.classList.add('hidden');

          if (hintEl) {
            hintEl.textContent = gift.subtitle;
          }

          if (actionEl) {
            actionEl.textContent = 'OPEN YOUR PRESENT ✦';
          }
        }
      });

      fragment.appendChild(card);
    });

    grid.appendChild(fragment);
  }

 if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGifts);
} else {
  initGifts();
}

})(window);