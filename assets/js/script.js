/* ============================================================
<<<<<<< HEAD
   AWENDEV.ONLINE — SCROLL STORY & PRELOADER (v2 — Optimized)
   ============================================================
   Perubahan utama:
   - Frame WebP dimuat bertahap dengan batas koneksi, bukan sekaligus
   - Frame langsung diproses setelah dimuat; halaman tampil tanpa menunggu semua frame
   - Cache warna theme (getComputedStyle dipanggil 1x, bukan tiap draw)
   - Cache semua frame, tidak evict agresif
   - Ganti tema: reprocess chunked, tidak freeze
   - Config terpusat: FRAME_COUNT, FRAME_EXT, FRAME_SIZE
=======
   AWENDEV.ONLINE — Lightweight Vanilla JS (zero dependencies)
>>>>>>> 82c3e5d7117dc47c5093edd194a089b867894c49
   ============================================================ */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var win = window;
  var reduceMotion = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----------------------------------------------------------
<<<<<<< HEAD
     KONFIGURASI — ubah di sini jika perlu
     ---------------------------------------------------------- */
  var FRAME_COUNT = 40;
  var FRAME_EXT   = 'webp';
  var FRAME_PATH  = 'assets/frames/';
  var FRAME_SIZE  = 768;
  var FRAME_LOAD_CONCURRENCY = 4;
  var LOADER_SAFETY_TIMEOUT = 5000;

  /* ----------------------------------------------------------
     Theme color cache — dipanggil 1x saat init & saat ganti tema
     ---------------------------------------------------------- */
  var themeColors = {
    paper: '#ffffff',
    earth: '#8b7355',
    ink: { r: 26, g: 26, b: 26 } // --color-charcoal di-parse ke RGB
  };

  function refreshThemeColors() {
    var s = getComputedStyle(root);
    themeColors.paper = s.getPropertyValue('--color-paper').trim() || '#ffffff';
    themeColors.earth = s.getPropertyValue('--color-earth').trim() || '#8b7355';
    var charcoal = s.getPropertyValue('--color-charcoal').trim() || '#1a1a1a';

    var temp = doc.createElement('canvas').getContext('2d');
    if (temp) {
      temp.fillStyle = charcoal;
      temp.fillRect(0, 0, 1, 1);
      var d = temp.getImageData(0, 0, 1, 1).data;
      themeColors.ink = { r: d[0], g: d[1], b: d[2] };
    }
  }

  /* ----------------------------------------------------------
     Preloader
     ---------------------------------------------------------- */
  var loaderEl    = doc.getElementById('site-loader');
  var loaderBarEl = loaderEl && loaderEl.querySelector('.loader__bar');
  var loaderSubEl = loaderEl && loaderEl.querySelector('.loader__sub');

  function setLoaderProgress(ratio) {
    var clamped = Math.max(0, Math.min(1, ratio));
    if (loaderBarEl) {
      // Hentikan animasi CSS (jika ada) agar width yang kita set terlihat
      loaderBarEl.style.animation = 'none';
      loaderBarEl.style.transition = 'width 0.25s ease';
      loaderBarEl.style.width = (clamped * 100) + '%';
      // Juga set CSS var untuk konsumen yang mungkin mengandalkannya
      loaderBarEl.style.setProperty('--loader-progress', clamped);
    }
    if (loaderSubEl) {
      if (clamped < 0.7) {
        loaderSubEl.textContent = 'MEMUAT ANIMASI...';
      } else if (clamped < 1) {
        loaderSubEl.textContent = 'MEMPROSES ANIMASI...';
      } else {
        loaderSubEl.textContent = 'SIAP';
      }
    }
  }

  function dismissLoader() {
    if (loaderEl && !loaderEl.classList.contains('is-loaded')) {
      loaderEl.classList.add('is-loaded');
    }
  }

  // Safety fallback — jika ada yang macet, tetap dismiss
  setTimeout(dismissLoader, LOADER_SAFETY_TIMEOUT);

  /* ----------------------------------------------------------
     Theme toggle (didaftarkan lebih awal)
     ---------------------------------------------------------- */
  var themeToggle = doc.querySelector('[data-theme-toggle]');
  var STORAGE_KEY = 'awen-theme';

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
    }
  }

  try {
    var stored = localStorage.getItem(STORAGE_KEY);
    if (stored) applyTheme(stored);
  } catch (e) {}

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      var next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(STORAGE_KEY, next); } catch (e) {}
    });
  }

  /* ----------------------------------------------------------
     Mobile navigation
=======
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
>>>>>>> 82c3e5d7117dc47c5093edd194a089b867894c49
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
<<<<<<< HEAD
     Scroll reveal
     ---------------------------------------------------------- */
  var revealEls = doc.querySelectorAll('.reveal, .section-editorial .contact-finale');
  if ('IntersectionObserver' in window && revealEls.length) {
    var observer = new IntersectionObserver(function (entries, obs) {
=======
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
>>>>>>> 82c3e5d7117dc47c5093edd194a089b867894c49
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
<<<<<<< HEAD
     Hero frame animation
     ---------------------------------------------------------- */
  var canvasWrap  = doc.getElementById('hero-canvas');
  var visualLayer = canvasWrap && canvasWrap.parentNode;
  var hero        = doc.getElementById('home');
  var work        = doc.getElementById('work');

  if (!canvasWrap || !visualLayer || !hero || !work) {
    dismissLoader();
    return;
  }

  var context = canvasWrap.getContext('2d', { alpha: true });
  if (!context) {
    console.warn('Hero frame animation disabled: 2D context unavailable.');
    dismissLoader();
    return;
  }

  var frameCache   = {};   // index 1..N -> { canvas, source }
  var currentFrame = 1;
  var canvasLogicalWidth = 0;
  var canvasLogicalHeight = 0;
  var scrollQueued = false;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var initialRect = visualLayer.getBoundingClientRect();
  var originalRect = {
    left: initialRect.left,
    top: initialRect.top + window.scrollY,
    width: initialRect.width,
    height: initialRect.height
  };

  // Pindahkan visualLayer ke body (fixed) dan sisipkan placeholder
  var placeholder = doc.createElement('div');
  placeholder.className = 'hero__3d-placeholder';
  visualLayer.parentNode.replaceChild(placeholder, visualLayer);
  doc.body.appendChild(visualLayer);

  visualLayer.style.position = reduceMotion ? 'absolute' : 'fixed';
  visualLayer.style.zIndex = '1';
  visualLayer.style.pointerEvents = 'none';
  visualLayer.style.transformOrigin = '50% 50%';
  visualLayer.style.left   = originalRect.left + 'px';
  visualLayer.style.top    = (reduceMotion ? originalRect.top : originalRect.top - window.scrollY) + 'px';
  visualLayer.style.width  = originalRect.width + 'px';
  visualLayer.style.height = originalRect.height + 'px';
  canvasWrap.style.width = '100%';
  canvasWrap.style.height = '100%';

  /* ----------------------------------------------------------
     Helpers
     ---------------------------------------------------------- */
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function smoothStep(v) {
    var t = clamp(v, 0, 1);
    return t * t * (3 - 2 * t);
  }

  function pad3(n) {
    return n < 10 ? '00' + n : (n < 100 ? '0' + n : '' + n);
  }

  function getDocumentRect(el) {
    var rect = el.getBoundingClientRect();
    return { top: rect.top + window.scrollY, height: rect.height };
  }

  function getFrameUrl(index) {
    return FRAME_PATH + 'frame_' + pad3(index) + '.' + FRAME_EXT;
  }

  /* ----------------------------------------------------------
     Frame processing (tinting berdasarkan luminance)
     ---------------------------------------------------------- */
  function processFrame(image) {
    var source = doc.createElement('canvas');
    source.width = FRAME_SIZE;
    source.height = FRAME_SIZE;
    var sctx = source.getContext('2d', { willReadFrequently: true });
    if (!sctx) return null;
    sctx.drawImage(image, 0, 0, FRAME_SIZE, FRAME_SIZE);

    var processed = doc.createElement('canvas');
    processed.width = FRAME_SIZE;
    processed.height = FRAME_SIZE;
    var pctx = processed.getContext('2d', { willReadFrequently: true });
    if (!pctx) return null;
    pctx.drawImage(source, 0, 0);

    var pixels = pctx.getImageData(0, 0, FRAME_SIZE, FRAME_SIZE);
    var data = pixels.data;
    var ink = themeColors.ink;
    var r = ink.r, g = ink.g, b = ink.b;

    for (var i = 0; i < data.length; i += 4) {
      var lum = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255;
      var alpha = (0.97 - lum) / 0.24;
      if (alpha < 0) alpha = 0;
      else if (alpha > 1) alpha = 1;
      data[i]     = r;
      data[i + 1] = g;
      data[i + 2] = b;
      data[i + 3] = (data[i + 3] * alpha) | 0; // bitwise trunc — lebih cepat dari Math.round
    }
    pctx.putImageData(pixels, 0, 0);
    return processed;
  }

  /* ----------------------------------------------------------
     Muat dan proses frame bertahap agar tidak membanjiri koneksi
     ---------------------------------------------------------- */
  function preloadAllFrames() {
    return new Promise(function (resolve) {
      var nextIndex = 0;
      var active = 0;
      var settled = 0;
      var loaded = 0;
      var processed = 0;

      function updateProgress() {
        setLoaderProgress((loaded / FRAME_COUNT) * 0.7 + (processed / FRAME_COUNT) * 0.3);
      }

      function finishFrame() {
        active--;
        settled++;
        if (settled >= FRAME_COUNT) {
          resolve();
          return;
        }
        loadNextFrames();
      }

      function processLoadedFrame(index, img) {
        loaded++;
        updateProgress();
        setTimeout(function () {
          try {
            var canvas = processFrame(img);
            if (canvas) {
              frameCache[index + 1] = { canvas: canvas, source: img };
              if (currentFrame === index + 1) drawFrame(currentFrame);
            }
          } catch (err) {
            console.warn('Frame processing failed:', getFrameUrl(index + 1), err);
          }
          processed++;
          updateProgress();
          if (index === 0) dismissLoader();
          finishFrame();
        }, 0);
      }

      function loadNextFrames() {
        while (active < FRAME_LOAD_CONCURRENCY && nextIndex < FRAME_COUNT) {
          (function (index) {
            active++;
            var img = new Image();
            img.decoding = 'async';
            if ('fetchPriority' in img) img.fetchPriority = index === 0 ? 'high' : 'low';
            img.onload = function () { processLoadedFrame(index, img); };
            img.onerror = function () {
              console.warn('Frame failed to load:', getFrameUrl(index + 1));
              loaded++;
              processed++;
              updateProgress();
              if (index === 0) dismissLoader();
              finishFrame();
            };
            img.src = getFrameUrl(index + 1);
          })(nextIndex++);
        }
      }

      loadNextFrames();
    });
  }

  /* ----------------------------------------------------------
     Reproses semua frame saat ganti tema (chunked di background)
     ---------------------------------------------------------- */
  function reprocessAllFramesAsync() {
    var indices = Object.keys(frameCache).map(Number);
    if (!indices.length) return;
    var i = 0;

    function step() {
      var end = Math.min(i + 3, indices.length);
      for (; i < end; i++) {
        var entry = frameCache[indices[i]];
        if (entry && entry.source) {
          var processed = processFrame(entry.source);
          if (processed) entry.canvas = processed;
        }
      }
      if (i < indices.length) {
        setTimeout(step, 0);
      } else {
        drawFrame(currentFrame);
      }
    }
    step();
  }

  /* ----------------------------------------------------------
     Canvas sizing & drawing
     ---------------------------------------------------------- */
  function updateCanvasSize(forceResize) {
    var width  = Math.max(visualLayer.clientWidth, 1);
    var height = Math.max(visualLayer.clientHeight, 1);
    if (!forceResize &&
        Math.abs(width  - canvasLogicalWidth)  < 32 &&
        Math.abs(height - canvasLogicalHeight) < 32) {
      return;
    }
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvasWrap.width  = Math.round(width  * dpr);
    canvasWrap.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    canvasLogicalWidth  = width;
    canvasLogicalHeight = height;
    drawFrame(currentFrame);
  }

  function drawFrame(index) {
    var width  = visualLayer.clientWidth;
    var height = visualLayer.clientHeight;
    if (!width || !height) return;

    context.clearRect(0, 0, width, height);
    var entry = frameCache[index];
    var radius = Math.min(width, height) * 0.47;

    // Clip lingkaran + fill paper
    context.save();
    context.beginPath();
    context.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
    context.clip();
    context.fillStyle = themeColors.paper;
    context.fillRect(0, 0, width, height);

    if (entry && entry.canvas) {
      var fc = entry.canvas;
      var scale = Math.max(width / fc.width, height / fc.height);
      var dw = fc.width  * scale;
      var dh = fc.height * scale;
      // Mirror horizontal
      context.translate(width, 0);
      context.scale(-1, 1);
      context.drawImage(fc, (width - dw) / 2, (height - dh) / 2, dw, dh);
    }
    context.restore();

    // Ring border
    context.save();
    context.beginPath();
    context.arc(width / 2, height / 2, radius, 0, Math.PI * 2);
    context.strokeStyle = themeColors.earth;
    context.globalAlpha = 0.38;
    context.lineWidth = Math.max(width / 440, 1);
    context.stroke();
    context.restore();
  }

  /* ----------------------------------------------------------
     Interpolasi & scroll scene
     ---------------------------------------------------------- */
  function interpolate(progress, keyframes, property) {
    for (var i = 1; i < keyframes.length; i += 1) {
      if (progress <= keyframes[i].at) {
        var previous = keyframes[i - 1];
        var next = keyframes[i];
        var portion = smoothStep((progress - previous.at) / (next.at - previous.at));
        return previous[property] + (next[property] - previous[property]) * portion;
      }
    }
    return keyframes[keyframes.length - 1][property];
  }

  function updateRevealMotion() {
    if (reduceMotion) return;
    var revealItems = doc.querySelectorAll('.section-editorial .reveal, .section-editorial .contact-finale');
    var vh = window.innerHeight;
    revealItems.forEach(function (item, index) {
      if (!item.classList.contains('is-visible')) return;
      var rect = item.getBoundingClientRect();
      var offset = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      var direction = index % 2 === 0 ? 1 : -1;
      item.style.setProperty('--scroll-y',      clamp(-offset * 24, -26, 26) + 'px');
      item.style.setProperty('--scroll-z',      (Math.max(0, 1 - Math.abs(offset)) * 12) + 'px');
      item.style.setProperty('--scroll-rotate', clamp(offset * 3.5, -4, 4) + 'deg');
      item.style.setProperty('--scroll-yaw',    (direction * Math.max(0, 1 - Math.abs(offset)) * 2) + 'deg');
    });
  }

  function updateScrollScene() {
    var heroRect = getDocumentRect(hero);
    var workRect = getDocumentRect(work);
    var scrollY = window.scrollY;
    var vw = window.innerWidth;
    var vh = window.innerHeight;

    var scrollProgress = reduceMotion ? 0 :
      clamp((scrollY - heroRect.top) / Math.max(workRect.top - heroRect.top, 1), 0, 1);
    var heroProgress = reduceMotion ? 0 :
      clamp((scrollY - heroRect.top) / Math.max(heroRect.height, 1), 0, 1);

    var startSize = Math.min(originalRect.width, vw - 32);
    var isMobile = vw <= 768;
    var peakSize = isMobile
      ? Math.min(vw * 0.92, vh * 0.58, 520)
      : Math.min(vw * 0.84, vh * 0.88, 860);
    var initialX = originalRect.left + startSize * 0.5;
    var initialY = originalRect.top + startSize * 0.5 - scrollY;

    var keyframes = isMobile ? [
      { at: 0,    x: initialX, y: initialY, size: startSize,      opacity: 0.88, rotateX: 0,  rotateY: -3 },
      { at: 0.26, x: vw * 0.5, y: vh * 0.46, size: peakSize * 0.78, opacity: 0.54, rotateX: 2,  rotateY: -1 },
      { at: 0.47, x: vw * 0.5, y: vh * 0.48, size: peakSize,        opacity: 0.34, rotateX: -1, rotateY: 0  },
      { at: 0.7,  x: vw * 0.5, y: vh * 0.48, size: peakSize * 0.9,  opacity: 0.26, rotateX: 1,  rotateY: 1  },
      { at: 1,    x: vw * 0.5, y: vh * 0.45, size: peakSize * 0.76, opacity: 0.18, rotateX: -1, rotateY: 2  }
    ] : [
      { at: 0,    x: initialX, y: initialY, size: startSize,      opacity: 0.9,  rotateX: 2,  rotateY: -7 },
      { at: 0.26, x: vw * 0.57, y: vh * 0.34, size: peakSize * 0.72, opacity: 0.8,  rotateX: 5,  rotateY: -3 },
      { at: 0.47, x: vw * 0.58, y: vh * 0.52, size: peakSize,        opacity: 0.5,  rotateX: -3, rotateY: 1  },
      { at: 0.7,  x: vw * 0.56, y: vh * 0.48, size: peakSize * 0.9,  opacity: 0.36, rotateX: 3,  rotateY: 5  },
      { at: 1,    x: vw * 0.7,  y: vh * 0.43, size: peakSize * 0.68, opacity: 0.24, rotateX: -2, rotateY: 7  }
    ];

    var size    = interpolate(scrollProgress, keyframes, 'size');
    var left    = interpolate(scrollProgress, keyframes, 'x');
    var top     = interpolate(scrollProgress, keyframes, 'y');
    var opacity = interpolate(scrollProgress, keyframes, 'opacity');
    var rotateX = interpolate(scrollProgress, keyframes, 'rotateX');
    var rotateY = interpolate(scrollProgress, keyframes, 'rotateY');

    visualLayer.style.left    = (left - size * 0.5) + 'px';
    visualLayer.style.top     = (top  - size * 0.5) + 'px';
    visualLayer.style.width   = size + 'px';
    visualLayer.style.height  = size + 'px';
    visualLayer.style.opacity = String(opacity);
    visualLayer.style.visibility = 'visible';
    visualLayer.style.transform = reduceMotion ? 'none' :
      'perspective(1200px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg)';
    visualLayer.style.setProperty('--visual-scroll-progress', scrollProgress);

    var orbitLabel = visualLayer.querySelector('.hero__orbit-label');
    if (orbitLabel) orbitLabel.style.opacity = String(1 - scrollProgress * 0.75);

    updateCanvasSize();

    // Frame interpolation berdasarkan scroll
    var frameStops = [
      { at: 0,    frame: 1  },
      { at: 0.26, frame: 10 },
      { at: 0.47, frame: 20 },
      { at: 0.7,  frame: 30 },
      { at: 1,    frame: 40 }
    ];
    currentFrame = clamp(Math.round(interpolate(scrollProgress, frameStops, 'frame')), 1, FRAME_COUNT);
    drawFrame(currentFrame);

    // Parallax hero content
    var heroContent = hero.querySelector('.hero__content');
    var heroFooter  = hero.querySelector('.hero__footer-meta');
    if (!reduceMotion && heroContent && heroContent.classList.contains('is-visible')) {
      heroContent.style.transform =
        'perspective(1100px) translate3d(0,' + (-heroProgress * 64) + 'px,' +
        (-heroProgress * 56) + 'px) rotateX(' + (-heroProgress * 7) + 'deg)';
      heroContent.style.opacity = String(1 - heroProgress * 0.8);
    }
    if (!reduceMotion && heroFooter && heroFooter.classList.contains('is-visible')) {
      heroFooter.style.transform = 'translate3d(0,' + (-heroProgress * 28) + 'px,0)';
      heroFooter.style.opacity = String(1 - heroProgress * 0.7);
    }

    updateRevealMotion();
  }

  function queueScrollUpdate() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(function () {
      scrollQueued = false;
      updateScrollScene();
    });
  }

  function resizeVisual() {
    var rect = placeholder.getBoundingClientRect();
    originalRect = {
      left: rect.left,
      top: rect.top + window.scrollY,
      width: rect.width,
      height: rect.height
    };
    if (reduceMotion) {
      visualLayer.style.left   = originalRect.left + 'px';
      visualLayer.style.top    = originalRect.top + 'px';
      visualLayer.style.width  = originalRect.width + 'px';
      visualLayer.style.height = originalRect.height + 'px';
    }
    updateCanvasSize(true);
    updateScrollScene();
  }

  window.addEventListener('scroll', queueScrollUpdate, { passive: true });
  window.addEventListener('resize', resizeVisual);

  if ('ResizeObserver' in window) {
    new ResizeObserver(resizeVisual).observe(placeholder);
  }

  /* ----------------------------------------------------------
     Ganti tema → reprocess frame
     ---------------------------------------------------------- */
  var themeObserver = new MutationObserver(function () {
    refreshThemeColors();

    // 1) Redraw frame saat ini SEGERA dengan warna baru
    if (frameCache[currentFrame] && frameCache[currentFrame].source) {
      var quick = processFrame(frameCache[currentFrame].source);
      if (quick) frameCache[currentFrame].canvas = quick;
    }
    drawFrame(currentFrame);

    // 2) Reproses frame lain di background (chunked, tidak freeze)
    reprocessAllFramesAsync();
  });
  themeObserver.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* ----------------------------------------------------------
     Bootstrap
     ---------------------------------------------------------- */
  refreshThemeColors();
  updateCanvasSize(true);

  (async function init() {
    try {
      await preloadAllFrames();
    } catch (err) {
      console.warn('Frame preload/process error:', err);
    }
    setLoaderProgress(1);
    updateScrollScene();
    // Beri jeda singkat agar bar 100% terlihat sebelum loader hilang
    setTimeout(dismissLoader, 250);
  })();

=======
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
>>>>>>> 82c3e5d7117dc47c5093edd194a089b867894c49
})();
