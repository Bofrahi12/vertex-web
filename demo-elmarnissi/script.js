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
    burger.addEventListener('click', function () { mnav.classList.add('open'); document.body.style.overflow = 'hidden'; burger.setAttribute('aria-expanded', 'true'); });
    $$('a,button', mnav).forEach(function (el) {
      el.addEventListener('click', function () { mnav.classList.remove('open'); document.body.style.overflow = ''; burger.setAttribute('aria-expanded', 'false'); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mnav.classList.contains('open')) { mnav.classList.remove('open'); document.body.style.overflow = ''; burger.setAttribute('aria-expanded', 'false'); burger.focus(); }
    });
  }

  /* v7: broken images — hide the broken icon, keep the dark tile */
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG') t.classList.add('img-err');
  }, true);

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
  $$('.rv, .srv').forEach(function (el) { io.observe(el); });

  /* v6-blackfix: reveal safety net — if GSAP/IO never fires, nothing may
     stay invisible. The inline <script> in the HTML does the same even if
     this file fails to load. */
  setTimeout(function () { document.body.classList.add('rv-safe'); }, 2000);

  /* ---------- animated counters ---------- */
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (en) {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      var el = en.target, end = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || '0', 10);
      /* v7: reduced motion — final value at once, no count-up */
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = end.toFixed(dec).replace('.', ','); return; }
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
      $$('.chip[data-filter]').forEach(function (c) { c.classList.remove('on'); c.setAttribute('aria-pressed', 'false'); });
      chip.classList.add('on');
      chip.setAttribute('aria-pressed', 'true');
      var f = chip.dataset.filter;
      $$('.cat[data-cat]').forEach(function (cat) {
        var show = f === 'all' || cat.dataset.cat === f;
        cat.style.display = show ? '' : 'none';
      });
      var n = $$('.cat[data-cat]').filter(function (c) { return c.style.display !== 'none'; }).length;
      var empty = $('#noResult');
      if (empty) empty.hidden = n > 0;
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

/* ---------- v4 pro layer: gold cursor glow, touch-drag tilt, gyro/idle sway ---------- */
(function () {
  'use strict';
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* gold cursor glow (fine pointers only) */
  if (window.matchMedia('(pointer: fine)').matches && !reduced) {
    var glow = document.querySelector('.cursor-glow');
    if (glow) {
      var gx = 0, gy = 0, tx = 0, ty = 0, init = false;
      window.addEventListener('mousemove', function (e) {
        tx = e.clientX; ty = e.clientY; glow.style.opacity = 1;
        if (!init) { init = true; gx = tx; gy = ty; }
      }, { passive: true });
      (function loop() {
        gx += (tx - gx) * 0.08; gy += (ty - gy) * 0.08;
        glow.style.transform = 'translate(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px)';
        requestAnimationFrame(loop);
      })();
    }
  }

  /* touch-drag tilt on .tilt cards (coarse pointers): drag tilts, lift resets.
     Fine-pointer hover tilt already exists above; this only adds touch. */
  if (window.matchMedia('(pointer: coarse)').matches && !reduced) {
    var tCard = null, tPid = null;
    function tiltAt(card, x, y) {
      var r = card.getBoundingClientRect();
      var px = Math.max(0, Math.min(1, (x - r.left) / r.width));
      var py = Math.max(0, Math.min(1, (y - r.top) / r.height));
      card.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 7).toFixed(1) + 'deg) rotateY(' + ((px - 0.5) * 9).toFixed(1) + 'deg) translateY(-3px)';
      card.style.setProperty('--mx', (px * 100).toFixed(0) + '%');
      card.style.setProperty('--my', (py * 100).toFixed(0) + '%');
    }
    function resetCard(card) { if (card) card.style.transform = ''; }
    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse') return;
      var card = e.target.closest ? e.target.closest('.tilt') : null;
      if (!card) return;
      tCard = card; tPid = e.pointerId;
      tiltAt(card, e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener('pointermove', function (e) {
      if (!tCard || e.pointerId !== tPid) return;
      tiltAt(tCard, e.clientX, e.clientY);
    }, { passive: true });
    function endTouch(e) {
      if (e && e.pointerId !== tPid) return;
      var c = tCard; tCard = null; tPid = null;
      setTimeout(function () { resetCard(c); }, 250);
    }
    document.addEventListener('pointerup', endTouch, { passive: true });
    document.addEventListener('pointercancel', endTouch, { passive: true });
  }

  /* gyro + idle auto-sway on [data-sway] heroes (showcase photos).
     Mouse/touch drag tilts; phone gyro tilts; idle sway breathes gently. */
  if (!reduced) {
    $$('[data-sway]').forEach(function (el) {
      var img = el.querySelector('.sc-hero-wrap') || el; /* sway rotates the wrap; the img keeps its Ken Burns animation */
      var touching = false, lastInteract = 0, curY = 0, curX = 0, tY = 0, tX = 0;
      var gyroOn = false, gY = 0, gX = 0, visible = true;
      function applyRot(y, x) {
        img.style.transform = 'perspective(1100px) rotateY(' + y.toFixed(2) + 'deg) rotateX(' + x.toFixed(2) + 'deg)';
        el.style.setProperty('--mx', (50 + y * 4) + '%');
        el.style.setProperty('--my', (42 + x * 4) + '%');
      }
      /* v6: stronger photo-3D — sway ±6°/±4°, drag ±14°/±10°, gyro ±10°/±7° */
      function tiltFromEvent(e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        tY = px * 14; tX = -py * 10;
        applyRot(tY, tX);
      }
      el.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'mouse') { lastInteract = Date.now(); tiltFromEvent(e); return; }
        if (!touching) return;
        lastInteract = Date.now(); tiltFromEvent(e);
      }, { passive: true });
      el.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse') return;
        touching = true; lastInteract = Date.now();
        try { el.setPointerCapture(e.pointerId); } catch (err) {}
        tiltFromEvent(e);
      }, { passive: true });
      var endTouch = function () { if (!touching) return; touching = false; lastInteract = Date.now(); };
      el.addEventListener('pointerup', endTouch, { passive: true });
      el.addEventListener('pointercancel', endTouch, { passive: true });
      el.addEventListener('pointerleave', function (e) {
        if (e && e.pointerType === 'touch') return;
        if (!touching) { tY = 0; tX = 0; applyRot(0, 0); }
      });
      function onOrient(e) {
        if (e.gamma == null || e.beta == null) return;
        gyroOn = true;
        gY = Math.max(-10, Math.min(10, e.gamma * 0.5));
        gX = Math.max(-7, Math.min(7, (e.beta - 45) * 0.35));
      }
      if ('DeviceOrientationEvent' in window) {
        if (typeof DeviceOrientationEvent.requestPermission === 'function') {
          window.addEventListener('pointerdown', function askGyro() {
            try { DeviceOrientationEvent.requestPermission().then(function (s) { if (s === 'granted') addEventListener('deviceorientation', onOrient); }).catch(function () {}); } catch (err) {}
          }, { once: true });
        } else {
          addEventListener('deviceorientation', onOrient);
        }
      }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(el);
      }
      var t0 = Date.now();
      (function swayLoop() {
        var now = Date.now();
        if (!touching && now - lastInteract > 2500 && visible) {
          var t = (now - t0) / 1000;
          var ty = gyroOn ? gY : Math.sin(t / 3.5) * 6;
          var tx = gyroOn ? gX : Math.cos(t / 4.7) * 4;
          curY += (ty - curY) * 0.06; curX += (tx - curX) * 0.06;
          applyRot(curY, curX);
        } else if (touching) { curY = tY; curX = tX; }
        requestAnimationFrame(swayLoop);
      })();
    });
  }
})();

