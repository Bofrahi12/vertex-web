/* ============================================================
   MOHAMED EL MARNISSI — interactions (VERTEX 2026 standard)
   Preloader 0→100% · progress bar · chapter counter · film grain
   Lenis + GSAP ScrollTrigger quand dispo, sinon fallback natif.
   Aucune dépendance critique : la page marche sans les CDN.
   ============================================================ */
(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');

  /* ---------- Preloader 0 → 100% (sauf si le pilote inline l'a déjà pris en charge) ---------- */
  var pre = document.getElementById('preloader');
  if (pre && pre.getAttribute('data-driven')) pre = null; /* pilote inline autonome : ne pas doubler */
  var plNum = pre ? pre.querySelector('.pl-num b') : null;
  var plBar = pre ? pre.querySelector('.pl-bar i') : null;
  var done = false;
  function finishPreloader() {
    if (done || !pre) return;
    done = true;
    pre.classList.add('done');
    setTimeout(function () { if (pre.parentNode) pre.parentNode.removeChild(pre); }, 1000);
    document.body.classList.add('loaded');
  }
  if (pre) {
    var start = Date.now(), dur = 1300;
    (function tick() {
      var p = Math.min(1, (Date.now() - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      var v = Math.round(eased * 100);
      if (plNum) plNum.textContent = v;
      if (plBar) plBar.style.width = v + '%';
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(finishPreloader, 250);
    })();
    setTimeout(finishPreloader, 3500); /* sécurité : jamais bloqué */
  }

  /* ---------- Lenis smooth scroll (si dispo) ---------- */
  var lenis = null;
  try {
    if (window.Lenis) {
      lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 1 });
      var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  } catch (e) { lenis = null; }

  /* ---------- Ancres douces ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var t = document.querySelector(id);
      if (!t) return;
      ev.preventDefault();
      if (lenis) lenis.scrollTo(t, { offset: -70 });
      else t.scrollIntoView({ behavior: 'smooth' });
      closeMobileNav();
    });
  });

  /* ---------- Header + progress + chapter ---------- */
  var header = document.querySelector('header.site');
  var progress = document.getElementById('progress');
  var chapNow = document.getElementById('chap-now');
  var chapTotal = document.getElementById('chap-total');
  var scenes = Array.prototype.slice.call(document.querySelectorAll('[data-chapter]'));
  if (chapTotal && scenes.length) chapTotal.textContent = ('0' + scenes.length).slice(-2);

  function onScroll() {
    var y = window.scrollY || document.documentElement.scrollTop;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (header) header.classList.toggle('scrolled', y > 40);
    if (progress && h > 0) progress.style.width = (y / h * 100).toFixed(2) + '%';
    if (chapNow && scenes.length) {
      var idx = 0;
      scenes.forEach(function (s, i) {
        if (s.getBoundingClientRect().top < window.innerHeight * 0.55) idx = i;
      });
      chapNow.textContent = ('0' + (idx + 1)).slice(-2);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if (lenis) lenis.on('scroll', onScroll);
  onScroll();

  /* ---------- Mobile nav ---------- */
  var burger = document.getElementById('burger');
  var mnav = document.getElementById('mobile-nav');
  var mclose = document.getElementById('mnav-close');
  function closeMobileNav() { if (mnav) mnav.classList.remove('open'); }
  if (burger && mnav) burger.addEventListener('click', function () { mnav.classList.add('open'); });
  if (mclose) mclose.addEventListener('click', closeMobileNav);
  if (mnav) mnav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMobileNav); });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q'), a = item.querySelector('.faq-a');
    if (!q || !a) return;
    q.addEventListener('click', function () {
      var open = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(function (o) {
        o.classList.remove('open');
        var oa = o.querySelector('.faq-a');
        if (oa) oa.style.maxHeight = '0px';
      });
      if (!open) {
        item.classList.add('open');
        a.style.maxHeight = a.scrollHeight + 'px';
      }
    });
  });
  /* première FAQ ouverte par défaut */
  var firstFaq = document.querySelector('.faq-item');
  if (firstFaq) {
    var fa = firstFaq.querySelector('.faq-a');
    firstFaq.classList.add('open');
    if (fa) setTimeout(function () { fa.style.maxHeight = fa.scrollHeight + 'px'; }, 400);
  }

  /* ---------- Hero title : révélation ligne par ligne ---------- */
  document.querySelectorAll('.hero h1 .line span, .page-hero h1 .line span').forEach(function (sp, i) {
    sp.style.transform = 'translateY(110%)';
    sp.style.transition = 'transform 1s cubic-bezier(.22,1,.36,1) ' + (0.15 + i * 0.12) + 's';
    setTimeout(function () { sp.style.transform = 'translateY(0)'; }, 1200);
  });

  /* ---------- Révélations au scroll ---------- */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) document.documentElement.classList.add('no-motion');

  if (window.gsap && window.ScrollTrigger && !reduceMotion) {
    gsap.registerPlugin(ScrollTrigger);
    /* parallaxe douce : hero + film (pas de transform sur <video> — il n'y en a pas) */
    gsap.utils.toArray('[data-parallax]').forEach(function (el) {
      var sp = parseFloat(el.getAttribute('data-parallax')) || 0.12;
      gsap.to(el, {
        yPercent: sp * 100, ease: 'none',
        scrollTrigger: { trigger: el.closest('section') || el, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });
    gsap.utils.toArray('.rv').forEach(function (el) {
      gsap.fromTo(el, { opacity: 0, y: 36 }, {
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });
    if (lenis) lenis.on('scroll', ScrollTrigger.update);
  } else {
    /* fallback : IntersectionObserver */
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });
    /* parallaxe légère en natif */
    var px = document.querySelectorAll('[data-parallax]');
    if (px.length && !reduceMotion) {
      window.addEventListener('scroll', function () {
        px.forEach(function (el) {
          var r = (el.closest('section') || el).getBoundingClientRect();
          var p = (window.innerHeight - r.top) / (window.innerHeight + r.height);
          if (p >= 0 && p <= 1) el.style.transform = 'translateY(' + ((p - 0.5) * 60) + 'px)';
        });
      }, { passive: true });
    }
  }

  /* ---------- Compteurs animés (stats) ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        cio.unobserve(en.target);
        var el = en.target, target = parseFloat(el.getAttribute('data-count'));
        var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
        var suffix = el.getAttribute('data-suffix') || '';
        var t0 = Date.now(), d = 1400;
        (function step() {
          var p = Math.min(1, (Date.now() - t0) / d);
          var e = 1 - Math.pow(1 - p, 3);
          el.childNodes[0].nodeValue = (target * e).toFixed(dec).replace('.', ',') + suffix;
          if (p < 1) requestAnimationFrame(step);
        })();
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- Showroom spotlight (wow, desktop) ---------- */
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.spot').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
        card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
      });
    });
  }

  /* ---------- Filtres collections ---------- */
  var filters = document.querySelectorAll('.filter');
  if (filters.length) {
    filters.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filters.forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var f = btn.getAttribute('data-filter');
        var shown = 0;
        document.querySelectorAll('.cat').forEach(function (cat) {
          var show = f === 'all' || cat.getAttribute('data-cat') === f;
          cat.classList.toggle('hidden', !show);
          if (show) shown++;
        });
        var empty = document.getElementById('cat-empty');
        if (empty) empty.classList.toggle('show', shown === 0);
      });
    });
  }

  /* ---------- Curseur magnétique (desktop seulement) ---------- */
  if (window.matchMedia('(pointer: fine)').matches && !reduceMotion) {
    var dot = document.createElement('div');
    dot.id = 'cursor-dot';
    dot.style.cssText = 'position:fixed;width:10px;height:10px;border-radius:50%;background:#e10600;z-index:4000;pointer-events:none;transform:translate(-50%,-50%);transition:width .25s,height .25s,opacity .25s;opacity:0';
    document.body.appendChild(dot);
    var cx = 0, cy = 0, tx = 0, ty = 0;
    document.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; dot.style.opacity = '1'; });
    (function loop() {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      dot.style.left = cx + 'px'; dot.style.top = cy + 'px';
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('a, button').forEach(function (el) {
      el.addEventListener('mouseenter', function () { dot.style.width = '34px'; dot.style.height = '34px'; dot.style.opacity = '.45'; });
      el.addEventListener('mouseleave', function () { dot.style.width = '10px'; dot.style.height = '10px'; dot.style.opacity = '1'; });
    });
  }
})();
