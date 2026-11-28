/* ==========================================================================
   HELPFY — IDENTITY MOTION  (additive; safe to remove)
   --------------------------------------------------------------------------
   Premium-archetype motion: one orchestrated entrance, reveal-on-scroll for
   inner tiles, and a pointer sheen/tilt on the service tiles. Degrades
   silently — with no JS the page is fully visible and static.
   ========================================================================== */
(function () {
  "use strict";

  var reduce = false, fine = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) {}
  try { fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches; } catch (_) {}

  /* inner tiles that get a reveal as they enter the viewport */
  var REVEAL = ".ecard, .estat-cell, .pt-lcard, .offer-card, .exr-card, .trk-card, .aime-launch";

  var io = null;
  try {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.remove("idn-hidden");
          en.target.classList.add("idn-in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
  } catch (_) { io = null; }

  function show(el) { el.classList.remove("idn-hidden"); el.classList.add("idn-in"); }

  function prepReveal() {
    if (reduce) return;
    var vh = window.innerHeight || 800;
    [].forEach.call(document.querySelectorAll(REVEAL), function (el) {
      if (el.dataset.idnR) return;
      var r = el.getBoundingClientRect();
      if (r.height === 0) return;           /* not laid out yet — tag on first visit */
      el.dataset.idnR = "1";
      if (r.top > vh * 0.9) {
        el.classList.add("idn-hidden");
        if (io) io.observe(el); else show(el);
      } else {
        show(el);
      }
    });
  }

  function bindTilt() {
    if (reduce || !fine) return;
    [].forEach.call(document.querySelectorAll(".svc-card"), function (card) {
      if (card.dataset.idnT) return;
      card.dataset.idnT = "1";
      var r = null;
      card.addEventListener("pointerenter", function () { r = card.getBoundingClientRect(); });
      card.addEventListener("pointermove", function (e) {
        if (!r) r = card.getBoundingClientRect();
        var x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        var y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        card.style.transform = "translateY(-6px) perspective(900px) rotateX(" +
          ((0.5 - y) * 7).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 7).toFixed(2) + "deg)";
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }

  /* The app owns its own staged entrance (motion.css `.enter-seq`); we only add
     reveal + pointer motion on top so the two never fight. */

  /* safety sweep: catches tiles skipped by a long jump-scroll */
  var ticking = false;
  function sweep() {
    ticking = false;
    var vh = window.innerHeight || 800;
    [].forEach.call(document.querySelectorAll(".idn-hidden"), function (el) {
      var r = el.getBoundingClientRect();
      if (r.height && r.top < vh * 0.95) {
        if (io) io.unobserve(el);
        show(el);
      }
    });
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(sweep);
  }

  function refresh() { prepReveal(); bindTilt(); }

  function observeScreens() {
    var screens = document.getElementById("screens");
    if (!screens || !window.MutationObserver) return;
    var t = 0;
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var tr = muts[i].target;
        if (tr && tr.classList && tr.classList.contains("screen")) {
          clearTimeout(t);
          t = setTimeout(refresh, 60);
          return;
        }
      }
    }).observe(screens, { attributes: true, attributeFilter: ["class"], subtree: true });
  }

  function boot() {
    refresh();
    observeScreens();
    setTimeout(refresh, 400);
    window.addEventListener("load", refresh);
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
