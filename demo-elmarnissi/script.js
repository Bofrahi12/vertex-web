/* MM MOTORSPORT — shared UI (v2)
 * Local libs: gl/lib/gsap.min.js, ScrollTrigger.min.js, lenis.min.js.
 * Everything degrades gracefully if a lib fails: native scroll + IO reveals.
 */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- header + progress ---------- */
  var hdr = $('header');
  var bar = $('#progress');
  function onScroll() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    if (hdr) hdr.classList.toggle('scrolled', h.scrollTop > 30);
    if (bar) bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var burger = $('#burger'), mnav = $('#mnav');
  if (burger && mnav) {
    burger.addEventListener('click', function () { mnav.classList.add('open'); document.body.style.overflow = 'hidden'; });
    $$('a,button', mnav).forEach(function (el) {
      el.addEventListener('click', function () { mnav.classList.remove('open'); document.body.style.overflow = ''; });
    });
  }

  /* ---------- Lenis smooth scroll (local lib, fallback = native) ---------- */
  var lenis = null;
  try {
    if (window.Lenis && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      window.__lenis = lenis; /* exposed for QA / deep-links */
      var rafL = function (t) { lenis.raf(t); requestAnimationFrame(rafL); };
      requestAnimationFrame(rafL);
    }
  } catch (e) { lenis = null; }

  /* ---------- reveals (GSAP if present, else IntersectionObserver) ---------- */
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    if (lenis) lenis.on('scroll', ScrollTrigger.update);
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.rv').forEach(function (el) { io.observe(el); });

  /* ---------- animated counters ---------- */
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      var el = en.target, end = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || '0', 10);
      var t0 = null, dur = 1400;
      var step = function (ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = (end * e).toFixed(dec).replace('.', ',');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.5 });
  $$('[data-count]').forEach(function (el) { cio.observe(el); });

  /* ---------- 3D tilt cards (pointer devices only) ---------- */
  if (window.matchMedia('(pointer:fine)').matches) {
    $$('.tilt').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = 'perspective(900px) rotateY(' + ((x - 0.5) * 10).toFixed(2) + 'deg) rotateX(' + ((0.5 - y) * 8).toFixed(2) + 'deg) translateY(-4px)';
        card.style.setProperty('--mx', (x * 100) + '%');
        card.style.setProperty('--my', (y * 100) + '%');
      });
      card.addEventListener('pointerleave', function () { card.style.transform = ''; });
    });
    /* spotlight follows the pointer on the stage */
    var stage = $('.glwrap');
    if (stage) {
      stage.addEventListener('pointermove', function (e) {
        var r = stage.getBoundingClientRect();
        stage.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        stage.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    }
  }

  /* ---------- catalogue filters ---------- */
  $$('.chip[data-filter]').forEach(function (chip) {
    chip.addEventListener('click', function () {
      $$('.chip[data-filter]').forEach(function (c) { c.classList.remove('on'); });
      chip.classList.add('on');
      var f = chip.dataset.filter;
      $$('.cat[data-cat]').forEach(function (cat) {
        var show = f === 'all' || cat.dataset.cat === f;
        cat.style.display = show ? '' : 'none';
      });
      var n = $$('.cat[data-cat]').filter(function (c) { return c.style.display !== 'none'; }).length;
      var empty = $('#noResult');
      if (empty) empty.style.display = n ? 'none' : '';
    });
  });

  /* ---------- footer year ---------- */
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* ---------- QA helper: ?snap=0..1 jumps scroll (headless screenshots) ---------- */
  try {
    var q = new URLSearchParams(location.search);
    var snap = parseFloat(q.get('snap'));
    if (!isNaN(snap)) {
      setTimeout(function () {
        var h = document.documentElement;
        var target = (h.scrollHeight - h.clientHeight) * Math.max(0, Math.min(1, snap));
        if (lenis) lenis.scrollTo(target, { immediate: true }); else window.scrollTo(0, target);
      }, 900);
    }
  } catch (e) {}

  window.__uiReady = true;
})();

/* ---------- v3: Jour/Nuit theme + REV button ---------- */
(function () {
  'use strict';
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* --- theme: night (default) / day — persists, relights 3D scenes --- */
  var stored = null;
  try { stored = localStorage.getItem('mm-theme'); } catch (e) {}
  var theme = (stored === 'day' || stored === 'night') ? stored : 'night';
  function applyTheme(t, save) {
    theme = t;
    document.body.dataset.theme = t;
    if (save) { try { localStorage.setItem('mm-theme', t); } catch (e) {} }
    $$('[data-theme-toggle]').forEach(function (b) {
      b.setAttribute('aria-pressed', t === 'day' ? 'true' : 'false');
      var ic = b.querySelector('.ti');
      if (ic) ic.textContent = t === 'day' ? '☾' : '☀';
      var lb = b.querySelector('.tl');
      if (lb) lb.textContent = t === 'day' ? 'Nuit' : 'Jour';
    });
    if (window.__showroomSetMode) { try { window.__showroomSetMode(t); } catch (e) {} }
    if (window.__garageSetMode) { try { window.__garageSetMode(t); } catch (e) {} }
    document.dispatchEvent(new CustomEvent('mm:theme', { detail: { theme: t } }));
    window.__theme = t;
  }
  $$('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () { applyTheme(theme === 'day' ? 'night' : 'day', true); });
  });
  applyTheme(theme, false);
  window.__applyTheme = applyTheme;

  /* --- REV: hold to rev — RPM climbs, car vibrates, exhaust glows --- */
  var revBtn = document.getElementById('revBtn');
  var rpmFill = document.getElementById('rpmFill');
  var rpmNum = document.getElementById('rpmNum');
  if (revBtn) {
    var rev = 0, revTarget = 0, revRaf = null, holding = false, lastTs = null;
    function tick(ts) {
      if (lastTs === null) lastTs = ts;
      var dt = Math.min(((ts || 0) - lastTs) / 1000, 0.1); lastTs = ts;
      var k = 1 - Math.exp(-dt / 0.22); /* time-based ramp: ~95% in 0.7s at any frame rate */
      rev += (revTarget - rev) * k;
      if (Math.abs(revTarget - rev) < 0.004 && revTarget === 0) rev = 0;
      var rpm = Math.round(rev * 9000);
      if (rpmFill) rpmFill.style.width = (rev * 100).toFixed(1) + '%';
      if (rpmNum) rpmNum.textContent = rpm.toLocaleString('fr-FR').replace(/\u202f/g, ' ') + ' tr/min';
      if (window.__showroomSetRev) { try { window.__showroomSetRev(rev); } catch (e) {} }
      window.__revLevel = rev;
      if (holding || rev > 0.004) { revRaf = requestAnimationFrame(tick); }
      else { revRaf = null; lastTs = null; }
    }
    function startRev(e) {
      if (e) e.preventDefault();
      holding = true; revTarget = 1;
      revBtn.classList.add('holding');
      if (!revRaf) revRaf = requestAnimationFrame(tick);
    }
    function stopRev() {
      holding = false; revTarget = 0;
      revBtn.classList.remove('holding');
      if (!revRaf) revRaf = requestAnimationFrame(tick);
    }
    revBtn.addEventListener('pointerdown', startRev);
    revBtn.addEventListener('pointerup', stopRev);
    revBtn.addEventListener('pointercancel', stopRev);
    revBtn.addEventListener('pointerleave', stopRev);
    revBtn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  }
})();
