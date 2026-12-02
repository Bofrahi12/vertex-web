/* MM MOTORSPORT — "Compose ton Pack" configurator
 * Real catalogue only. Prices come from window.MM_PACK (built from the
 * same catalogue data as the collection page). A car is always
 * "Prix sur demande" — the total NEVER invents a number: if any
 * picked price is unknown, the total reads "Prix sur demande".
 */
(function () {
  'use strict';
  var DATA = window.MM_PACK || { cars: [], sea: [] };
  var WA = 'https://wa.me/212675100100';

  function $(s, c) { return (c || document).querySelector(s); }
  function fmt(n) { return n.toLocaleString('fr-FR').replace(/\u202f/g, ' ') + ' DH'; }

  var carSel = $('#packCar'), seaSel = $('#packSea');
  if (!carSel || !seaSel) return;

  function optHTML(list) {
    return list.map(function (it, i) {
      var price = it.price ? ' — ' + fmt(it.price) : (it.coming ? ' — Prix à venir' : ' — Prix sur demande');
      return '<option value="' + i + '">' + it.name + price + '</option>';
    }).join('');
  }
  carSel.innerHTML = '<option value="" selected>Choisir une voiture…</option>' + optHTML(DATA.cars);
  seaSel.innerHTML = '<option value="" selected>Choisir un jetski ou un bateau…</option>' + optHTML(DATA.sea);

  var carPrev = $('#packCarPrev'), seaPrev = $('#packSeaPrev');
  var carName = $('#packCarName'), seaName = $('#packSeaName');
  var carPrice = $('#packCarPrice'), seaPrice = $('#packSeaPrice');
  var totalEl = $('#packTotal'), totalNote = $('#packTotalNote');
  var cta = $('#packCta');

  function priceLine(it) {
    if (!it) return { txt: '—', cls: '' };
    if (it.price) return { txt: fmt(it.price), cls: '' };
    if (it.coming) return { txt: 'Prix à venir', cls: 'pod' };
    return { txt: 'Prix sur demande', cls: 'pod' };
  }
  function setPrev(prevEl, it) {
    if (!prevEl) return;
    if (it && it.img) {
      prevEl.innerHTML = '<img src="' + it.img + '" alt="' + it.name.replace(/"/g, '') + '" loading="lazy">';
    } else if (it) {
      prevEl.innerHTML = '<div class="pp-none">Photo bientôt disponible</div>';
    } else {
      prevEl.innerHTML = '';
    }
  }

  function update() {
    var car = carSel.value === '' ? null : DATA.cars[parseInt(carSel.value, 10)];
    var sea = seaSel.value === '' ? null : DATA.sea[parseInt(seaSel.value, 10)];

    setPrev(carPrev, car);
    setPrev(seaPrev, sea);
    if (carName) carName.textContent = car ? car.name : '—';
    if (seaName) seaName.textContent = sea ? sea.name : '—';
    var cp = priceLine(car), sp = priceLine(sea);
    if (carPrice) { carPrice.textContent = cp.txt; carPrice.className = 'pack-price' + (cp.cls ? ' ' + cp.cls : ''); }
    if (seaPrice) { seaPrice.textContent = sp.txt; seaPrice.className = 'pack-price' + (sp.cls ? ' ' + sp.cls : ''); }

    var bothPicked = !!(car && sea);
    var numeric = bothPicked && car.price && sea.price;
    if (totalEl) {
      if (numeric) {
        totalEl.textContent = fmt(car.price + sea.price);
        if (totalNote) totalNote.textContent = car.name + ' + ' + sea.name + ' — prix affichés, confirmés sur WhatsApp.';
      } else if (bothPicked) {
        totalEl.textContent = 'Prix sur demande';
        if (totalNote) totalNote.textContent = 'Une des deux pièces est au prix sur demande — le prix exact du pack vous sera confirmé sur WhatsApp.';
      } else {
        totalEl.textContent = '—';
        if (totalNote) totalNote.textContent = 'Choisissez une voiture et un jetski (ou le bateau) pour composer votre pack.';
      }
    }
    if (cta) {
      if (bothPicked) {
        var totalTxt = numeric ? fmt(car.price + sea.price) : 'Prix sur demande';
        var msg = 'Bonjour MM Motorsport, je veux composer mon pack : ' + car.name + ' + ' + sea.name + ' (' + totalTxt + ').';
        cta.href = WA + '?text=' + encodeURIComponent(msg);
        cta.classList.remove('disabled');
        cta.removeAttribute('aria-disabled');
      } else {
        cta.href = WA + '?text=' + encodeURIComponent('Bonjour MM Motorsport, je veux composer mon pack.');
        cta.classList.add('disabled');
        cta.setAttribute('aria-disabled', 'true');
      }
    }
    window.__packState = {
      car: car ? car.name : null,
      sea: sea ? sea.name : null,
      total: totalEl ? totalEl.textContent : null
    };
  }

  /* v4: a car added from its showcase ("Ajouter au Pack") is pre-selected here */
  try {
    var stored = localStorage.getItem('mm-pack-car');
    if (stored) {
      var ix = -1;
      DATA.cars.forEach(function (c, i) { if (c.name === stored) ix = i; });
      if (ix >= 0) carSel.value = String(ix);
      localStorage.removeItem('mm-pack-car');
    }
  } catch (e) {}

  carSel.addEventListener('change', update);
  seaSel.addEventListener('change', update);
  update();
  window.__packReady = true;
})();
