// PharmaLiv 24 v2 — order tracker + chronic (monthly) renewal.
// FRONT-END ONLY, no backend: the real channel is WhatsApp. The tracker
// records what the TEAM actually confirmed in WhatsApp; it never invents
// a status and never advances on its own. DATA MINIMIZATION (Phase 1.5):
// the inquiry tracker stores ONLY zone / rx yes-no / stage / timestamps —
// never the medicine name or health notes. It auto-expires 7 days after
// creation. The chronic reminder stores medicine ONLY on explicit opt-in
// and auto-expires 30 days after the treatment end date (or save date).
// "User declared sent" is never labelled team-confirmed. No prices.
(function () {
  var C = window.CONFIG; if (!C) return;
  var ORDER_KEY = "pharmaliv_order_v2";
  var CHRONIC_KEY = "pharmaliv_chronic_v2";
  var STAGES = [
    { t: "في انتظار تأكيد الفريق", d: "أرسلت الاستفسار في واتساب — التأكيد يكون فقط بعد رد الفريق والتأكد من التوفر والوصفة وإمكانية التوصيل." },
    { t: "التحقق من التوفر", d: "التحقق المستقل من التوفر بعد استفسارك — بلا شراكة معلنة مع أي صيدلية حالياً." },
    { t: "التحضير", d: "الدواء كيتحضر في الصيدلية بعد تأكيد التوفر والوصفة." },
    { t: "في الطريق", d: "الموصّل في الطريق لعندك." },
    { t: "تم التوصيل", d: "استلمت طلبك — والدفع كان عند الاستلام." }
  ];
  // Label of the button that moves the order from stage i to stage i+1.
  // Every label names what the TEAM confirmed, so the user only taps it
  // after the team really said so in WhatsApp.
  var ADVANCE_LABELS = [
    "الفريق رد عليّ وبدأ التحقق من التوفر",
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
  var DAY = 86400000;
  function isExpired(o) { return !o || !o.expiresAt || Date.now() > new Date(o.expiresAt).getTime(); }
  function loadFresh(key) {
    var o = load(key); if (!o) return null;
    if (!o.expiresAt) { // legacy record: grant the documented window from its date, strip health fields
      var t = new Date(o.at || o.savedAt || Date.now()).getTime();
      o.expiresAt = new Date(t + (key === CHRONIC_KEY ? 30 : 7) * DAY).toISOString();
      if (key === ORDER_KEY) { delete o.medicine; delete o.notes; }
      save(key, o);
    }
    if (isExpired(o)) { clear(key); return null; }
    return o;
  }
  // Reliable deletion: remove EVERY pharmaliv_* key in local+session storage.
  function deleteAllLocalData() {
    var removed = 0;
    [window.localStorage, window.sessionStorage].forEach(function (store) {
      try {
        var keys = [];
        for (var i = 0; i < store.length; i++) { var k = store.key(i); if (k && k.indexOf("pharmaliv_") === 0) keys.push(k); }
        keys.forEach(function (k) { store.removeItem(k); removed++; });
      } catch (e) {}
    });
    return removed;
  }
  window.PharmaLivDeleteAllLocalData = deleteAllLocalData;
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
    var lines = ["السلام، أريد الاستفسار عن إعادة توصيل دواء في طنجة. أفهم أن هذه الرسالة استفسار وليست تأكيد طلب."];
    if (o.zone) lines.push("الحي: " + o.zone);
    lines.push("سأكتب اسم الدواء هنا في واتساب" + (o.rx === "yes" ? " وأرسل صورة الوصفة." : "."));
    return lines.join("\n");
  }
  function renderTracker() {
    if (!trackerBody) return;
    trackerBody.innerHTML = "";
    var o = loadFresh(ORDER_KEY);
    if (!o) {
      trackerBody.appendChild(el("p", "trk-empty",
        "ما عندك حتى طلب مسجّل في هاد الجهاز — عمّر النموذج أعلاه وأرسل طلبك في واتساب، وغادي يبان تتبعو هنا."));
      var a = el("a", "btn btn-wa", "اطلب دواءك الآن");
      a.href = "#order";
      trackerBody.appendChild(a);
      return;
    }
    var head = el("div", "trk-head");
    head.appendChild(el("strong", null, "استفسارك" + (o.ref ? " · مرجع محلي " + esc(o.ref) : "")));
    head.appendChild(el("span", "trk-meta",
      (o.zone ? "الحي: " + esc(o.zone) + " · " : "") + (o.pending ? "جهّزت الاستفسار " : "أرسلت الاستفسار ") + fmtTime(o.at)));
    trackerBody.appendChild(head);
    if (o.pending) {
      trackerBody.appendChild(el("p", "trk-note garde-expired-banner",
        "في انتظار الإرسال — لم يُرسل بعد. هاد الاستفسار مازال ما وصلش للفريق: أرسل الرسالة في واتساب أولاً، ومن بعد اضغط الزر أسفله. الرسالة وحدها ليست تأكيد طلب."));
      var sentBtn = el("button", "btn btn-wa", "أرسلت الرسالة في واتساب");
      sentBtn.type = "button";
      sentBtn.addEventListener("click", function () {
        if (!o.pending) return; sentBtn.disabled = true;
        o.pending = false; o.sentDeclaredAt = new Date().toISOString();
        save(ORDER_KEY, o); renderTracker();
      });
      trackerBody.appendChild(sentBtn);
    } else if (o.stage === 0) {
      trackerBody.appendChild(el("p", "trk-note garde-expired-banner",
        "أنت صرّحت أنك أرسلت الرسالة في واتساب — الفريق لم يؤكد بعد. هاد الحالة تصريح منك، ماشي تأكيد من الفريق ولا من خادم."));
    }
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
    if (!o.pending && o.stage < STAGES.length - 1) {
      var adv = el("button", "btn btn-dark", ADVANCE_LABELS[o.stage]);
      adv.type = "button";
      var expectedStage = o.stage;
      adv.addEventListener("click", function () {
        if (adv.disabled || o.stage !== expectedStage) return; adv.disabled = true;
        o.stage = Math.min(expectedStage + 1, STAGES.length - 1);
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
      window.open(waLink(orderSummary(o)), "_blank");
      o = { ref: o.ref, zone: o.zone, rx: o.rx, at: new Date().toISOString(),
            expiresAt: new Date(Date.now() + 7 * DAY).toISOString(), stage: 0, pending: true };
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
    var wipe = el("button", "btn btn-ghost", "حذف كل بياناتي المحلية");
    wipe.type = "button";
    wipe.addEventListener("click", function () {
      if (!window.confirm("غادي يتمسح تتبع الطلب وتذكير الوصفة الشهرية من هاد الجهاز نهائياً. متأكد؟")) return;
      var n = deleteAllLocalData();
      renderTracker(); if (typeof renderChronic === "function") renderChronic();
      window.alert("تم مسح " + n + " عنصر بيانات محلية من هاد الجهاز.");
    });
    actions.appendChild(wipe);
    trackerBody.appendChild(actions);
  }

  function collectOrder() {
    var f = document.getElementById("orderForm");
    if (!f) return null;
    var rx = f.querySelector('input[name="rx"]:checked');
    var hasMedicine = !!(f.medicine.value || "").trim();
    if (!hasMedicine && (!rx || rx.value !== "yes")) return null;
    return {
      ref: "PL-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      zone: f.zone.value || "",
      rx: rx ? rx.value : "",
      at: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * DAY).toISOString(),
      stage: 0,
      pending: true // user has not declared sending yet; team has confirmed nothing
    };
  }
  function saveOrderIfNew() {
    var o = collectOrder();
    if (!o || !o.zone || !o.rx) return; // invalid/incomplete inquiry: nothing to track
    var prev = loadFresh(ORDER_KEY);
    if (prev && prev.zone === o.zone && prev.rx === o.rx &&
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
        if (t && loadFresh(ORDER_KEY)) t.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 400);
    });
    var preview = document.getElementById("waPreview");
    if (preview) preview.addEventListener("click", saveOrderIfNew);
  }
  loadFresh(ORDER_KEY); loadFresh(CHRONIC_KEY); // enforce expiry on every page load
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
    var c = loadFresh(CHRONIC_KEY);
    if (!c) {
      cBody.appendChild(el("p", "trk-empty",
        "ما عندك حتى وصفة شهرية مسجلة في هاد الجهاز — عمّر النموذج أعلاه باش نسجّلو ليك التذكير."));
      return;
    }
    var left = daysLeft(c.renewDate);
    var card = el("div", "trk-head");
    card.appendChild(el("strong", null, c.medicine ? "وصفتك الشهرية: " + esc(c.medicine) : "تذكير وصفتك الشهرية (بلا اسم دواء محفوظ)"));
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
      var lines = ["السلام، أريد الاستفسار عن تجديد طلبي الشهري في طنجة. أفهم أن هذه الرسالة استفسار وليست تأكيد طلب."];
      if (c.medicine) lines.push("الدواء: " + c.medicine); else lines.push("سأكتب اسم الدواء هنا في واتساب.");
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
      var optIn = document.getElementById("c-store-med");
      var renew = cForm.renewDate.value || "";
      var base = renew ? new Date(renew + "T12:00:00").getTime() : Date.now();
      save(CHRONIC_KEY, {
        medicine: (optIn && optIn.checked) ? (cForm.medicine.value || "").trim() : "",
        zone: cForm.zone.value || "",
        renewDate: renew,
        rx: rx ? rx.value : "",
        savedAt: new Date().toISOString(),
        expiresAt: new Date(base + 30 * DAY).toISOString()
      });
      renderChronic();
      if (cBody) cBody.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }
  renderChronic();
})();
