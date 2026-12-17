/* ==========================================================================
   IMPERIUM OS — Landing site interactions
   Set CHECKOUT_URL to your Gumroad / provider checkout link when ready.
   ========================================================================== */
(function () {
  'use strict';

  var CHECKOUT_URL = '';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Checkout buttons + modal ---------- */
  var modal = document.getElementById('checkout-modal');
  var lastFocus = null;

  function openModal() {
    if (!modal) return;
    lastFocus = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var closeBtn = document.getElementById('modal-close');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  document.querySelectorAll('[data-checkout]').forEach(function (btn) {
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
    modal.addEventListener('click', function (ev) {
      if (ev.target === modal) closeModal();
    });
    var closeBtn = document.getElementById('modal-close');
    var dismissBtn = document.getElementById('modal-dismiss');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (dismissBtn) dismissBtn.addEventListener('click', closeModal);
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeModal();
    });
  }

  /* ---------- Nav scroll state ---------- */
  var nav = document.getElementById('nav');
  function onScroll() {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 24);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  var menuToggle = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  if (menuToggle && mobileMenu) {
    function setMenu(open) {
      mobileMenu.classList.toggle('open', open);
      mobileMenu.hidden = !open;
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    menuToggle.addEventListener('click', function () {
      setMenu(mobileMenu.hidden);
    });
    mobileMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { setMenu(false); });
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 920) setMenu(false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Animated counters ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    if (reduceMotion || target <= 0) { el.textContent = String(target); return; }
    var duration = 1400;
    var start = null;
    function tick(ts) {
      if (!start) start = ts;
      var p = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = String(target);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window && counters.length) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- Popup mockup tabs ---------- */
  var mockTabs = Array.prototype.slice.call(document.querySelectorAll('.mock-tab'));
  var mockPanels = Array.prototype.slice.call(document.querySelectorAll('.mock-panel'));
  mockTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.getAttribute('data-mock');
      mockTabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      mockPanels.forEach(function (p) {
        p.classList.toggle('active', p.getAttribute('data-panel') === target);
      });
    });
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.closest('.faq-item');
      if (!item) return;
      var isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      // Close siblings for a cleaner accordion feel.
      if (isOpen) {
        document.querySelectorAll('.faq-item.open').forEach(function (other) {
          if (other !== item) {
            other.classList.remove('open');
            var q = other.querySelector('.faq-q');
            if (q) q.setAttribute('aria-expanded', 'false');
          }
        });
      }
    });
  });

  /* ---------- Hero mockup tilt + feature card glow ---------- */
  var heroVisual = document.getElementById('hero-visual');
  if (heroVisual && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    heroVisual.addEventListener('pointermove', function (ev) {
      var rect = heroVisual.getBoundingClientRect();
      var x = (ev.clientX - rect.left) / rect.width - 0.5;
      var y = (ev.clientY - rect.top) / rect.height - 0.5;
      heroVisual.style.setProperty('--px', x.toFixed(3));
      heroVisual.style.setProperty('--py', y.toFixed(3));
    });
    heroVisual.addEventListener('pointerleave', function () {
      heroVisual.style.setProperty('--px', '0');
      heroVisual.style.setProperty('--py', '0');
    });
  }

  if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.feature-card').forEach(function (card) {
      card.addEventListener('pointermove', function (ev) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((ev.clientX - rect.left) / rect.width * 100).toFixed(1) + '%');
        card.style.setProperty('--my', ((ev.clientY - rect.top) / rect.height * 100).toFixed(1) + '%');
      });
    });
  }
})();
