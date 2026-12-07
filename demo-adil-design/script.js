/* ADIL DESIGN v2 — shared UI (adapted from the VERTEX WEB showroom template)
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
      /* v7.9 scroll-feel: snappier wheel (lerp .14, wheel x1.15); touch stays
         native (syncTouch false — Lenis 1.1.14 has no smoothTouch; native
         momentum wins on phones). Reduced motion = no Lenis at all. */
      lenis = new Lenis({ lerp: 0.14, smoothWheel: true, wheelMultiplier: 1.15, syncTouch: false });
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
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = dec ? end.toFixed(dec) : Math.round(end).toLocaleString('fr-FR'); return; }
      var t0 = null, dur = 1400;
      var step = function (ts) {
        if (!t0) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3);
        var v = end * e; el.textContent = dec ? v.toFixed(dec) : Math.round(v).toLocaleString('fr-FR');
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
        card.style.transform = 'translateY(-4px)';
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
  try { stored = localStorage.getItem('adil-design-theme'); } catch (e) {}
  var theme = (stored === 'day' || stored === 'night') ? stored : 'night';
  function applyTheme(t, save) {
    theme = t;
    document.body.dataset.theme = t;
    if (save) { try { localStorage.setItem('adil-design-theme', t); } catch (e) {} }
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
      card.style.transform = 'translateY(-3px)'; /* v7.7: no rotation on photos — lift only */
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
      /* v7.7: no rotation on photos (user rejected tilt as distortion) — light position only */
      function applyRot(y, x) {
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
        if (e.pointerType === 'mouse') { lastInteract = Date.now(); return; }
        if (!touching) return;
        lastInteract = Date.now(); tiltFromEvent(e);
      }, { passive: true });
      el.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse') return;
        touching = true; lastInteract = Date.now();
        /* v7.9.10: NO pointer capture here — capturing the touch
           pointer kills the browser's native scroll gesture, so the
           whole showcase hero was a dead zone (finger swipe did
           nothing; only the "Découvrir ↓" arrow worked). Tilt still
           follows pointermove while touching; pointercancel ends it. */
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
          var ty = gyroOn ? gY : 0;
          var tx = gyroOn ? gX : 0;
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

