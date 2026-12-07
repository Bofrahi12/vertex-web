(function () {
  var PACK = window.ADIL_PACK;
  if (!PACK) return;
  var jobSel = document.getElementById('packJob');
  var treatSel = document.getElementById('packTreat');
  var prevJob = document.getElementById('packPrevJob');
  var prevTreat = document.getElementById('packPrevTreat');
  var jobName = document.getElementById('packJobName');
  var treatName = document.getElementById('packTreatName');
  var jobPrice = document.getElementById('packJobPrice');
  var treatPrice = document.getElementById('packTreatPrice');
  var totalEl = document.getElementById('packTotal');
  if (!jobSel || !treatSel) return;
  PACK.jobs.forEach(function (j) { var o = document.createElement('option'); o.value = j.name; o.textContent = j.name; jobSel.appendChild(o); });
  PACK.treats.forEach(function (t) { var o = document.createElement('option'); o.value = t.name; o.textContent = t.name; treatSel.appendChild(o); });
  function setPrev(el, img, name, price) {
    if (!el) return;
    if (img) { el.innerHTML = '<img src="' + img + '" alt="">'; }
    else { el.innerHTML = '<div class="pp-none">Photo bientôt disponible</div>'; }
    if (name) name.textContent = name;
    if (price) price.textContent = price;
  }
  function sync() {
    var j = null, t = null;
    PACK.jobs.forEach(function (x) { if (x.name === jobSel.value) j = x; });
    PACK.treats.forEach(function (x) { if (x.name === treatSel.value) t = x; });
    if (j) setPrev(prevJob, j.img, j.name, 'Sur devis');
    else setPrev(prevJob, null, 'Choisir une réalisation', '—');
    if (t) setPrev(prevTreat, t.img, t.name, 'Sur devis');
    else setPrev(prevTreat, null, 'Choisir une prestation', '—');
    if (jobName) jobName.textContent = j ? j.name : '—';
    if (treatName) treatName.textContent = t ? t.name : '—';
    if (jobPrice) jobPrice.textContent = j ? 'Sur devis' : '—';
    if (treatPrice) treatPrice.textContent = t ? 'Sur devis' : '—';
    if (totalEl) totalEl.textContent = (j || t) ? 'Sur devis' : '—';
  }
  jobSel.addEventListener('change', sync);
  treatSel.addEventListener('change', sync);
  try {
    var saved = localStorage.getItem('adil-pack-job');
    if (saved) {
      PACK.jobs.forEach(function (x) { if (x.name === saved) jobSel.value = x.name; });
    }
  } catch (e) {}
  sync();
})();
