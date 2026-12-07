/* MANSORY — "Build your MANSORY" configurator
 * Real catalogue only. Every build is "Price on request" — the total
 * NEVER invents a number. The enquiry goes by email to info@mansory.com.
 */
(function () {
  'use strict';
  var DATA = window.MANSORY_PACK || { cars: [], lines: [] };
  function $(s, c) { return (c || document).querySelector(s); }
  var carSel = $('#packCar'), lineSel = $('#packLine');
  if (!carSel || !lineSel) return;
  function optHTML(list) {
    return list.map(function (it, i) {
      return '<option value="' + i + '">' + it.name + ' \u2014 Price on request</option>';
    }).join('');
  }
  carSel.innerHTML = '<option value="" selected>Choose a car\u2026</option>' + optHTML(DATA.cars);
  lineSel.innerHTML = '<option value="" selected>Choose a bespoke line\u2026</option>' + optHTML(DATA.lines);
  var carPrev = $('#packCarPrev'), linePrev = $('#packLinePrev');
  var carName = $('#packCarName'), lineName = $('#packLineName');
  var carPrice = $('#packCarPrice'), linePrice = $('#packLinePrice');
  var totalEl = $('#packTotal'), totalNote = $('#packTotalNote');
  var cta = $('#packCta');
  function setPrev(prevEl, it) {
    if (!prevEl) return;
    if (it && it.img) {
      prevEl.innerHTML = '<img src="' + it.img + '" alt="' + it.name.replace(/"/g, '') + '" loading="lazy">';
    } else if (it) {
      prevEl.innerHTML = '<div class="pp-none">Photo soon available</div>';
    } else {
      prevEl.innerHTML = '';
    }
  }
  function update() {
    var car = carSel.value === '' ? null : DATA.cars[parseInt(carSel.value, 10)];
    var line = lineSel.value === '' ? null : DATA.lines[parseInt(lineSel.value, 10)];
    setPrev(carPrev, car);
    setPrev(linePrev, line);
    if (carName) carName.textContent = car ? car.name : '\u2014';
    if (lineName) lineName.textContent = line ? line.name : '\u2014';
    if (carPrice) { carPrice.textContent = car ? 'Price on request' : '\u2014'; carPrice.className = 'pack-price pod'; }
    if (linePrice) { linePrice.textContent = line ? 'Price on request' : '\u2014'; linePrice.className = 'pack-price pod'; }
    var bothPicked = !!(car && line);
    if (totalEl) {
      if (bothPicked) {
        totalEl.textContent = 'Price on request';
        if (totalNote) totalNote.textContent = 'Every MANSORY build is priced on request \u2014 the exact price will be confirmed by MANSORY by email.';
      } else {
        totalEl.textContent = '\u2014';
        if (totalNote) totalNote.textContent = 'Choose a car and a bespoke line to compose your build.';
      }
    }
    if (cta) {
      if (bothPicked) {
        var subject = 'My MANSORY build: ' + car.name + ' + ' + line.name;
        var body = 'Hello MANSORY,\n\nI would like to build: ' + car.name + ' + ' + line.name
          + ' (Price on request).\n\nPlease send me the details and the price.'
          + '\n\nSent from the MANSORY concept showcase by VERTEX WEB.';
        cta.href = 'mailto:info@mansory.com?subject=' + encodeURIComponent(subject)
          + '&body=' + encodeURIComponent(body);
        cta.classList.remove('disabled');
        cta.removeAttribute('aria-disabled');
      } else {
        cta.href = 'mailto:info@mansory.com?subject=' + encodeURIComponent('My MANSORY build')
          + '&body=' + encodeURIComponent('Hello MANSORY,\n\nI would like to build a MANSORY car.');
        cta.classList.add('disabled');
        cta.setAttribute('aria-disabled', 'true');
      }
    }
    window.__packState = { car: car ? car.name : null, line: line ? line.name : null,
                           total: totalEl ? totalEl.textContent : null };
  }
  try {
    var stored = localStorage.getItem('mansory-pack-car');
    if (stored) {
      var ix = -1;
      DATA.cars.forEach(function (c, i) { if (c.name === stored) ix = i; });
      if (ix >= 0) carSel.value = String(ix);
      localStorage.removeItem('mansory-pack-car');
    }
  } catch (e) {}
  carSel.addEventListener('change', update);
  lineSel.addEventListener('change', update);
  update();
  window.__packReady = true;
})();
