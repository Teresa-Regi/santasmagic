/**
 * SantaMagic — Core Application Controller
 * Handles Navigation, Active Section Highlighting, Smooth Scroll,
 * Dynamic Christmas Countdown (next Dec 25), and GSAP ScrollTrigger Reveals.
 */
(function (global) {
  'use strict';

  const prefersReducedMotion =
    global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pad2(n) {
    return String(Math.max(0, Math.floor(n))).padStart(2, '0');
  }

  function initCountdown() {
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minsEl = document.getElementById('cd-minutes');
    const secsEl = document.getElementById('cd-seconds');
    const labelEl = document.getElementById('countdown-target-label');
    const gridEl = document.getElementById('countdown-grid');
    const arrivedEl = document.getElementById('christmas-arrived-banner');

    if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

    const prev = { d: '', h: '', m: '', s: '' };

    function setDigit(el, key, val) {
      if (prev[key] !== val) {
        prev[key] = val;
        el.textContent = val;
        if (!prefersReducedMotion) {
          el.classList.remove('tick');
          // Force reflow so animation replays cleanly
          void el.offsetWidth;
          el.classList.add('tick');
        }
      }
    }

    function update() {
      const now = new Date();
      const year = now.getFullYear();
      const isChristmasDay = now.getMonth() === 11 && now.getDate() === 25;

      if (isChristmasDay) {
        if (gridEl) gridEl.classList.add('hidden');
        if (arrivedEl) arrivedEl.classList.remove('hidden');
        if (labelEl) labelEl.textContent = `Merry Christmas — December 25, ${year}`;
        return;
      }

      if (gridEl) gridEl.classList.remove('hidden');
      if (arrivedEl) arrivedEl.classList.add('hidden');

      let targetYear = year;
      if (now.getMonth() === 11 && now.getDate() > 25) {
        targetYear = year + 1;
      }

      const target = new Date(targetYear, 11, 25, 0, 0, 0, 0);
      if (labelEl) {
        labelEl.textContent = `Counting every enchanted second until December 25, ${targetYear}`;
      }

      const diffMs = Math.max(0, target.getTime() - now.getTime());
      const totalSecs = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSecs / 86400);
      const hours = Math.floor((totalSecs % 86400) / 3600);
      const mins = Math.floor((totalSecs % 3600) / 60);
      const secs = totalSecs % 60;

      setDigit(daysEl, 'd', pad2(days));
      setDigit(hoursEl, 'h', pad2(hours));
      setDigit(minsEl, 'm', pad2(mins));
      setDigit(secsEl, 's', pad2(secs));
    }

    update();
    setInterval(update, 1000);
  }

  function initNavigation() {
    const header = document.getElementById('site-header');
    const toggleBtn = document.getElementById('nav-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const enterBtn = document.getElementById('enter-magic-btn');

    function onScrollHeader() {
      if (!header) return;
      header.classList.toggle('scrolled', global.scrollY > 36);
    }
    onScrollHeader();
    global.addEventListener('scroll', onScrollHeader, { passive: true });

    if (toggleBtn && navMenu) {
      toggleBtn.addEventListener('click', () => {
        const isOpen = navMenu.classList.toggle('open');
        toggleBtn.classList.toggle('open', isOpen);
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
      });
    }

    function scrollToHash(hash) {
      const target = document.querySelector(hash);
      if (!target) return;
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }

    navLinks.forEach((link) => {
      link.addEventListener('click', (e) => {
        const href = link.getAttribute('href');
        if (href && href.startsWith('#')) {
          e.preventDefault();
          scrollToHash(href);
          if (navMenu && navMenu.classList.contains('open')) {
            navMenu.classList.remove('open');
            if (toggleBtn) {
              toggleBtn.classList.remove('open');
              toggleBtn.setAttribute('aria-expanded', 'false');
            }
          }
        }
      });
    });

    if (enterBtn) {
      enterBtn.addEventListener('click', () => {
        if (global.SantaAudio && !global.SantaAudio.isMuted && !global.SantaAudio.isPlaying) {
          global.SantaAudio.startMusic();
        }
        scrollToHash('#countdown');
      });
    }

    // Active Navigation Highlighting via IntersectionObserver
    const sectionIds = navLinks
      .map((l) => l.getAttribute('data-section'))
      .filter(Boolean);

    if ('IntersectionObserver' in global) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              navLinks.forEach((l) => {
                l.classList.toggle('active', l.getAttribute('data-section') === id);
              });
            }
          });
        },
        { rootMargin: '-42% 0px -48% 0px', threshold: 0.01 }
      );

      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }
  }

  function initGSAPAnimations() {
    if (prefersReducedMotion || typeof gsap === 'undefined') return;

    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Hero entrance choreography (never hides text at opacity 0 if GSAP hasn't ticked yet)
    gsap.from('.hero-content > *', {
      y: 16,
      duration: 0.7,
      stagger: 0.09,
      ease: 'power3.out',
      clearProps: 'transform'
    });

    // Scroll-triggered section reveals
    const reveals = document.querySelectorAll('.gs-reveal');
    reveals.forEach((el) => {
      gsap.from(el, {
        y: 34,
        opacity: 0,
        duration: 0.85,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          once: true
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initCountdown();
    initNavigation();
    initGSAPAnimations();
  });
})(window);
