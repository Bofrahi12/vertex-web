// PharmaLiv — garde list expiry guard.
// The duty list is static HTML with a machine-readable window
// (data-garde-start / data-garde-end, ISO with +01:00 Africa/Casablanca).
// Outside that window the list must NEVER be presented as "today":
// verified-today badges are removed, today labels are replaced, cards are
// marked expired/historical, and a contact-to-confirm banner is shown.
// No replacement pharmacy is ever fabricated.
(function () {
  "use strict";
  function gardeState(nowMs, startMs, endMs) {
    if (isNaN(startMs) || isNaN(endMs)) return "unknown";
    if (nowMs < startMs) return "before";
    if (nowMs < endMs) return "current";
    return "expired";
  }
  // QA override (?gardeNow=ISO) is HARD-GATED to localhost / file:// only.
  // On any real host (production included) the parameter is ignored, so a
  // shared link can never alter the displayed duty state.
  function nowMs() {
    try {
      var host = window.location.hostname;
      var local = window.location.protocol === "file:" || host === "localhost" ||
                  host === "127.0.0.1" || host === "[::1]" || host === "";
      if (local) {
        var q = new URLSearchParams(window.location.search).get("gardeNow");
        if (q) { var t = Date.parse(q); if (!isNaN(t)) return t; }
      }
    } catch (e) {}
    return Date.now(); // absolute instant; window attrs carry ISO offset (Africa/Casablanca)
  }
  var BANNER = "هذه القائمة منتهية — تواصل معنا في واتساب للتأكد من صيدلية الحراسة الحالية. " +
    "Liste expirée — contactez-nous sur WhatsApp pour confirmer la pharmacie de garde actuelle.";
  function expire(root) {
    root.setAttribute("data-garde-state", "expired");
    root.querySelectorAll(".garde-verif").forEach(function (n) { n.remove(); });
    root.querySelectorAll(".garde-card, .garde-badge").forEach(function (n) {
      n.classList.add("garde-expired");
    });
    // Replace today labels inside this root only (historical date stays visible).
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node;
    while ((node = walker.nextNode())) {
      node.nodeValue = node.nodeValue
        .replace(/✓\s*vérifié aujourd'hui[^·]*/gi, "")
        .replace(/صيدليات الحراسة اليوم/g, "صيدليات الحراسة (قائمة منتهية)")
        .replace(/Pharmacies de garde aujourd'hui/g, "Pharmacies de garde (liste expirée)")
        .replace(/Aujourd'hui à Tanger/g, "Liste expirée à Tanger")
        .replace(/اليوم · Aujourd'hui/g, "قائمة منتهية · Liste expirée")
        .replace(/✓\s*vérifié le [^.<]*/gi, "(liste expirée)")
        .replace(/Aujourd'hui\s*:/g, "Liste expirée :")
        .replace(/اليوم [^:<>]{0,40}:/g, "قائمة منتهية:");
    }
    var banner = document.createElement("p");
    banner.className = "garde-expired-banner";
    banner.setAttribute("role", "alert");
    banner.textContent = BANNER;
    root.insertBefore(banner, root.firstChild);
  }
  function run() {
    var now = nowMs();
    document.querySelectorAll("[data-garde-start],[data-garde-end],.garde-today:not([data-garde-start])").forEach(function (root) {
      var state = gardeState(now, Date.parse(root.getAttribute("data-garde-start")),
                             Date.parse(root.getAttribute("data-garde-end")));
      if (state === "current") { root.setAttribute("data-garde-state", "current"); return; }
      expire(root); // before / expired / unknown: never present as today
      document.title = document.title.replace(/aujourd'hui/gi, "(liste expirée)")
                                     .replace(/اليوم/g, "(قائمة منتهية)");
      document.querySelectorAll("h1").forEach(function (h) {
        h.textContent = h.textContent.replace(/اليوم/g, "(قائمة منتهية)");
      });
    });
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = { gardeState: gardeState };
  }
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
    else run();
  }
})();
