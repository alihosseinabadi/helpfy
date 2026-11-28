/* ============================================================================
   e5.js — OPTIONAL real embeddings for Helpfy
   ----------------------------------------------------------------------------
   semantic.js ships a zero-download encoder (IDF-weighted hashed n-grams) so
   the app works offline in a single file. This file is the upgrade path: it
   loads multilingual-E5-small in the browser and swaps the dense channel for
   real 384-d embeddings, keeping BM25, the concept prior and the fusion weights
   exactly as they are.

   It is OFF by default. Enable it by uncommenting this line in index.html:

       <script src="e5.js?v=1"></script>

   Cost / behaviour
   - first load downloads the quantised model (~30 MB) from the jsDelivr CDN
     and the browser caches it; later loads are local
   - no network, no problem: the script times out after 20 s and the hashed
     encoder stays in place — the assistant is never blocked
   - E5 needs its prefixes: "query: " for questions, "passage: " for documents
   - everything here is optional; deleting this file changes nothing
   ========================================================================== */
(function (global) {
  "use strict";

  var CDN = "https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2";
  var MODEL = "Xenova/multilingual-e5-small";
  var TIMEOUT_MS = 20000;

  if (!global.Sem || typeof global.Sem.setEncoder !== "function") return;

  /* tell the app a real encoder is on its way, so a query asked right now can
     wait a moment for it instead of ranking with the fallback vectors */
  global.Sem.pending(true);

  var settled = false;
  function fallback(why) {
    if (settled) return;
    settled = true;
    global.Sem.pending(false);
    try { console.warn("[e5] keeping the hashed encoder —", why); } catch (_) {}
  }

  var timer = setTimeout(function () { fallback("model load timed out"); }, TIMEOUT_MS);

  function toVecs(tensor, n) {
    var dim = tensor.dims[tensor.dims.length - 1];
    var data = tensor.data;
    var out = [];
    for (var i = 0; i < n; i++) out.push(data.subarray(i * dim, (i + 1) * dim));
    return out;
  }

  (async function boot() {
    var lib = await import(CDN);
    var pipeline = lib.pipeline;
    var env = lib.env;
    if (env) {
      env.allowLocalModels = false;   // browser only: CDN + cache
      env.useBrowserCache = true;
    }

    var extract = await pipeline("feature-extraction", MODEL, { quantized: true });
    clearTimeout(timer);
    if (settled) return;
    settled = true;

    /* one call per batch; semantic.js asks for kind "doc" while indexing and
       "query" for the question, which is exactly the E5 prefix contract */
    global.Sem.setEncoder(async function (texts, kind) {
      var pre = kind === "query" ? "query: " : "passage: ";
      var input = texts.map(function (s) { return pre + String(s == null ? "" : s); });
      var tensor = await extract(input, { pooling: "mean", normalize: true });
      return toVecs(tensor, input.length);
    }, "e5-small");

    try { console.info("[e5] multilingual-e5-small ready — dense channel is now a real model"); } catch (_) {}
  })().catch(function (e) {
    clearTimeout(timer);
    fallback(e && e.message ? e.message : String(e));
  });
})(typeof window !== "undefined" ? window : this);
