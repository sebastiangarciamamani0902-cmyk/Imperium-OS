/* Imperium OS site interactions: auto language, menu, FAQ, checkout modal, lightbox, particles */
(function () {
  'use strict';

  // Paste the real checkout URL here when the payment provider is ready.
  var CHECKOUT_URL = '';

  var I18N = window.IMPERIUM_I18N || {};
  var LANG_KEY = 'imp_site_lang';
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  function applyLang(lang, save) {
    if (!I18N[lang]) lang = 'es';
    var dict = I18N[lang] || {};
    [['data-i18n', 'textContent'], ['data-i18n-alt', 'alt'], ['data-i18n-content', 'content']].forEach(function (p) {
      each(document.querySelectorAll('[' + p[0] + ']'), function (el) {
        var v = dict[el.getAttribute(p[0])];
        if (typeof v === 'string') el[p[1]] = v;
      });
    });
    document.documentElement.lang = lang;
    each(document.querySelectorAll('[data-lang]'), function (btn) {
      var on = btn.getAttribute('data-lang') === lang;
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var menuBtn = document.getElementById('menu-toggle');
    if (menuBtn) {
      var open = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-label', open ? (dict.menu_close || 'Cerrar menú') : (dict.menu_open || 'Abrir menú'));
    }
    if (save !== false) { try { localStorage.setItem(LANG_KEY, lang); } catch (e) {} }
    return lang;
  }

  /* Use the saved choice; otherwise pick ES for Spanish browsers and EN for everyone else.
     Visitors in any other language can translate the page with their browser. */
  var startLang = null;
  try { startLang = localStorage.getItem(LANG_KEY); } catch (e) {}
  if (!I18N[startLang]) {
    var browserLang = (navigator.languages && navigator.languages[0]) || navigator.language || 'es';
    startLang = /^es\b/i.test(String(browserLang)) ? 'es' : 'en';
  }
  var currentLang = applyLang(startLang, false);

  each(document.querySelectorAll('[data-lang]'), function (btn) {
    btn.addEventListener('click', function () {
      var nextLang = btn.getAttribute('data-lang');
      if (nextLang === currentLang) return;
      currentLang = applyLang(nextLang, true);
      document.body.classList.remove('lang-swap');
      void document.body.offsetWidth;
      document.body.classList.add('lang-swap');
    });
  });

  /* mark the current page in the navigation */
  var page = ((window.location && window.location.pathname) || '').split('/').pop().toLowerCase() || 'index.html';
  each(document.querySelectorAll('.nav-links a, .mobile-menu a'), function (link) {
    var href = link.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#' || /^https?:/.test(href)) return;
    if (href.split('#')[0].toLowerCase() === page) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });

  /* nav background, progress bar and back-to-top */
  var nav = document.getElementById('nav');
  var progress = document.getElementById('progress');
  var backTop = document.getElementById('back-top');
  function onScroll() {
    var y = window.scrollY || 0;
    if (nav) nav.classList.toggle('scrolled', y > 20);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, y / max) : 0) + ')';
    }
    if (backTop) backTop.classList.toggle('show', y > 600);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  /* mobile menu */
  var menuBtn = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    var setMenu = function (open) {
      mobileMenu.hidden = !open;
      mobileMenu.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      var md = I18N[currentLang] || {};
      menuBtn.setAttribute('aria-label', open ? (md.menu_close || 'Cerrar menú') : (md.menu_open || 'Abrir menú'));
    };
    menuBtn.addEventListener('click', function () { setMenu(mobileMenu.hidden); });
    each(mobileMenu.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 920 && !mobileMenu.hidden) setMenu(false);
    });
  }

  /* FAQ accordion */
  each(document.querySelectorAll('.faq-q'), function (q) {
    q.addEventListener('click', function () {
      var item = q.parentNode;
      var open = !item.classList.contains('open');
      each(document.querySelectorAll('.faq-item.open'), function (other) {
        if (other !== item) {
          other.classList.remove('open');
          var oq = other.querySelector('.faq-q');
          if (oq) oq.setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('open', open);
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  });

  /* checkout buttons + modal */
  var modal = document.getElementById('checkout-modal');
  var lastFocus = null;
  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var close = document.getElementById('modal-close');
    if (close) close.focus();
  }
  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }
  each(document.querySelectorAll('[data-checkout]'), function (btn) {
    btn.addEventListener('click', function (ev) {
      if (CHECKOUT_URL) {
        if (ev) ev.preventDefault();
        window.open(CHECKOUT_URL, '_blank', 'noopener');
      } else {
        openModal();
      }
    });
  });
  if (modal) {
    modal.addEventListener('click', function (ev) { if (ev.target === modal) closeModal(); });
    var closeBtn = document.getElementById('modal-close');
    var dismissBtn = document.getElementById('modal-dismiss');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (dismissBtn) dismissBtn.addEventListener('click', closeModal);
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeModal(); });
  }

  /* screenshot lightbox: same tab, X / backdrop / Esc, arrows + counter */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxClose = document.getElementById('lightbox-close');
  var lightboxPrev = document.getElementById('lightbox-prev');
  var lightboxNext = document.getElementById('lightbox-next');
  var lightboxCount = document.getElementById('lightbox-count');
  var lightboxLast = null;
  var shots = Array.prototype.slice.call(document.querySelectorAll('.shot a'));
  var shotIndex = 0;
  function showShot(i) {
    if (!shots.length) return;
    shotIndex = (i + shots.length) % shots.length;
    var link = shots[shotIndex];
    var thumb = link.querySelector('img');
    lightboxImg.src = link.getAttribute('href');
    lightboxImg.alt = thumb ? (thumb.getAttribute('alt') || '') : '';
    if (lightboxCount) lightboxCount.textContent = (shotIndex + 1) + ' / ' + shots.length;
    lightboxImg.style.animation = 'none';
    void lightboxImg.offsetWidth;
    lightboxImg.style.animation = '';
  }
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxLast && typeof lightboxLast.focus === 'function') lightboxLast.focus();
  }
  if (lightbox) {
    each(shots, function (link, i) {
      link.addEventListener('click', function (ev) {
        ev.preventDefault();
        lightboxLast = document.activeElement;
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
        showShot(i);
        if (lightboxClose) lightboxClose.focus();
      });
    });
    lightbox.addEventListener('click', function (ev) { if (ev.target === lightbox) closeLightbox(); });
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener('click', function () { showShot(shotIndex - 1); });
    if (lightboxNext) lightboxNext.addEventListener('click', function () { showShot(shotIndex + 1); });
    document.addEventListener('keydown', function (ev) {
      if (lightbox.hidden) return;
      if (ev.key === 'Escape') closeLightbox();
      else if (ev.key === 'ArrowLeft') showShot(shotIndex - 1);
      else if (ev.key === 'ArrowRight') showShot(shotIndex + 1);
    });
  }

  /* copy buttons (docs uninstall command) */
  each(document.querySelectorAll('[data-copy]'), function (btn) {
    var target = document.getElementById(btn.getAttribute('data-copy'));
    if (!target) return;
    btn.addEventListener('click', function () {
      var d = I18N[currentLang] || {};
      var text = (target.textContent || '').replace(/^\uFEFF/, '').replace(/^\s+|\s+$/g, '');
      var label = btn.querySelector('span');
      function setLabel(t) { if (label) label.textContent = t; }
      function done() {
        setLabel(d.copy_done || 'Copiado');
        setTimeout(function () { applyLang(currentLang, false); }, 2200);
      }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px';
        document.body.appendChild(ta); ta.select();
        var good = false;
        try { good = document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        if (good) done(); else setLabel(d.copy_fail || 'Copia manual');
      }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
    });
  });

  /* animated glyph-rain background (single canvas, 30 fps, pauses when hidden) */
  (function particles() {
    var canvas = document.getElementById('bg-canvas');
    if (!canvas) return;
    var ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;
    var GL = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモ⊕⊗∞∇∑π√◆◇●◈';
    var w = 0, h = 0, pts = [], raf = 0, last = 0, lastDraw = 0;
    var STEP = 1000 / 30;
    function rnd(a, b) { return a + Math.random() * (b - a); }
    function make(x, y) {
      var t = Math.random();
      var tier = t > 0.9 ? 2 : (t > 0.68 ? 1 : 0);
      var amber = Math.random() < (tier === 2 ? 0.5 : 0.32);
      return {
        x: x, y: y,
        v: rnd(0.1, 0.86),
        dx: rnd(-0.09, 0.09),
        ch: GL[Math.floor(Math.random() * GL.length)],
        size: tier === 2 ? 18 : (tier === 1 ? 13 : 9),
        op: tier === 2 ? rnd(0.62, 0.96) : (tier === 1 ? rnd(0.32, 0.56) : rnd(0.16, 0.32)),
        hue: amber ? rnd(22, 40) : (tier === 2 ? rnd(196, 222) : rnd(198, 224)),
        bright: tier === 2
      };
    }
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = w < 700 ? 70 : Math.min(160, Math.round(w * h / 10000));
      pts = [];
      for (var i = 0; i < n; i++) pts.push(make(Math.random() * w, Math.random() * h));
      if (reduceMotion && w && h) frame(performance.now(), true);
    }
    function frame(now, still) {
      if (!still) raf = requestAnimationFrame(frame);
      if (!still && now - lastDraw < STEP) return;
      lastDraw = now;
      var dt = still ? 0 : Math.min(0.05, (now - last) / 1000);
      last = now;
      if (still) {
        ctx.clearRect(0, 0, w, h);
      } else {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.textBaseline = 'top';
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!still) {
          p.y -= p.v * dt * 60;
          p.x += p.dx * dt * 60;
          if (p.y < -18) { p.y = h + 6; p.x = Math.random() * w; p.ch = GL[Math.floor(Math.random() * GL.length)]; }
          if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        }
        ctx.font = p.size + 'px "Share Tech Mono",monospace';
        if (p.bright) {
          ctx.shadowColor = 'hsla(' + p.hue + ',100%,62%,.6)';
          ctx.shadowBlur = 14;
          ctx.fillStyle = 'hsla(' + p.hue + ',100%,' + (p.hue < 60 ? 66 : 72) + '%,' + p.op + ')';
          ctx.fillText(p.ch, p.x, p.y);
          ctx.shadowBlur = 0;
        } else {
          ctx.fillStyle = 'hsla(' + p.hue + ',100%,' + (p.size === 13 ? 60 : 54) + '%,' + p.op + ')';
          ctx.fillText(p.ch, p.x, p.y);
        }
      }
    }
    function start() {
      if (reduceMotion) { frame(performance.now(), true); return; }
      if (raf || document.hidden) return;
      last = lastDraw = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    start();
  })();

  /* reveal on scroll (one observer, no loops) */
  var revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    each(revealEls, function (el) { el.classList.add('in-view'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    each(revealEls, function (el) { io.observe(el); });
  }

  window.__IMPERIUM_SITE__ = { applyLang: applyLang, CHECKOUT_URL: CHECKOUT_URL };
})();
