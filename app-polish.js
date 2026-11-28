/* ==========================================================================
   HELPFY — APP POLISH (behaviour glue)
   --------------------------------------------------------------------------
   Purely additive: renders the home trust strip (self-contained i18n, so the
   main LANGS table is untouched) and elevates the topbar on scroll.
   Safe to remove: the app works without it.
   ========================================================================== */
(function () {
  "use strict";

  var STATS = {
    en: { apps: "mini-apps", rates: "Live rates", on: "support" },
    ru: { apps: "\u043c\u0438\u043d\u0438-\u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u044f", rates: "\u041a\u0443\u0440\u0441\u044b \u043e\u043d\u043b\u0430\u0439\u043d", on: "\u043f\u043e\u0434\u0434\u0435\u0440\u0436\u043a\u0430" },
    fa: { apps: "\u0645\u06cc\u0646\u06cc\u200c\u0627\u067e\u200c\u0647\u0627", rates: "\u0646\u0631\u062e \u0632\u0646\u062f\u0647", on: "\u067e\u0634\u062a\u06cc\u0628\u0627\u0646\u06cc" }
  };

  var ICON =
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
    '<rect x="3.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.8"/>' +
    '<rect x="13.5" y="3.5" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.8"/>' +
    '<rect x="3.5" y="13.5" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.8"/>' +
    '<rect x="13.5" y="13.5" width="7" height="7" rx="2" stroke="currentColor" stroke-width="1.8"/>' +
    "</svg>";

  function lang() {
    var l = document.documentElement.lang || "en";
    return STATS[l] ? l : "en";
  }

  function renderStats() {
    var host = document.getElementById("hero-stats");
    if (!host) return;
    var d = STATS[lang()];
    host.innerHTML =
      '<span class="hero-stat"><b>4</b> ' + d.apps + "</span>" +
      '<span class="hero-stat"><i class="hs-live"></i> ' + d.rates + "</span>" +
      '<span class="hero-stat"><b>24/7</b> ' + d.on + "</span>";
  }

  function onScroll() {
    var tb = document.querySelector(".topbar");
    if (tb) tb.classList.toggle("scrolled", (window.scrollY || 0) > 6);
  }

  function boot() {
    renderStats();
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    try {
      new MutationObserver(renderStats).observe(document.documentElement, {
        attributes: true, attributeFilter: ["lang"]
      });
    } catch (_) {}
    document.body.classList.add("pl-ready");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
