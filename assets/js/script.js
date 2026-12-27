/* ============================================================
   AWENDEV.ONLINE — Lightweight Vanilla JS (zero dependencies)
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var win = window;
  var reduceMotion = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------
     0. Dark / Light Theme Toggle (default: dark, persisted)
     ---------------------------------------------------------- */
  var THEME_KEY = 'awen-theme';
  var themeToggle = doc.querySelector('[data-theme-toggle]');
  var themeMeta = doc.querySelector('meta[name="theme-color"]');

  var applyTheme = function (theme) {
    var mode = theme === 'light' ? 'light' : 'dark';
    root.setAttribute('data-theme', mode);
    if (themeMeta) {
      themeMeta.setAttribute('content', mode === 'light' ? '#ffffff' : '#000000');
    }
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(mode === 'light'));
      themeToggle.setAttribute(
        'aria-label',
        mode === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'
      );
    }
  };

  var savedTheme = root.getAttribute('data-theme');
  try {
    var stored = win.localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') savedTheme = stored;
  } catch (e) {}
  applyTheme(savedTheme || 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      var next = current === 'light' ? 'dark' : 'light';
      applyTheme(next);
      try { win.localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  /* ----------------------------------------------------------
     1. Minimal Preloader Dismissal
     ---------------------------------------------------------- */
  var loader = doc.getElementById('site-loader');
  if (loader) {
    var hideLoader = function () {
      loader.classList.add('is-done');
    };
    if (reduceMotion) {
      hideLoader();
    } else {
      win.setTimeout(hideLoader, 550);
    }
  }

  /* ----------------------------------------------------------
     2. Navbar Scroll State & Mobile Menu Toggle
     ---------------------------------------------------------- */
  var navbar = doc.querySelector('.navbar');
  var navToggle = doc.querySelector('.nav-toggle');
  var nav = doc.getElementById('primary-nav');

  var updateNavBg = function () {
    if (!navbar) return;
    navbar.classList.toggle('is-scrolled', win.scrollY > 24);
  };
  updateNavBg();
  win.addEventListener('scroll', updateNavBg, { passive: true });

  var closeMenu = function () {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    doc.body.style.overflow = '';
  };

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      doc.body.style.overflow = isOpen ? 'hidden' : '';
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });

    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) closeMenu();
    });
  }

  /* ----------------------------------------------------------
     3. Active Section Link Highlight
     ---------------------------------------------------------- */
  var sectionLinks = Array.prototype.slice.call(doc.querySelectorAll('.nav__link[href^="#"]'));
  if ('IntersectionObserver' in win && sectionLinks.length) {
    var targets = sectionLinks
      .map(function (link) {
        return doc.querySelector(link.getAttribute('href'));
      })
      .filter(Boolean);

    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        sectionLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === id);
        });
      });
    }, { rootMargin: '-40% 0px -50% 0px' });

    targets.forEach(function (el) { navObserver.observe(el); });
  }

  /* ----------------------------------------------------------
     4. Subtle Scroll Reveal
     ---------------------------------------------------------- */
  var revealEls = doc.querySelectorAll('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in win && revealEls.length) {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ----------------------------------------------------------
     5. Subtle Horizontal Drift on CTA Band Watermark Lines
     ---------------------------------------------------------- */
  var driftLines = doc.querySelectorAll('.cta-band__line[data-shift]');
  var ctaBand = doc.querySelector('.cta-band');

  if (!reduceMotion && driftLines.length && ctaBand) {
    var ticking = false;
    var updateDrift = function () {
      var rect = ctaBand.getBoundingClientRect();
      var vh = win.innerHeight || 1;
      var progress = (vh - rect.top) / (vh + rect.height);
      var clamped = Math.max(0, Math.min(1, progress));
      var offset = (clamped - 0.5) * 90;

      driftLines.forEach(function (line) {
        var dir = Number(line.getAttribute('data-shift')) || 1;
        line.style.transform = 'translate3d(' + (offset * dir).toFixed(1) + 'px, 0, 0)';
      });
      ticking = false;
    };

    win.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      win.requestAnimationFrame(updateDrift);
    }, { passive: true });
    updateDrift();
  }
})();