/* ---------- v7.7 — luxury layer: reveals, parallax, magnetic, inventory,
   compare, lightbox, test-drive form. No rotation anywhere (user rejected
   tilt as distortion). All effects degrade to visible content without JS
   (html.js gate) and respect prefers-reduced-motion. ---------- */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer:fine)').matches;

  /* safety net (same 2.5s net as the v6-blackfix): if IO never fires,
     reveals still show. */
  setTimeout(function () { $$('.wrev,.img-rev').forEach(function (el) { el.classList.add('in'); }); }, 2500);

  /* word-split text reveal: .wrev headings split into word spans with a
     staggered delay. Runs only with JS, so no-JS pages keep plain text. */
  if (!reduced) {
    $$('.wrev').forEach(function (h) {
      var idx = 0;
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
          if (ch.nodeType === 3) {
            var frag = document.createDocumentFragment();
            ch.textContent.split(/(\s+)/).forEach(function (part) {
              if (!part) return;
              if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
              var sp = document.createElement('span');
              sp.className = 'w'; sp.textContent = part;
              sp.style.transitionDelay = (idx++ * 35) + 'ms';
              frag.appendChild(sp);
            });
            node.replaceChild(frag, ch);
          } else if (ch.nodeType === 1 && ch.tagName !== 'BR') { walk(ch); }
        });
      })(h);
    });
  }

  /* reveal observer: .wrev (word spans) + .img-rev (clip) + .srv */
  var io2 = new IntersectionObserver(function (es) {
    es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io2.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.wrev,.img-rev,.srv').forEach(function (el) { io2.observe(el); });

  /* staggered groups: children get --sd delays */
  $$('[data-stagger]').forEach(function (c) {
    Array.prototype.forEach.call(c.children, function (ch, i) { ch.style.setProperty('--sd', (i * 45) + 'ms'); });
  });

  /* light parallax on main photos (desktop, no reduced motion) */
  if (finePointer && !reduced) {
    var plx = $$('[data-plx]');
    var plxOn = false;
    var plxTick = function () {
      plxOn = false;
      var vh = window.innerHeight;
      plx.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) return;
        var p = ((r.top + r.height / 2) - vh / 2) / vh; /* -0.5..0.5 */
        var sc = el.dataset.plxScale || '1.06';
        el.style.transform = 'translateY(' + (-p * 22).toFixed(1) + 'px) scale(' + sc + ')';
      });
    };
    window.addEventListener('scroll', function () { if (!plxOn) { plxOn = true; requestAnimationFrame(plxTick); } }, { passive: true });
    plxTick();
  }

  /* magnetic buttons (desktop-pointer only): gentle pull toward cursor */
  if (finePointer && !reduced) {
    $$('.btn-mag').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        b.style.transform = 'translate(' + (dx * 7).toFixed(1) + 'px,' + (dy * 5).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* ---------- inventory: treatment / year / vehicle-type filters + sort ---------- */
  var rows = $$('.vrow');
  if (rows.length) {
    var brand = 'all', year = 'all', cat = 'all';
    var sortSel = $('#invSort'), countEl = $('#invCount');
    rows.forEach(function (r, i) { r.dataset.idx = i; });
    var container = document.querySelector('.vrows');
    function applyInv() {
      var visible = [];
      rows.forEach(function (r) {
        var ok = (brand === 'all' || r.dataset.brand === brand) &&
                 (year === 'all' || r.dataset.year === year) &&
                 (cat === 'all' || r.dataset.cat === cat);
        r.hidden = !ok;
        if (ok) visible.push(r);
      });
      var s = sortSel ? sortSel.value : 'default';
      var key = s === 'year-desc' ? function (r) { return -(parseInt(r.dataset.year, 10) || 0); }
              : s === 'likes-desc' ? function (r) { return -(parseInt(r.dataset.likes, 10) || 0); }
              : function (r) { return parseInt(r.dataset.idx, 10); };
      visible.sort(function (a, b) { return key(a) - key(b); });
      if (container) visible.forEach(function (r) { container.appendChild(r); });
      if (countEl) countEl.innerHTML = '<b>' + visible.length + '</b> / 10 réalisations';
      var empty = document.getElementById('noResult');
      if (empty) empty.hidden = visible.length > 0;
    }
    $$('.fchip[data-brand]').forEach(function (c) {
      c.addEventListener('click', function () {
        $$('.fchip[data-brand]').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
        c.classList.add('on'); c.setAttribute('aria-pressed', 'true');
        brand = c.dataset.brand; applyInv();
      });
    });
    $$('.fchip[data-year]').forEach(function (c) {
      c.addEventListener('click', function () {
        $$('.fchip[data-year]').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
        c.classList.add('on'); c.setAttribute('aria-pressed', 'true');
        year = c.dataset.year; applyInv();
      });
    });
    $$('.chip[data-filter]').forEach(function (c) {
      c.addEventListener('click', function () {
        $$('.chip[data-filter]').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
        c.classList.add('on'); c.setAttribute('aria-pressed', 'true');
        cat = c.dataset.filter; applyInv();
      });
    });
    if (sortSel) sortSel.addEventListener('change', applyInv);
    applyInv();
  }
  /* ---------- compare two cars (real specs from the row DOM) ---------- */
  var cmpTray = $('#cmpTray'), cmpNames = $('#cmpNames'), cmpOverlay = $('#cmpOverlay'), cmpTable = $('#cmpTable');
  var cmpSel = [];
  function carData(slug) {
    var r = document.getElementById('row-' + slug);
    if (!r) return null;
    var spec = {};
    $$('.vrow-specs li', r).forEach(function (li) {
      var k = li.querySelector('span'), v = li.querySelector('b');
      if (k && v) spec[k.textContent.trim()] = v.textContent.trim();
    });
    var img = r.querySelector('.neon-photo img');
    var nm = r.querySelector('.vrow-l h3');
    var brand = r.querySelector('.vrow-brand');
    return { slug: slug, name: (brand ? brand.textContent.trim() + ' ' : '') + (nm ? nm.textContent.trim() : slug),
             spec: spec, img: img ? img.getAttribute('src') : '' };
  }
  function cmpRender() {
    if (!cmpTray) return;
    cmpTray.classList.toggle('show', cmpSel.length > 0);
    if (cmpNames) cmpNames.textContent = cmpSel.length
      ? cmpSel.map(function (s) { var d = carData(s); return d ? d.name : s; }).join('  ×  ')
      : '';
    $$('.vrow-cmp').forEach(function (b) {
      var on = cmpSel.indexOf(b.dataset.cmp) !== -1;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? '✓ Comparée' : '+ Comparer';
    });
  }
  function cmpOpen() {
    if (!cmpOverlay || cmpSel.length < 2) return;
    var a = carData(cmpSel[0]), b = carData(cmpSel[1]);
    if (!a || !b) return;
    var labels = ['Véhicule', 'Prestation', 'Réalisé', 'Photos', 'Année'];
    var html = '<tr><th></th><td><img class="cmp-ph" src="' + a.img + '" alt="' + a.name + '"><br><b>' + a.name + '</b></td>' +
               '<td><img class="cmp-ph" src="' + b.img + '" alt="' + b.name + '"><br><b>' + b.name + '</b></td></tr>';
    labels.forEach(function (l) {
      html += '<tr><th>' + l + '</th><td><b>' + (a.spec[l] || '—') + '</b></td><td><b>' + (b.spec[l] || '—') + '</b></td></tr>';
    });
    html += '<tr><th>Prix</th><td><b>Sur devis</b></td><td><b>Sur devis</b></td></tr>';
    cmpTable.innerHTML = html;
    cmpOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
    var back = $('#cmpClose'); if (back) back.focus();
  }
  function cmpClose() {
    if (!cmpOverlay) return;
    cmpOverlay.hidden = true; document.body.style.overflow = '';
  }
  $$('.vrow-cmp').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var s = b.dataset.cmp, i = cmpSel.indexOf(s);
      if (i !== -1) { cmpSel.splice(i, 1); }
      else {
        if (cmpSel.length >= 2) cmpSel.shift();
        cmpSel.push(s);
      }
      cmpRender();
    });
  });
  var cmpGo = $('#cmpGo'); if (cmpGo) cmpGo.addEventListener('click', cmpOpen);
  var cmpClear = $('#cmpClear'); if (cmpClear) cmpClear.addEventListener('click', function () { cmpSel = []; cmpRender(); });
  var cmpCloseBtn = $('#cmpClose'); if (cmpCloseBtn) cmpCloseBtn.addEventListener('click', cmpClose);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && cmpOverlay && !cmpOverlay.hidden) { e.stopPropagation(); cmpClose(); }
  }, true);

  /* ---------- fullscreen lightbox + zoom ---------- */
  var lb = $('#lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb-cap');
    var lbList = [], lbIdx = 0, lbZoomed = false, lbPan = { x: 0, y: 0 }, lbDrag = null;
    function lbShow(i) {
      lbIdx = (i + lbList.length) % lbList.length;
      if (window.__v78reduced) { lbImg.src = lbList[lbIdx].src; }
      else { lbImg.classList.add('lb-swap');
        setTimeout(function () { lbImg.src = lbList[lbIdx].src;
          lbImg.classList.remove('lb-swap'); }, 140); }
      lbImg.alt = lbList[lbIdx].cap || '';
      if (lbCap) lbCap.textContent = lbList[lbIdx].cap || '';
      lbZoomed = false; lbPan = { x: 0, y: 0 };
      lbImg.classList.remove('zoomed'); lbImg.style.transform = '';
    }
    function lbOpen(list, i) {
      lbList = list; lbShow(i || 0);
      lb.classList.add('open'); document.body.style.overflow = 'hidden';
    }
    function lbHide() { lb.classList.remove('open'); document.body.style.overflow = ''; }
    document.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-zoom]') : null;
      if (!t) return;
      var list = (t.dataset.zoomList || t.getAttribute('src') || '').split('|').filter(Boolean)
        .map(function (src) { return { src: src, cap: t.alt || t.getAttribute('alt') || '' }; });
      if (!list.length) return;
      var src = t.tagName === 'IMG' ? t.getAttribute('src') : (t.querySelector('img') || {}).getAttribute('src');
      var idx = 0;
      list.forEach(function (it, i) { if (src && it.src === src) idx = i; });
      lbOpen(list, idx);
    });
    lb.querySelector('[data-lb-close]').addEventListener('click', lbHide);
    lb.addEventListener('click', function (e) { if (e.target === lb) lbHide(); });
    lb.querySelector('[data-lb-prev]').addEventListener('click', function () { lbShow(lbIdx - 1); });
    lb.querySelector('[data-lb-next]').addEventListener('click', function () { lbShow(lbIdx + 1); });
    lb.querySelector('[data-lb-zoom]').addEventListener('click', function () {
      lbZoomed = !lbZoomed; lbPan = { x: 0, y: 0 };
      lbImg.classList.toggle('zoomed', lbZoomed);
      lbImg.style.transform = lbZoomed ? 'scale(2)' : '';
    });
    lbImg.addEventListener('click', function () {
      lbZoomed = !lbZoomed; lbPan = { x: 0, y: 0 };
      lbImg.classList.toggle('zoomed', lbZoomed);
      lbImg.style.transform = lbZoomed ? 'scale(2)' : '';
    });
    lbImg.addEventListener('pointerdown', function (e) { if (lbZoomed) { lbDrag = { x: e.clientX, y: e.clientY, px: lbPan.x, py: lbPan.y }; lbImg.setPointerCapture(e.pointerId); } });
    lbImg.addEventListener('pointermove', function (e) {
      if (!lbDrag) return;
      lbPan.x = lbDrag.px + (e.clientX - lbDrag.x); lbPan.y = lbDrag.py + (e.clientY - lbDrag.y);
      lbImg.style.transform = 'scale(2) translate(' + (lbPan.x / 2) + 'px,' + (lbPan.y / 2) + 'px)';
    });
    lbImg.addEventListener('pointerup', function () { lbDrag = null; });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') { e.stopPropagation(); lbHide(); }
      if (e.key === 'ArrowLeft') lbShow(lbIdx - 1);
      if (e.key === 'ArrowRight') lbShow(lbIdx + 1);
    }, true);
  }

  /* ---------- devis form: no backend, composes an Instagram DM to ADIL DESIGN ---------- */
  document.querySelectorAll('.td-form').forEach(function (f) {
    var out = f.querySelector('.dv-out');
    var dvText = f.querySelector('.dv-text');
    var copyB = f.querySelector('.dv-copy');
    var dmB = f.querySelector('.dv-dm');
    var carEl = f.querySelector('[name="car"]');
    var treatEl = f.querySelector('[name="treatment"]');
    var nameEl = f.querySelector('[name="name"]');
    var phoneEl = f.querySelector('[name="phone"]');
    var msgEl = f.querySelector('[name="message"]');
    function cur() {
      var car = carEl ? (carEl.value || '') : '';
      var treat = (treatEl && treatEl.value) ? ((treatEl.options[treatEl.selectedIndex] || {}).text || '') : '';
      var name = nameEl ? nameEl.value.trim() : '';
      var phone = phoneEl ? phoneEl.value.trim() : '';
      var msg = msgEl ? msgEl.value.trim() : '';
      var lines = ['Bonjour ADIL DESIGN,', ''];
      if (car) lines.push('Réalisation : ' + car);
      if (treat) lines.push('Prestation : ' + treat);
      if (name) lines.push('Nom : ' + name);
      if (phone) lines.push('Téléphone : ' + phone);
      if (msg) lines.push('', msg);
      lines.push('', '— envoyé depuis le site VERTEX WEB.');
      return lines.join('\n');
    }
    function refresh() {
      if (dvText) dvText.textContent = cur();
      if (out) out.hidden = !f.checkValidity();
    }
    f.addEventListener('input', refresh);
    f.addEventListener('change', refresh);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (out) out.hidden = false;
      refresh();
      if (dvText) dvText.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
    if (copyB) copyB.addEventListener('click', function () {
      var txt = cur();
      function done() { copyB.textContent = 'Copié ✓'; setTimeout(function () { copyB.textContent = 'Copier le message'; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(done, done); }
      else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); done(); }
    });
    if (dmB) dmB.addEventListener('click', function () { window.open('https://ig.me/m/adil.design.ma', '_blank', 'noopener'); });
    refresh();
  });

})();
/* v7.8 — master layer: safe page transition + lightbox crossfade */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.__v78reduced = reduced;
  if (!reduced) {
    var pt = document.createElement('div');
    pt.id = 'pt'; pt.setAttribute('aria-hidden', 'true');
    document.body.appendChild(pt);
    document.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a) return;
      var href = a.getAttribute('href') || '';
      if (a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 ||
          href.indexOf('tel:') === 0 || href.indexOf('http') === 0 ||
          href.indexOf('wa.me') === 0 || href.indexOf('//') === 0) return;
      if (!/\.html(#.*)?$/.test(href)) return;
      e.preventDefault();
      pt.classList.add('on');
      setTimeout(function () { window.location.href = href; }, 200);
    });
  }
})();