/* ---------- v7.3 — never-black placeholders + safe anchor jump ---------- */
(function () {
  'use strict';
  /* image-loaded states: the CSS placeholder (gradient + shimmer + MM)
     hides as soon as the wrapper's image arrives. */
  var SEL = '.neon-photo,.ph,.sc-hero-wrap,.pg-imgwrap,.gl-fallback,.bg,.sc-thumb,.pg-thumb';
  function mark(img) {
    var w = img.closest ? img.closest(SEL) : null;
    if (w) w.classList.add('img-loaded');
  }
  function watch() {
    Array.prototype.slice.call(document.querySelectorAll(SEL + ' img')).forEach(function (img) {
      if (img.complete && img.naturalWidth > 0) { mark(img); return; }
      img.addEventListener('load', function () { mark(img); }, { once: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();
  /* safe anchor jump: the browser's native jump happens before Lenis
     starts and before images load (layout shifts move the target). If
     the URL carries a #row- / #cat- / #stage3d anchor, re-settle onto it
     after reveal + images — unless the user has already scrolled. */
  var userScrolled = false;
  function armUser() { userScrolled = true; }
  window.addEventListener('wheel', armUser, { once: true, passive: true });
  window.addEventListener('touchmove', armUser, { once: true, passive: true });
  function settleAnchor() {
    if (userScrolled) return;
    var h = location.hash;
    if (!h || (h.indexOf('#row-') !== 0 && h.indexOf('#cat-') !== 0 && h.indexOf('#stage3d') !== 0)) return;
    var el = document.getElementById(h.slice(1));
    if (!el) return;
    try {
      if (window.__lenis) window.__lenis.scrollTo(el, { immediate: true, offset: -90 });
      else el.scrollIntoView();
    } catch (e) { try { el.scrollIntoView(); } catch (e2) {} }
  }
  window.addEventListener('load', function () { setTimeout(settleAnchor, 1400); setTimeout(settleAnchor, 2800); });
  setTimeout(settleAnchor, 1400);
  setTimeout(settleAnchor, 2800);
})();
