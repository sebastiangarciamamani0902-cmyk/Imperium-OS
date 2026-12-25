/* Imperium OS landing interactions: language, menu, FAQ, checkout modal, reveal */
(function () {
  'use strict';

  // Paste the real checkout URL here when the payment provider is ready.
  var CHECKOUT_URL = '';

  var I18N = window.IMPERIUM_I18N || {};
  var LANG_KEY = 'imp_site_lang';
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  function applyLang(lang) {
    if (!I18N[lang]) lang = 'es';
    var dict = I18N[lang] || {};
    each(document.querySelectorAll('[data-i18n]'), function (el) {
      var key = el.getAttribute('data-i18n');
      if (typeof dict[key] === 'string') el.textContent = dict[key];
    });
    each(document.querySelectorAll('[data-i18n-alt]'), function (el) {
      var altKey = el.getAttribute('data-i18n-alt');
      if (typeof dict[altKey] === 'string') el.setAttribute('alt', dict[altKey]);
    });
    document.documentElement.lang = lang;
    each(document.querySelectorAll('[data-lang]'), function (btn) {
      btn.classList.toggle('on', btn.getAttribute('data-lang') === lang);
    });
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
    return lang;
  }

  var savedLang = 'es';
  try { savedLang = localStorage.getItem(LANG_KEY) || 'es'; } catch (e) {}
  applyLang(savedLang);

  each(document.querySelectorAll('[data-lang]'), function (btn) {
    btn.addEventListener('click', function () { applyLang(btn.getAttribute('data-lang')); });
  });

  /* nav background on scroll */
  var nav = document.getElementById('nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 20); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* mobile menu */
  var menuBtn = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    var setMenu = function (open) {
      mobileMenu.hidden = !open;
      mobileMenu.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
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

  /* screenshot lightbox (same tab, close with X / backdrop / Esc) */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var lightboxClose = document.getElementById('lightbox-close');
  var lightboxLast = null;
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxLast && typeof lightboxLast.focus === 'function') lightboxLast.focus();
  }
  if (lightbox) {
    each(document.querySelectorAll('.shot a'), function (link) {
      link.addEventListener('click', function (ev) {
        var thumb = link.querySelector('img');
        ev.preventDefault();
        lightboxLast = document.activeElement;
        lightboxImg.src = link.getAttribute('href');
        lightboxImg.alt = thumb ? (thumb.getAttribute('alt') || '') : '';
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
        if (lightboxClose) lightboxClose.focus();
      });
    });
    lightbox.addEventListener('click', function (ev) { if (ev.target === lightbox) closeLightbox(); });
    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeLightbox(); });
  }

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
