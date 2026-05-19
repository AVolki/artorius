'use strict';

/* ─────────────────────────────────────────────
   PRELOADER STATE MACHINE
   DARK FIELD → SCAN LINE → LOCK TEXT (blur→clarity) → RELEASE
───────────────────────────────────────────── */
(function initPreloader() {
  const preloader     = document.getElementById('preloader');
  const preloaderLine = document.getElementById('preloader-line');
  const preloaderText = document.getElementById('preloader-text');

  if (!preloader || !preloaderLine || !preloaderText) return;

  let state = 'INIT';

  function enterAnimation() {
    if (state !== 'INIT') return;
    state = 'ANIMATION';

    /* Double rAF guarantees layout is painted before transition begins */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        /* SCAN LINE expands — scan feel */
        preloaderLine.style.width = '100%';

        /* LOCK TEXT — blur collapses into clarity in parallel */
        preloaderText.classList.add('visible');

        /* Wait for the scan line transition to complete, then hold */
        preloaderLine.addEventListener('transitionend', function onLineEnd(e) {
          if (e.propertyName !== 'width') return;
          enterHold();
        }, { once: true });
      });
    });
  }

  function enterHold() {
    if (state !== 'ANIMATION') return;
    state = 'HOLD';

    /* 1.5s enforced hold — feels inevitable, not fast */
    setTimeout(enterExit, 1500);
  }

  function enterExit() {
    if (state !== 'HOLD') return;
    state = 'EXIT';

    /* RELEASE — architectural UI emerges through the fade */
    preloader.classList.add('exit');

    preloader.addEventListener('transitionend', function onFadeEnd(e) {
      if (e.propertyName !== 'opacity') return;
      preloader.style.display = 'none';
    }, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', enterAnimation);
  } else {
    enterAnimation();
  }
})();

/* ─────────────────────────────────────────────
   NAVBAR — scroll-based elevation
───────────────────────────────────────────── */
(function initNavbar() {
  const navbar = document.getElementById('navbar');

  if (!navbar) return;

  let ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;

    requestAnimationFrame(function () {
      if (window.scrollY > 24) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
})();

/* ─────────────────────────────────────────────
   REVEAL 2.0 OBSERVER
   threshold: 0.15 — elements settle as they cross the viewport
───────────────────────────────────────────── */
(function initReveal() {
  const elements = document.querySelectorAll('.reveal');

  if (!elements.length) return;

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  elements.forEach(function (el) {
    observer.observe(el);
  });
})();

/* ─────────────────────────────────────────────
   CARD ATTENTION MAGNET — JS fallback
   CSS :has() handles modern browsers.
   This ensures the behavior on engines without :has() support.
───────────────────────────────────────────── */
(function initCardAttention() {
  const grids = document.querySelectorAll('.services-grid');

  if (!grids.length) return;

  /* Detect :has() support — skip JS layer if CSS handles it natively */
  try {
    document.querySelector('.services-grid:has(.card)');
    return;
  } catch (_) {
    /* :has() unsupported — continue with JS fallback */
  }

  grids.forEach(function (grid) {
    const cards = grid.querySelectorAll('.card');

    cards.forEach(function (card) {
      card.addEventListener('mouseenter', function () {
        cards.forEach(function (sibling) {
          if (sibling !== card) {
            sibling.style.opacity = '0.55';
          }
        });
      });

      card.addEventListener('mouseleave', function () {
        cards.forEach(function (sibling) {
          sibling.style.opacity = '';
        });
      });
    });
  });
})();

/* ─────────────────────────────────────────────
   CONTACT FORM HANDLER
───────────────────────────────────────────── */
(function initContactForm() {
  const form = document.getElementById('contact-form');

  if (!form) return;

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    const container = form.parentElement;
    form.remove();

    const confirmation = document.createElement('div');
    confirmation.className = 'form-confirmation';
    confirmation.innerHTML =
      '<p class="label">MESSAGE RECEIVED</p>' +
      '<p class="secondary-text">We will respond within one business day.</p>';

    container.appendChild(confirmation);
  });
})();
