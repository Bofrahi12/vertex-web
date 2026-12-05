// PharmaLiv 24 v2 — order tracker + chronic (monthly) renewal.
// FRONT-END ONLY, no backend: the real channel is WhatsApp. The tracker
// records what the TEAM actually confirmed in WhatsApp; it never invents
// a status and never advances on its own. All data stays on the device
// (localStorage) — nothing is sent anywhere except the WhatsApp message
// the user chooses to send. No prices anywhere.
(function () {
  var C = window.CONFIG; if (!C) return;
  var ORDER_KEY = "pharmaliv_order_v2";
  var CHRONIC_KEY = "pharmaliv_chronic_v2";
  var STAGES = [
    { t: "تم الاستلام", d: "رسالتك وصلاتنا في واتساب." },
    { t: "التحقق من التوفر", d: "الفريق كيتحقق من التوفر عند صيدلية الحراسة وكيأكد معك في واتساب." },
    { t: "التحضير", d: "الدواء كيتحضر في الصيدلية بعد تأكيد التوفر والوصفة." },
    { t: "في الطريق", d: "الموصّل في الطريق لعندك." },
    { t: "تم التوصيل", d: "استلمت طلبك — والدفع كان عند الاستلام." }
  ];
  // Label of the button that moves the order from stage i to stage i+1.
  // Every label names what the TEAM confirmed, so the user only taps it
  // after the team really said so in WhatsApp.
  var ADVANCE_LABELS = [
    "الفريق بدأ التحقق من التوفر",
    "الفريق أكد أن الدواء متوفر — بدأ التحضير",
    "الموصّل في الطريق لعندي",
    "استلمت الطلب"
  ];

  function waLink(msg) {
    return "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(msg);
  }
  function load(key) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }
    catch (e) { return null; }
  }
  function save(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { /* private mode: tracker just won't persist */ }
  }
  function clear(key) { try { localStorage.removeItem(key); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s); }
  function fmtTime(iso) {
    try {
      return new Date(iso).toLocaleString("ar-MA", {
        timeZone: "Africa/Casablanca",
        day: "numeric", month: "long", hour: "2-digit", minute: "2-digit"
      });
    } catch (e) { return iso; }
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  // ---------------- order tracker (homepage) ----------------
  var trackerBody = document.getElementById("trackerBody");
  function orderSummary(o) {
    var lines = ["السلام، أريد طلب توصيل دواء في طنجة."];
    if (o.medicine) lines.push("الدواء: " + o.medicine);
    if (o.zone) lines.push("الحي: " + o.zone);
    if (o.notes) lines.push("ملاحظات: " + o.notes);
    lines.push(o.rx === "yes"
      ? "عندي وصفة طبية — سأرسل صورتها هنا في واتساب."
      : "هذا الدواء لا يحتاج وصفة طبية.");
    return lines.join("\n");
  }
  function renderTracker() {
    if (!trackerBody) return;
    trackerBody.innerHTML = "";
    var o = load(ORDER_KEY);
    if (!o) {
      trackerBody.appendChild(el("p", "trk-empty",
        "ما عندك حتى طلب مسجّل في هاد الجهاز — عمّر النموذج أعلاه وأرسل طلبك في واتساب، وغادي يبان تتبعو هنا."));
      var a = el("a", "btn btn-wa", "اطلب دواءك الآن");
      a.href = "#order";
      trackerBody.appendChild(a);
      return;
    }
    var head = el("div", "trk-head");
    head.appendChild(el("strong", null, "طلبك: " + esc(o.medicine || "دواء")));
    head.appendChild(el("span", "trk-meta",
      (o.zone ? "الحي: " + esc(o.zone) + " · " : "") + "أُرسل " + fmtTime(o.at)));
    trackerBody.appendChild(head);
    var ol = el("ol", "trk-steps");
    STAGES.forEach(function (s, i) {
      var li = el("li", "trk-step " + (i < o.stage ? "done" : i === o.stage ? "now" : "todo"));
      li.appendChild(el("span", "trk-dot", i < o.stage ? "✓" : String(i + 1)));
      var tx = el("div", "trk-txt");
      tx.appendChild(el("strong", null, s.t));
      tx.appendChild(el("span", null, s.d));
      li.appendChild(tx);
      ol.appendChild(li);
    });
    trackerBody.appendChild(ol);
    trackerBody.appendChild(el("p", "trk-note",
      "هاد التتبع كيسجّل غير شنو أكد ليك الفريق فعلاً في واتساب — الحالة ما كتتبدلش بوحدها. إلا الفريق ما أكدش شي مرحلة، خليها كما هي وسولو في واتساب."));
    var actions = el("div", "trk-actions");
    if (o.stage < STAGES.length - 1) {
      var adv = el("button", "btn btn-dark", ADVANCE_LABELS[o.stage]);
      adv.type = "button";
      adv.addEventListener("click", function () {
        o.stage = Math.min(o.stage + 1, STAGES.length - 1);
        save(ORDER_KEY, o);
        renderTracker();
      });
      actions.appendChild(adv);
    } else {
      actions.appendChild(el("p", "trk-done-msg", "وصل طلبك — بالشفاء. إلا بغيتي تعاود نفس الطلب، ضغطة وحدة كافية."));
    }
    var re = el("button", "btn btn-wa", "أعد نفس الطلب");
    re.type = "button";
    re.addEventListener("click", function () {
      var lines = orderSummary(o).split("\n");
      lines[0] = "السلام، أريد إعادة طلب توصيل دواء في طنجة.";
      window.open(waLink(lines.join("\n")), "_blank");
      o = { medicine: o.medicine, zone: o.zone, notes: o.notes, rx: o.rx, at: new Date().toISOString(), stage: 0 };
      save(ORDER_KEY, o);
      renderTracker();
    });
    actions.appendChild(re);
    var fresh = el("button", "btn btn-ghost", "طلب جديد");
    fresh.type = "button";
    fresh.addEventListener("click", function () {
      clear(ORDER_KEY);
      renderTracker();
      var f = document.getElementById("order");
      if (f) f.scrollIntoView({ behavior: "smooth" });
    });
    actions.appendChild(fresh);
    trackerBody.appendChild(actions);
  }

  function collectOrder() {
    var f = document.getElementById("orderForm");
    if (!f) return null;
    var rx = f.querySelector('input[name="rx"]:checked');
    return {
      medicine: (f.medicine.value || "").trim(),
      notes: (f.notes.value || "").trim(),
      zone: f.zone.value || "",
      rx: rx ? rx.value : "no",
      at: new Date().toISOString(),
      stage: 0
    };
  }
  function saveOrderIfNew() {
    var o = collectOrder();
    if (!o || !o.medicine) return; // empty form: nothing to track
    var prev = load(ORDER_KEY);
    if (prev && prev.medicine === o.medicine && prev.zone === o.zone &&
        (Date.now() - new Date(prev.at).getTime()) < 120000) return; // same send, don't duplicate
    save(ORDER_KEY, o);
    renderTracker();
  }
  var form = document.getElementById("orderForm");
  if (form) {
    form.addEventListener("submit", function () {
      saveOrderIfNew();
      // let app.js open WhatsApp; then show the tracker to the user
      setTimeout(function () {
        var t = document.getElementById("tracker");
        if (t && load(ORDER_KEY)) t.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 400);
    });
    var preview = document.getElementById("waPreview");
    if (preview) preview.addEventListener("click", saveOrderIfNew);
  }
  renderTracker();

  // ---------------- chronic / monthly renewal ----------------
  var cForm = document.getElementById("chronicForm");
  var cBody = document.getElementById("chronicBody");
  function daysLeft(dateStr) {
    if (!dateStr) return null;
    var d = new Date(dateStr + "T12:00:00");
    if (isNaN(d.getTime())) return null;
    var today = new Date(); today.setHours(0, 0, 0, 0);
    return Math.ceil((d.getTime() - today.getTime()) / 86400000);
  }
  function renderChronic() {
    if (!cBody) return;
    cBody.innerHTML = "";
    var c = load(CHRONIC_KEY);
    if (!c) {
      cBody.appendChild(el("p", "trk-empty",
        "ما عندك حتى وصفة شهرية مسجلة في هاد الجهاز — عمّر النموذج أعلاه باش نسجّلو ليك التذكير."));
      return;
    }
    var left = daysLeft(c.renewDate);
    var card = el("div", "trk-head");
    card.appendChild(el("strong", null, "وصفتك الشهرية: " + esc(c.medicine || "دواء")));
    card.appendChild(el("span", "trk-meta",
      (c.zone ? "الحي: " + esc(c.zone) + " · " : "") +
      (c.renewDate ? "تاريخ انتهاء العلاج: " + esc(c.renewDate) : "")));
    cBody.appendChild(card);
    var msg;
    if (left == null) msg = "حدّد تاريخ انتهاء العلاج باش نعرض ليك شحال باقي.";
    else if (left < 0) msg = "العلاج سالى — ما توقفش العلاج من راسك وما تضاعفش الجرعة: تواصل مع الطبيب أو الصيدلي قبل أي قرار.";
    else if (left === 0) msg = "اليوم آخر نهار — جدّد الوصفة عند الطبيب، وما تستناش حتى تسالي العلبة.";
    else if (left <= 7) msg = "باقي " + left + (left === 1 ? " نهار واحد" : " أيام") + " — جدّد الوصفة عند الطبيب هاد الأسبوع.";
    else msg = "باقي " + left + " نهار — مازال عندك الوقت، والتذكير غادي يبان ليك ملي يقرب الأجل.";
    cBody.appendChild(el("p", "trk-note", msg));
    var actions = el("div", "trk-actions");
    var re = el("button", "btn btn-wa", "أعد الطلب بضغطة واحدة");
    re.type = "button";
    re.addEventListener("click", function () {
      var lines = ["السلام، أريد تجديد طلبي الشهري في طنجة."];
      if (c.medicine) lines.push("الدواء: " + c.medicine);
      if (c.zone) lines.push("الحي: " + c.zone);
      lines.push("الوصفة صالحة — سأرسل صورتها هنا في واتساب.");
      window.open(waLink(lines.join("\n")), "_blank");
    });
    actions.appendChild(re);
    var del = el("button", "btn btn-ghost", "حذف التذكير");
    del.type = "button";
    del.addEventListener("click", function () { clear(CHRONIC_KEY); renderChronic(); });
    actions.appendChild(del);
    cBody.appendChild(actions);
    cBody.appendChild(el("p", "trk-note",
      "التذكير كيتسجل غير في جهازك. تجديد الوصفة نفسها خدمة الطبيب المعالج — وحنا كنتحققو من التوفر وكنوصلو مقابل وصفة صالحة."));
  }
  if (cForm) {
    cForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var rx = cForm.querySelector('input[name="crx"]:checked');
      save(CHRONIC_KEY, {
        medicine: (cForm.medicine.value || "").trim(),
        zone: cForm.zone.value || "",
        renewDate: cForm.renewDate.value || "",
        rx: rx ? rx.value : "yes",
        savedAt: new Date().toISOString()
      });
      renderChronic();
      if (cBody) cBody.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }
  renderChronic();
})();
