
/* MANSORY v1 photo garage: real MANSORY photos only — no WebGL, no 3D model. */
(function () {
  var DATA = [{"slug": "gronos-my2025", "name": "Gronos MY2025", "brand": "MERCEDES-AMG", "cat": "SUV", "year": 2025, "engine": "Mercedes-AMG G 63 (W465)", "hp": "820 hp", "accel": "4.0 s", "vmax": "To be confirmed", "img": "img/cars/gronos-my2025-0.jpg", "w": 1920, "mail": "mailto:info@mansory.com?subject=Price%20request%3A%20Gronos%20MY2025&body=Hello%20MANSORY%2C%0A%0AI%20would%20like%20a%20price%20for%3A%20Gronos%20MY2025.%0A%0ASent%20from%20the%20MANSORY%20concept%20showcase%20by%20VERTEX%20WEB."}, {"slug": "gronos-4x4", "name": "Gronos 4x4", "brand": "MERCEDES-AMG", "cat": "SUV", "year": 2023, "engine": "Mercedes-AMG G 63 4x4² (W465)", "hp": "850 hp", "accel": "4.5 s", "vmax": "210 km/h", "img": "img/cars/gronos-4x4-0.jpg", "w": 1920, "mail": "mailto:info@mansory.com?subject=Price%20request%3A%20Gronos%204x4&body=Hello%20MANSORY%2C%0A%0AI%20would%20like%20a%20price%20for%3A%20Gronos%204x4.%0A%0ASent%20from%20the%20MANSORY%20concept%20showcase%20by%20VERTEX%20WEB."}, {"slug": "venatus-se", "name": "Venatus SE", "brand": "LAMBORGHINI", "cat": "SUV", "year": 2025, "engine": "Lamborghini Urus SE (hybrid)", "hp": "1,100 hp", "accel": "2.8 s", "vmax": "332 km/h", "img": "img/cars/venatus-se-0.jpg", "w": 1920, "mail": "mailto:info@mansory.com?subject=Price%20request%3A%20Venatus%20SE&body=Hello%20MANSORY%2C%0A%0AI%20would%20like%20a%20price%20for%3A%20Venatus%20SE.%0A%0ASent%20from%20the%20MANSORY%20concept%20showcase%20by%20VERTEX%20WEB."}, {"slug": "pugnator", "name": "Pugnator", "brand": "FERRARI", "cat": "Supercar", "year": 2024, "engine": "Ferrari Purosangue", "hp": "755 hp", "accel": "To be confirmed", "vmax": "To be confirmed", "img": "img/cars/pugnator-0.jpg", "w": 1920, "mail": "mailto:info@mansory.com?subject=Price%20request%3A%20Pugnator&body=Hello%20MANSORY%2C%0A%0AI%20would%20like%20a%20price%20for%3A%20Pugnator.%0A%0ASent%20from%20the%20MANSORY%20concept%20showcase%20by%20VERTEX%20WEB."}, {"slug": "initiate", "name": "Initiate", "brand": "LAMBORGHINI", "cat": "Supercar", "year": 2024, "engine": "Lamborghini Revuelto", "hp": "1,070 hp (system)", "accel": "2.4 s", "vmax": "354 km/h", "img": "img/cars/initiate-0.jpg", "w": 1920, "mail": "mailto:info@mansory.com?subject=Price%20request%3A%20Initiate&body=Hello%20MANSORY%2C%0A%0AI%20would%20like%20a%20price%20for%3A%20Initiate.%0A%0ASent%20from%20the%20MANSORY%20concept%20showcase%20by%20VERTEX%20WEB."}, {"slug": "f9xx-tempesta-celeste", "name": "F9XX — Tempesta Celeste", "brand": "FERRARI", "cat": "Supercar", "year": 2023, "engine": "Ferrari SF90 Spider", "hp": "1,100 hp (system)", "accel": "2.4 s", "vmax": "355 km/h", "img": "img/cars/f9xx-tempesta-celeste-0.jpg", "w": 1920, "mail": "mailto:info@mansory.com?subject=Price%20request%3A%20F9XX%20%E2%80%94%20Tempesta%20Celeste&body=Hello%20MANSORY%2C%0A%0AI%20would%20like%20a%20price%20for%3A%20F9XX%20%E2%80%94%20Tempesta%20Celeste.%0A%0ASent%20from%20the%20MANSORY%20concept%20showcase%20by%20VERTEX%20WEB."}, {"slug": "cabrera", "name": "Cabrera", "brand": "LAMBORGHINI", "cat": "Supercar", "year": 2020, "engine": "Lamborghini Aventador SVJ", "hp": "810 PS", "accel": "2.6 s", "vmax": "355 km/h", "img": "img/cars/cabrera-0.jpg", "w": 1920, "mail": "mailto:info@mansory.com?subject=Price%20request%3A%20Cabrera&body=Hello%20MANSORY%2C%0A%0AI%20would%20like%20a%20price%20for%3A%20Cabrera.%0A%0ASent%20from%20the%20MANSORY%20concept%20showcase%20by%20VERTEX%20WEB."}, {"slug": "stallone-gts", "name": "Stallone GTS MY21", "brand": "FERRARI", "cat": "Convertible", "year": 2021, "engine": "Ferrari 812 GTS", "hp": "830 hp", "accel": "2.8 s", "vmax": "345 km/h", "img": "img/cars/stallone-gts-0.jpg", "w": 1920, "mail": "mailto:info@mansory.com?subject=Price%20request%3A%20Stallone%20GTS%20MY21&body=Hello%20MANSORY%2C%0A%0AI%20would%20like%20a%20price%20for%3A%20Stallone%20GTS%20MY21.%0A%0ASent%20from%20the%20MANSORY%20concept%20showcase%20by%20VERTEX%20WEB."}, {"slug": "cullinan-my2025", "name": "Cullinan MY2025", "brand": "ROLLS-ROYCE", "cat": "SUV", "year": 2025, "engine": "Rolls-Royce Cullinan Black Badge", "hp": "720 hp", "accel": "4.8 s", "vmax": "250 km/h", "img": "img/cars/cullinan-my2025-0.jpg", "w": 1920, "mail": "mailto:info@mansory.com?subject=Price%20request%3A%20Cullinan%20MY2025&body=Hello%20MANSORY%2C%0A%0AI%20would%20like%20a%20price%20for%3A%20Cullinan%20MY2025.%0A%0ASent%20from%20the%20MANSORY%20concept%20showcase%20by%20VERTEX%20WEB."}, {"slug": "equestre", "name": "Equestre", "brand": "FERRARI", "cat": "Supercar", "year": 2025, "engine": "Ferrari 12 Cilindri", "hp": "855 hp", "accel": "To be confirmed", "vmax": "To be confirmed", "img": "img/cars/equestre-0.jpg", "w": 1920, "mail": "mailto:info@mansory.com?subject=Price%20request%3A%20Equestre&body=Hello%20MANSORY%2C%0A%0AI%20would%20like%20a%20price%20for%3A%20Equestre.%0A%0ASent%20from%20the%20MANSORY%20concept%20showcase%20by%20VERTEX%20WEB."}, {"slug": "p9lm-evo-900", "name": "P9LM EVO 900", "brand": "PORSCHE", "cat": "Supercar", "year": 2023, "engine": "Porsche 911 Turbo S (992)", "hp": "900 hp", "accel": "2.5 s", "vmax": "340 km/h", "img": "img/cars/p9lm-evo-900-0.jpg", "w": 1920, "mail": "mailto:info@mansory.com?subject=Price%20request%3A%20P9LM%20EVO%20900&body=Hello%20MANSORY%2C%0A%0AI%20would%20like%20a%20price%20for%3A%20P9LM%20EVO%20900.%0A%0ASent%20from%20the%20MANSORY%20concept%20showcase%20by%20VERTEX%20WEB."}, {"slug": "speranza-cabrio", "name": "Speranza Cabrio", "brand": "MERCEDES-AMG", "cat": "Convertible", "year": 2025, "engine": "Mercedes-AMG G 63 (W465)", "hp": "820 hp", "accel": "To be confirmed", "vmax": "To be confirmed", "img": "img/cars/speranza-cabrio-0.jpg", "w": 1920, "mail": "mailto:info@mansory.com?subject=Price%20request%3A%20Speranza%20Cabrio&body=Hello%20MANSORY%2C%0A%0AI%20would%20like%20a%20price%20for%3A%20Speranza%20Cabrio.%0A%0ASent%20from%20the%20MANSORY%20concept%20showcase%20by%20VERTEX%20WEB."}];
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stage = document.getElementById('pgStage');
  var img = document.getElementById('pgImg');
  var count = document.getElementById('pgCount');
  var cat = document.getElementById('pgCat');
  var nm = document.getElementById('pgName');
  var eng = document.getElementById('pgEngine');
  var hp = document.getElementById('pgHp');
  var acc = document.getElementById('pgAccel');
  var vmx = document.getElementById('pgVmax');
  var wa = document.getElementById('pgWa');
  var fiche = document.getElementById('pgFiche');
  var thumbs = Array.prototype.slice.call(document.querySelectorAll('.pg-thumb'));
  var cur = 0;
  for (var k = 0; k < DATA.length; k++) { if (DATA[k].slug === 'venatus-se') cur = k; }
  function render(i, instant) {
    var d = DATA[i];
    cur = i;
    /* v7.9.10 (kept): the main photo MUST change with the car. The old swap() set
       only img.src — the element keeps its original srcset (the 911 files),
       and the browser picks the displayed image from srcset, IGNORING src,
       so every car showed the initial Porsche 911 photo. The fix updates
       srcset (the car's own -900 + full files) TOGETHER with src, and swaps
       immediately instead of behind a preload (the preload also lagged one
       selection behind on slow connections). */
    var ss = d.img.replace('.jpg', '-900.jpg') + ' 900w, ' + d.img + ' ' + d.w + 'w';
    img.srcset = ss;
    img.src = d.img;
    img.alt = d.name + ' — MANSORY';
    if (instant || reduced) { img.style.opacity = 1; }
    else {
      img.style.opacity = 0;
      var show = function () { img.style.opacity = 1; };
      if (img.complete && img.naturalWidth > 0) { show(); }
      else {
        img.addEventListener('load', show, { once: true });
        img.addEventListener('error', show, { once: true });
      }
    }
    count.textContent = (i + 1 < 10 ? '0' + (i + 1) : '' + (i + 1)) + ' / 12';
    cat.textContent = d.year ? (d.cat + ' · ' + d.year) : d.cat;
    nm.textContent = d.name;
    eng.textContent = d.engine;
    hp.textContent = d.hp;
    acc.textContent = d.accel;
    vmx.textContent = d.vmax;
    wa.href = d.mail;
    fiche.href = 'collection.html#row-' + d.slug;
    thumbs.forEach(function (t, j) { t.classList.toggle('on', j === i); t.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    var on = thumbs[i];
    if (on && on.scrollIntoView) { try { on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {} }
  }
  function step(dir) { render((cur + dir + DATA.length) % DATA.length); }
  document.getElementById('pgPrev').addEventListener('click', function () { step(-1); });
  document.getElementById('pgNext').addEventListener('click', function () { step(1); });
  thumbs.forEach(function (t) { t.addEventListener('click', function () { render(parseInt(t.dataset.i, 10)); }); });
  stage.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
  });
  var x0 = null, y0 = null;
  stage.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; }, { passive: true });
  stage.addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null; y0 = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }, { passive: true });
  var q = new URLSearchParams(location.search);
  var car = q.get('car');
  if (car) { for (var j = 0; j < DATA.length; j++) { if (DATA[j].slug === car) { render(j, true); break; } } }
  if (q.get('garage') === '1') { var sec = document.getElementById('garage'); if (sec) sec.scrollIntoView(); }
  window.__pgarage = { render: render, count: DATA.length };
})();
