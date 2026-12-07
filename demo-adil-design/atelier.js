/* ADIL DESIGN v1 atelier browser: real jobs only — photo-first, portrait. Adapted from the MANSORY garage.js pattern (srcset+src swap together, swipe, thumbs, ?job= deep-link). */
(function () {
  var DATA = [{"slug": "duo-bleu", "name": "Duo bleu — VOG X-ADV & Lamborghini Urus", "treat": "Wrapping", "car": "Honda X-ADV + Lamborghini Urus", "likes": "34 601", "done": ["Wrapping bleu ciel assorti — moto + Urus", "Vitres teintées", "Étriers jaunes", "Détails noirs"], "img": "img/jobs/duo-bleu-0.jpg", "w": 608, "link": "job-duo-bleu.html", "ig": "https://www.instagram.com/reel/C6l_tSjIZW8/"}, {"slug": "rs6-avant", "name": "Audi RS6 Avant — gris & orange", "treat": "Wrapping", "car": "Audi RS6 Avant", "likes": "6 971", "done": ["Finition gris clair satin", "Liserés orange sur les jantes", "Étriers orange", "Toit noir", "Capot carbone"], "img": "img/jobs/rs6-avant-0.jpg", "w": 608, "link": "job-rs6-avant.html", "ig": "https://www.instagram.com/reel/DcMVhoPtMaH/"}, {"slug": "g-class-maybach", "name": "Mercedes G-Class — transformation Maybach", "treat": "Wrapping", "car": "Mercedes-Benz G-Class", "likes": "5 566", "done": ["Wrapping gris satin", "Transformation Maybach — calandre, jantes, badges", "Intérieur menthe", "Vitres teintées"], "img": "img/jobs/g-class-maybach-0.jpg", "w": 813, "link": "job-g-class-maybach.html", "ig": "https://www.instagram.com/reel/DOHB5qIjRPe/"}, {"slug": "g-wagon-keyvany", "name": "G-Wagon — kit large Keyvany, PPF", "treat": "PPF", "car": "Mercedes-Benz G-Class (Keyvany)", "likes": "1 495", "done": ["PPF intégral", "Kit carrosserie large Keyvany", "Jantes noires multi-rayons", "Vitres teintées"], "img": "img/jobs/g-wagon-keyvany-0.jpg", "w": 812, "link": "job-g-wagon-keyvany.html", "ig": "https://www.instagram.com/p/DfNQG6uN7Kd/"}, {"slug": "x-adv-militaire", "name": "Honda X-ADV — wrapping militaire", "treat": "Wrapping", "car": "Honda X-ADV", "likes": "1 476", "done": ["Wrapping vert olive militaire", "Détails noirs", "Selle nid d'abeille"], "img": "img/jobs/x-adv-militaire-0.jpg", "w": 608, "link": "job-x-adv-militaire.html", "ig": "https://www.instagram.com/reel/C-s6qsFAf6P/"}, {"slug": "ppf-g-class", "name": "G-Class — pose de PPF, en atelier", "treat": "PPF", "car": "Mercedes-Benz G-Class", "likes": "1 167", "done": ["Pose de PPF — film transparent", "Intérieur cuir rouge", "Jantes noires multi-rayons", "Pare-brise teinté bleu"], "img": "img/jobs/ppf-g-class-0.jpg", "w": 608, "link": "job-ppf-g-class.html", "ig": "https://www.instagram.com/reel/DfCjYJ2NCG-/"}, {"slug": "x-adv-hydrographie", "name": "X-ADV & Polaris Slingshot — hydrographie or / noir", "treat": "Hydrographie", "car": "Honda X-ADV + Polaris Slingshot", "likes": "9 573", "done": ["Hydrographie or / noir — X-ADV", "Polaris Slingshot assorti or / noir"], "img": "img/jobs/x-adv-hydrographie-0.jpg", "w": 1015, "link": "realisations.html#job-x-adv-hydrographie", "ig": "https://www.instagram.com/p/CblA5sbDmzA/"}, {"slug": "urus-noir-mat", "name": "Lamborghini Urus — noir mat, étriers verts", "treat": "Wrapping", "car": "Lamborghini Urus", "likes": "818", "done": ["Wrapping noir mat", "Étriers verts", "Jantes noires"], "img": "img/jobs/urus-noir-mat-0.jpg", "w": 608, "link": "realisations.html#job-urus-noir-mat", "ig": "https://www.instagram.com/reel/CpYVO9FI-bM/"}, {"slug": "golf-8r", "name": "VW Golf 8R — orange & capot carbone", "treat": "Wrapping", "car": "Volkswagen Golf 8R", "likes": "613", "done": ["Wrapping orange", "Capot carbone", "Toit noir", "Jantes noires, liseré bleu"], "img": "img/jobs/golf-8r-0.jpg", "w": 810, "link": "realisations.html#job-golf-8r", "ig": "https://www.instagram.com/p/DTF3uBQjTca/"}, {"slug": "services-macan", "name": "Porsche Macan — vitres teintées & PPF en action", "treat": "Vitres teintées", "car": "Porsche Macan", "likes": "529", "done": ["Pose de film — vitres teintées", "PPF en atelier", "Présentation des 4 prestations"], "img": "img/jobs/services-macan-0.jpg", "w": 608, "link": "realisations.html#job-services-macan", "ig": "https://www.instagram.com/reel/DGB5aexIyM7/"}];

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var stage = document.getElementById('atStage');
  if (!stage) return;
  var img = document.getElementById('atImg');
  var count = document.getElementById('atCount');
  var cat = document.getElementById('atCat');
  var nm = document.getElementById('atName');
  var veh = document.getElementById('atVehicle');
  var done = document.getElementById('atDone');
  var likes = document.getElementById('atLikes');
  var dm = document.getElementById('atDm');
  var fiche = document.getElementById('atFiche');
  var thumbs = Array.prototype.slice.call(document.querySelectorAll('.at-thumb'));
  var cur = 0;
  function render(i, instant, skipScroll) {
    var d = DATA[i];
    cur = i;
    var sw = Math.min(900, d.w);
    var ss = d.img.replace('.jpg', '-900.jpg') + ' ' + sw + 'w, ' + d.img + ' ' + d.w + 'w';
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
    count.textContent = (i + 1 < 10 ? '0' + (i + 1) : '' + (i + 1)) + ' / ' + DATA.length;
    cat.textContent = d.treat + ' · ' + d.likes + ' j\'aime sur Instagram';
    nm.textContent = d.name;
    veh.textContent = d.car;
    done.innerHTML = '';
    d.done.forEach(function (t) {
      var li = document.createElement('li');
      li.innerHTML = '<b>✓</b> ' + t.replace(/</g, '&lt;');
      done.appendChild(li);
    });
    likes.textContent = d.likes + ' j\'aime';
    dm.href = d.ig;
    fiche.href = d.link;
    thumbs.forEach(function (t, j) { t.classList.toggle('on', j === i); t.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    var on = thumbs[i];
    if (on && on.scrollIntoView && !skipScroll) { try { on.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {} }
  }
  function step(dir) { render((cur + dir + DATA.length) % DATA.length); }
  document.getElementById('atPrev').addEventListener('click', function () { step(-1); });
  document.getElementById('atNext').addEventListener('click', function () { step(1); });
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
  var job = q.get('job');
  if (job) { for (var j = 0; j < DATA.length; j++) { if (DATA[j].slug === job) { render(j, true, true); break; } } }
  else { render(0, true, true); }
  window.__atelier = { render: render, count: DATA.length };
})();
