
/* ADIL DESIGN v1 photo garage: real ADIL DESIGN photos only — no WebGL, no 3D model. */
(function () {
  var DATA = [{"slug": "duo-bleu", "name": "Duo bleu", "brand": "Wrapping", "cat": "Duo", "year": 2024, "engine": "Honda X-ADV + Lamborghini Urus", "hp": "Wrapping", "accel": "34 601 ♥", "vmax": "5 photos", "img": "img/jobs/duo-bleu-0.jpg", "w": 608, "mail": "https://ig.me/m/adil.design.ma"}, {"slug": "rs6-avant", "name": "RS6 Avant", "brand": "Wrapping", "cat": "Voiture", "year": 2026, "engine": "Audi RS6 Avant", "hp": "Wrapping", "accel": "6 971 ♥", "vmax": "4 photos", "img": "img/jobs/rs6-avant-0.jpg", "w": 608, "mail": "https://ig.me/m/adil.design.ma"}, {"slug": "g-class-maybach", "name": "G-Class Maybach", "brand": "Wrapping", "cat": "Voiture", "year": 2025, "engine": "Mercedes-Benz G-Class", "hp": "Wrapping", "accel": "5 566 ♥", "vmax": "6 photos", "img": "img/jobs/g-class-maybach-0.jpg", "w": 813, "mail": "https://ig.me/m/adil.design.ma"}, {"slug": "g-wagon-keyvany", "name": "G-Wagon Keyvany", "brand": "PPF", "cat": "Voiture", "year": 2026, "engine": "Mercedes-Benz G-Class (Keyvany)", "hp": "PPF", "accel": "1 495 ♥", "vmax": "1 photos", "img": "img/jobs/g-wagon-keyvany-0.jpg", "w": 812, "mail": "https://ig.me/m/adil.design.ma"}, {"slug": "x-adv-militaire", "name": "X-ADV militaire", "brand": "Wrapping", "cat": "Moto", "year": "", "engine": "Honda X-ADV", "hp": "Wrapping", "accel": "1 476 ♥", "vmax": "4 photos", "img": "img/jobs/x-adv-militaire-0.jpg", "w": 608, "mail": "https://ig.me/m/adil.design.ma"}, {"slug": "ppf-g-class", "name": "PPF G-Class", "brand": "PPF", "cat": "Voiture", "year": "", "engine": "Mercedes-Benz G-Class", "hp": "PPF", "accel": "1 167 ♥", "vmax": "4 photos", "img": "img/jobs/ppf-g-class-0.jpg", "w": 608, "mail": "https://ig.me/m/adil.design.ma"}, {"slug": "x-adv-hydrographie", "name": "X-ADV & Slingshot", "brand": "Hydrographie", "cat": "Duo", "year": 2022, "engine": "Honda X-ADV + Polaris Slingshot", "hp": "Hydrographie", "accel": "9 573 ♥", "vmax": "1 photos", "img": "img/jobs/x-adv-hydrographie-0.jpg", "w": 1015, "mail": "https://ig.me/m/adil.design.ma"}, {"slug": "urus-noir-mat", "name": "Urus noir mat", "brand": "Wrapping", "cat": "Voiture", "year": 2023, "engine": "Lamborghini Urus", "hp": "Wrapping", "accel": "818 ♥", "vmax": "4 photos", "img": "img/jobs/urus-noir-mat-0.jpg", "w": 608, "mail": "https://ig.me/m/adil.design.ma"}, {"slug": "golf-8r", "name": "Golf 8R", "brand": "Wrapping", "cat": "Voiture", "year": "", "engine": "Volkswagen Golf 8R", "hp": "Wrapping", "accel": "613 ♥", "vmax": "1 photos", "img": "img/jobs/golf-8r-0.jpg", "w": 810, "mail": "https://ig.me/m/adil.design.ma"}, {"slug": "services-macan", "name": "Macan", "brand": "Vitres teintées", "cat": "Voiture", "year": "", "engine": "Porsche Macan", "hp": "Vitres teintées", "accel": "529 ♥", "vmax": "3 photos", "img": "img/jobs/services-macan-0.jpg", "w": 608, "mail": "https://ig.me/m/adil.design.ma"}];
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
  for (var k = 0; k < DATA.length; k++) { if (DATA[k].slug === 'duo-bleu') cur = k; }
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
    img.alt = d.name + ' — ADIL DESIGN';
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
    count.textContent = (i + 1 < 10 ? '0' + (i + 1) : '' + (i + 1)) + ' / 10';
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