/* ---------- ADIL DESIGN v2 — GSAP ScrollTrigger hero scroll-away ---------- */
(function () {
  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);
  var hp = document.querySelector('.hero-photo'), txt = hp && hp.querySelector('.hp-txt');
  if (txt) { gsap.to(txt, { yPercent: -16, opacity: .2, ease: 'none', scrollTrigger: { trigger: hp, start: 'top top', end: 'bottom top', scrub: true } }); }
  var mh = document.querySelector('.mhero'), mt = mh && mh.querySelector('.mhero-txt');
  if (mt) { gsap.to(mt, { yPercent: -12, opacity: .25, ease: 'none', scrollTrigger: { trigger: mh, start: 'top top', end: 'bottom top', scrub: true } }); }
})();

  /* ---------- PENDANT -> APRES slider (PPF G-Class: two moments of the SAME job) ---------- */
  document.querySelectorAll('.ba-wrap').forEach(function (wrap) {
    var before = wrap.querySelector('.ba-before');
    var after = wrap.querySelector('.ba-after');
    if (!before || !after) return;
    var pos = 50;
    function setPos(p) {
      pos = Math.max(2, Math.min(98, p));
      wrap.style.setProperty('--pos', pos + '%');
      wrap.style.setProperty('--pos2', (100 - pos) + '%');
      wrap.setAttribute('aria-valuenow', Math.round(pos));
      var a = wrap.querySelector('.ba-pos');
      if (a) a.textContent = 'Position ' + Math.round(pos) + ' %';
    }
    function fromEvent(ev) {
      var r = wrap.getBoundingClientRect();
      setPos((ev.clientX - r.left) / r.width * 100);
    }
    wrap.addEventListener('pointerdown', function (ev) {
      wrap.setPointerCapture(ev.pointerId);
      fromEvent(ev);
      var mv = function (e2) { fromEvent(e2); };
      var up = function () { wrap.removeEventListener('pointermove', mv); wrap.removeEventListener('pointerup', up); };
      wrap.addEventListener('pointermove', mv);
      wrap.addEventListener('pointerup', up);
    });
    wrap.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowLeft') { setPos(pos - 5); ev.preventDefault(); }
      if (ev.key === 'ArrowRight') { setPos(pos + 5); ev.preventDefault(); }
    });
    setPos(50);
  });
