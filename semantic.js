/* ============================================================================
   semantic.js — HYBRID RETRIEVAL for Helpfy (EN · RU · FA)
   ----------------------------------------------------------------------------
   No generation. Retrieval only. Three signals, one ranked list:

     1. BM25  — lexical, field-weighted (title 3× · keys 2.6× · body 1×),
                k1 = 1.3, b = 0.72, IDF from the corpus itself.
     2. Cosine — dense embeddings, L2-normalised, IDF-weighted features.
                Default encoder is a zero-download signed-hash n-gram encoder.
                Sem.setEncoder(fn) swaps in a real model (E5) at runtime —
                see e5.js: multilingual-e5-small, query:/passage: prefixes.
     3. Concepts — a small cross-language prior (квартира ≡ apartment ≡ آپارتمان)
                so a Persian query can rank an English passage with no shared
                tokens at all.

   Fusion is a calibrated weighted sum (not a raw score add), each signal
   squashed to 0..1 first, so a huge BM25 hit cannot drown a dense match.

   Analyzers: per-language normalisation (Arabic/Persian variants, ZWNJ,
   Persian digits, diacritics) + light stemmers for EN / RU / FA + stopwords.
   ========================================================================== */
(function (global) {
  "use strict";

  var DIM = 512;
  var K1 = 1.3, B = 0.72;
  var W_WORD = 1.0, W_TRI = 0.5, W_QUAD = 0.26;

  /* pluggable dense encoder: fn(arrayOfTexts, kind) -> arrayOfFloat32Array
     kind is "query" or "doc", so E5 can add its "query: " / "passage: " prefix. */
  var ENC = null;
  var ENC_NAME = "hash-ngram";

  /* ---------- 1. normalisation ---------- */

  var AR_MAP = {
    "\u064a": "\u06cc", "\u0643": "\u06a9", "\u0629": "\u0647",
    "\u0623": "\u0627", "\u0625": "\u0627", "\u0622": "\u0627",
    "\u0624": "\u0648", "\u0626": "\u06cc", "\u06c0": "\u0647"
  };
  var ZW = /[\u200b-\u200f\u061c\u0640\u0610-\u061a\ufe70-\ufeff\u00ad\u202a-\u202e]/g;
  var PUNCT = /[.,!?;:()[\]{}"'`«»„“”‘’\-–—_/\\|<>@#$%^&*+=~،؛؟٪]/g;

  function fold(s) {
    s = String(s == null ? "" : s).toLowerCase();
    if (s.normalize) { try { s = s.normalize("NFKC"); } catch (_) {} }
    s = s.replace(ZW, "").replace(PUNCT, " ");
    s = s.replace(/[\u064a\u0643\u0629\u0623\u0625\u0622\u0624\u0626\u06c0]/g, function (c) { return AR_MAP[c] || c; });
    s = s.replace(/[\u064b-\u065f\u0670]/g, "");                                                // harakat
    s = s.replace(/[\u06f0-\u06f9]/g, function (c) { return String(c.charCodeAt(0) - 0x06f0); }); // ۰-۹
    s = s.replace(/[\u0660-\u0669]/g, function (c) { return String(c.charCodeAt(0) - 0x0660); }); // ٠-٩
    return s.replace(/\s+/g, " ").trim();
  }

  /* ---------- 2. light stemmers ---------- */

  var RU_SUF = [
    "иями", "ями", "ами", "ов", "ев", "ий", "ый", "ой", "ая", "яя", "ое", "ее", "ые", "ие",
    "ому", "ему", "ого", "его", "ыми", "ими", "ах", "ях", "ам", "ям", "ем", "ом", "ую", "юю",
    "ы", "и", "а", "я", "о", "е", "у", "ю"
  ];
  function stemRu(w) {
    if (w.length < 5) return w;
    for (var i = 0; i < RU_SUF.length; i++) {
      var s = RU_SUF[i];
      if (w.length - s.length >= 4 && w.slice(-s.length) === s) return w.slice(0, -s.length);
    }
    return w;
  }

  var FA_SUF = ["هایی", "های", "ها", "ترین", "تر", "مان", "تان", "شان", "ام", "ات", "اش", "ین", "ان"];
  var FA_PRE = ["نمی", "می", "بی"];
  function stemFa(w) {
    if (w.length < 4) return w;
    for (var p = 0; p < FA_PRE.length; p++) {
      var pre = FA_PRE[p];
      if (w.length - pre.length >= 3 && w.indexOf(pre) === 0) { w = w.slice(pre.length); break; }
    }
    for (var i = 0; i < FA_SUF.length; i++) {
      var s = FA_SUF[i];
      if (w.length - s.length >= 3 && w.slice(-s.length) === s) return w.slice(0, -s.length);
    }
    return w;
  }

  function stemEn(w) {
    if (w.length < 4) return w;
    if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + "y";
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 5 && /ied$/.test(w)) return w.slice(0, -3) + "y";
    if (w.length > 4 && /ed$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w) && !/us$/.test(w)) return w.slice(0, -1);
    return w;
  }

  function stem(w) {
    if (/[\u0600-\u06ff]/.test(w)) return stemFa(w);
    if (/[\u0400-\u04ff]/.test(w)) return stemRu(w);
    return stemEn(w);
  }

  var STOP = {};
  (" the a an and or of to in on for with at by from is are was were be been it this that these those " +
    " i you he she we they my your his her our their me us them do does did can could would should will " +
    " what which who whom how when where why there here about into over under more most very just also " +
    " need want find looking please thanks hello hi ok okay yes no not " +
    " и в во не на с со что как это для по из от до или но а же бы ли у о об при над под за без " +
    " кто где когда почему какой какие сколько мне мой моя мои твой наш ваш нужно хочу можно есть " +
    " و در به از که این آن را با برای یا اما اگر چه چی کجا کی چطور چرا من تو او ما شما آنها " +
    " است هست بود شد می یک هم نه بله لطفا سلام").split(/\s+/).forEach(function (w) { if (w) STOP[w] = 1; });

  /* ---------- 3. cross-language glossary ----------
     Bridges a RU/FA word to its English concept, so the same text produces a
     comparable vector in every language (English is the pivot vocabulary). */

  var XMAP = [
    ["квартир", "apartment"], ["комнат", "room"], ["жил", "housing"], ["аренд", "rent"],
    ["сосед", "roommate"], ["подселен", "roommate"], ["метро", "metro"], ["москв", "moscow"],
    ["недорог", "cheap"], ["дешев", "cheap"], ["бюджет", "budget"], ["тих", "quiet"],
    ["спокой", "quiet"], ["мебел", "furnished"], ["животн", "pet"], ["собак", "pet"], ["кошк", "pet"],
    ["этаж", "floor"], ["центр", "center"], ["документ", "document"], ["работ", "work"],
    ["اتاق", "room"], ["خانه", "housing"], ["خون", "housing"], ["اپارتمان", "apartment"],
    ["اجاره", "rent"], ["همخانه", "roommate"], ["مترو", "metro"], ["مسکو", "moscow"],
    ["ارزون", "cheap"], ["ارزان", "cheap"], ["بودجه", "budget"], ["ساکت", "quiet"],
    ["ارام", "quiet"], ["مبله", "furnished"], ["حیوان", "pet"], ["سگ", "pet"], ["گربه", "pet"],
    ["طبقه", "floor"], ["مرکز", "center"], ["مدرک", "document"], ["کار", "work"],
    /* visa + work */
    ["виз", "visa"], ["приглаш", "invitation"], ["паспорт", "passport"],
    ["ویز", "visa"], ["دعوت", "invitation"], ["پاسپورت", "passport"], ["اجازه", "permit"],
    ["разрешен", "permit"], ["миграц", "migration"], ["شغل", "work"], ["مهاجرت", "migration"],
    /* money */
    ["обмен", "exchange"], ["курс", "rate"], ["доллар", "dollar"],
    ["рубл", "ruble"], ["томан", "toman"], ["евро", "euro"], ["деньг", "money"],
    ["перевод", "transfer"], ["перевест", "transfer"], ["валю", "currency"],
    ["ارز", "exchange"], ["نرخ", "rate"], ["دلار", "dollar"], ["روبل", "ruble"],
    ["تومان", "toman"], ["یورو", "euro"], ["پول", "money"], ["انتقال", "transfer"],
    ["تبدیل", "exchange"], ["صرافی", "exchange"],
    /* study */
    ["студент", "student"], ["студен", "student"], ["универ", "university"], ["учеб", "study"],
    ["урок", "lesson"], ["обучен", "learning"], ["переобуч", "overfitting"],
    ["градиент", "gradient"], ["нейросет", "neural"], ["нейрон", "neural"], ["машин", "machine"],
    ["медицин", "medicine"], ["врач", "doctor"], ["доктор", "doctor"], ["банк", "bank"],
    ["счёт", "account"], ["счет", "account"], ["иран", "iran"],
    ["دانشجو", "student"], ["دانشگاه", "university"], ["تحصیل", "study"], ["دوره", "course"],
    ["درس", "lesson"], ["یادگیری", "learning"], ["هوش", "ai"], ["مصنوعی", "artificial"],
    ["شبکه", "network"], ["پزشکی", "medicine"], ["دکتر", "doctor"], ["دندان", "dentist"],
    ["بانک", "bank"], ["حساب", "account"], ["ایران", "iran"], ["گرادیان", "gradient"],
    /* company */
    ["сотрудничеств", "cooperation"], ["партнёр", "partner"], ["партнер", "partner"],
    ["реклам", "advertising"], ["спонсор", "sponsor"], ["ваканс", "careers"], ["карьер", "careers"],
    ["поддержк", "support"], ["помощь", "support"], ["проблем", "problem"], ["ошибк", "error"],
    ["همکاری", "cooperation"], ["شراکت", "partner"], ["تبلیغات", "advertising"],
    ["اسپانسر", "sponsor"], ["استخدام", "careers"], ["پشتیبانی", "support"],
    ["مشکل", "problem"], ["خطا", "error"]
  ];

  function bridge(w, out) {
    for (var i = 0; i < XMAP.length; i++) {
      var k = XMAP[i][0];
      if (k.length <= 3 ? w === k : w.indexOf(k) === 0) out.push(XMAP[i][1]);
    }
  }

  /* ---------- 4. tokens ---------- */

  function tokens(s, opts) {
    var out = [];
    var parts = fold(s).split(" ");
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      if (!w || w.length < 2 || STOP[w]) continue;
      var st = stem(w);
      out.push(st);
      if (/[^\x00-\x7f]/.test(st) && !(opts && opts.noBridge)) bridge(st, out);
    }
    return out;
  }

  /* ---------- 5. signed hashing ---------- */

  function hash(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
    }
    return h >>> 0;
  }

  /* Dense vector: word + char 3/4-gram features, each weighted by IDF so that
     "the flat" and "a flat" are close while "flat" and "visa" are far. */
  function embed(text, idfFn) {
    var v = new Float32Array(DIM);
    var toks = tokens(text);
    var i, j, t, hh, w;
    var put = function (key, weight) {
      hh = hash(key);
      if (((hh >>> 8) & 1) === 0) weight = -weight;
      v[hh % DIM] += weight;
    };
    for (i = 0; i < toks.length; i++) {
      t = toks[i];
      w = idfFn ? idfFn(t) : 1;
      if (w <= 0) w = 0.05;
      put("w:" + t, W_WORD * w);
      var padded = "^" + t + "$";
      for (j = 0; j + 3 <= padded.length; j++) put("3:" + padded.substr(j, 3), W_TRI * w);
      for (j = 0; j + 4 <= padded.length; j++) put("4:" + padded.substr(j, 4), W_QUAD * w);
    }
    var n = 0;
    for (i = 0; i < DIM; i++) n += v[i] * v[i];
    n = Math.sqrt(n) || 1;
    for (i = 0; i < DIM; i++) v[i] /= n;
    return v;
  }

  /* dimension-safe: the hashed encoder is DIM=512, E5-small is 384, and a
     caller may hand in any model's vector. Never read past the shorter one. */
  function dot(a, b) {
    var s = 0, n = Math.min(a.length, b.length);
    for (var i = 0; i < n; i++) s += a[i] * b[i];
    return s;
  }

  /* ---------- 6. concept layer ---------- */

  var CONCEPTS = {
    housing: ["flat", "apart", "hous", "rent", "room", "studio", "квартир", "комнат", "жил", "аренд", "اتاق", "خانه", "اجاره", "مسکن", "اپارتمان"],
    roommate: ["roommat", "flatmat", "share", "сосед", "подселен", "همخانه", "شریک"],
    budget: ["cheap", "budget", "afford", "under", "price", "недорог", "дешев", "бюджет", "ارزون", "ارزان", "بودجه"],
    metro: ["metro", "subway", "station", "метро", "станц", "مترو", "ایستگاه"],
    quiet: ["quiet", "calm", "тих", "спокой", "ساکت", "ارام"],
    furnished: ["furnish", "мебел", "مبله", "مبلمان"],
    pet: ["pet", "dog", "cat", "животн", "собак", "кошк", "حیوان", "سگ", "گربه"],
    visa: ["visa", "invit", "passport", "виз", "приглаш", "паспорт", "ویزا", "ویز", "پاسپورت", "دعوت"],
    student: ["student", "study", "univers", "студент", "учеб", "универ", "دانشجو", "دانشگاه", "تحصیل"],
    exchange: ["exchang", "currenc", "rate", "dollar", "ruble", "toman", "usdt", "обмен", "курс", "доллар", "рубл", "ارز", "نرخ", "دلار", "روبل", "تومان"],
    education: ["cours", "lesson", "learn", "class", "курс", "урок", "учеб", "دوره", "درس", "آموزش"],
    ai: ["ai", "machine", "learn", "neural", "network", "нейросет", "нейрон", "هوش", "مصنوعی", "یادگیری", "شبکه"],
    work: ["work", "job", "employ", "permit", "работ", "вакан", "کار", "شغل", "اجازه"],
    cooperation: ["cooper", "partner", "advertis", "sponsor", "career", "hiring", "сотруднич", "партн", "реклам", "спонсор", "ваканс", "همکاری", "شراکت", "تبلیغ", "استخدام"],
    support: ["support", "problem", "issue", "error", "broken", "bug", "helpdesk", "поддержк", "проблем", "ошибк", "баг", "پشتیبان", "مشکل", "خطا", "باگ"]
  };
  var CONCEPT_KEYS = Object.keys(CONCEPTS);
  var CONCEPT_W = {
    exchange: 1, housing: 1, roommate: 1, visa: 1, cooperation: 1, support: 0.9,
    ai: 0.8, student: 0.7, work: 0.7, education: 0.6, budget: 0.5, metro: 0.5,
    quiet: 0.45, furnished: 0.4, pet: 0.4
  };

  function conceptsOf(text) {
    var s = " " + tokens(text).join(" ") + " ";
    var hit = {};
    for (var i = 0; i < CONCEPT_KEYS.length; i++) {
      var k = CONCEPT_KEYS[i], list = CONCEPTS[k];
      for (var j = 0; j < list.length; j++) {
        if (s.indexOf(list[j]) >= 0) { hit[k] = CONCEPT_W[k] || 0.5; break; }
      }
    }
    return hit;
  }

  /* ---------- 7. index ---------- */

  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function squash(x, k) { return x <= 0 ? 0 : x / (x + k); }

  function createIndex(items, toText, opts) {
    opts = opts || {};
    var fieldW = opts.fields || { title: 3, keys: 2.6, body: 1 };
    var getText = typeof toText === "function" ? toText : function (x) { return String(x == null ? "" : x); };

    var docs = [], df = {}, totalLen = 0, i, j, t;
    var raw = [];

    for (i = 0; i < items.length; i++) {
      var item = items[i];
      var src = getText(item);
      var text = Array.isArray(src) ? src.join(" · ") : String(src || "");
      raw.push(text);
      docs.push({ item: item, text: text, tf: {}, len: 1, vec: null, con: null, phrase: "" });
    }

    /* first pass: document frequency, so embeddings can be IDF-weighted */
    var perDocToks = [];
    for (i = 0; i < docs.length; i++) {
      var toks = tokens(docs[i].text);
      perDocToks.push(toks);
      var seen = {};
      for (j = 0; j < toks.length; j++) {
        t = toks[j];
        if (!seen[t]) { seen[t] = 1; df[t] = (df[t] || 0) + 1; }
      }
    }
    var N = docs.length || 1;
    function idf(term) {
      var n = df[term] || 0;
      return Math.log(1 + (N - n + 0.5) / (n + 0.5));
    }
    function idfSafe(term) { return Math.max(0.08, idf(term)); }

    for (i = 0; i < docs.length; i++) {
      var d = docs[i];
      var tk = perDocToks[i];
      /* field weights: toText returns [title, keys, body] — each block of tokens
         is weighted so a hit in the title outranks the same hit in the body. */
      var parts = Array.isArray(getText(d.item)) ? getText(d.item) : [d.text];
      var lens = [], bounds = [], acc = 0, total = 0, wsum = 0, wcount = 0;
      for (j = 0; j < parts.length; j++) {
        var n = tokens(parts[j]).length;
        lens.push(n); acc += n; bounds.push(acc);
        var fw0 = j === 0 ? fieldW.title : j === 1 ? fieldW.keys : fieldW.body;
        wsum += n * fw0; wcount += n;
      }
      var avgFw = wcount ? wsum / wcount : 1;
      for (j = 0; j < tk.length; j++) {
        var field = 0;
        while (field < bounds.length - 1 && j >= bounds[field]) field++;
        var fw2 = field === 0 ? fieldW.title : field === 1 ? fieldW.keys : fieldW.body;
        d.tf[tk[j]] = (d.tf[tk[j]] || 0) + fw2 / avgFw;
      }
      d.len = tk.length || 1;
      totalLen += d.len;
      d.con = conceptsOf(d.text);
      d.phrase = " " + tk.join(" ") + " ";
      d.vec = embed(d.text, idfSafe);
    }

    var avgLen = totalLen / (docs.length || 1) || 1;

    function bm25(qtoks, d) {
      var s = 0;
      for (var q = 0; q < qtoks.length; q++) {
        var term = qtoks[q], f = d.tf[term];
        if (!f) continue;
        s += idf(term) * (f * (K1 + 1)) / (f + K1 * (1 - B + B * (d.len / avgLen)));
      }
      return s;
    }

    /* bigram overlap: rewards "student visa" over two scattered words */
    function bigrams(toks) {
      var out = [];
      for (var q = 0; q + 1 < toks.length; q++) out.push(toks[q] + " " + toks[q + 1]);
      return out;
    }

    function search(query, o) {
      o = o || {};
      var q = String(query || "").trim();
      if (!q) return [];
      var qtoks = tokens(q);
      var qvHash = null;
      /* a caller that already embedded the query with a real model (E5) hands
         the vector in; otherwise fall back to the local hashed embedding. */
      var qvExt = (o.qvec && o.qvec.length) ? o.qvec : null;
      var qcon = conceptsOf(q);
      var qconKeys = Object.keys(qcon);
      var qwTotal = 0;
      for (var z = 0; z < qconKeys.length; z++) qwTotal += qcon[qconKeys[z]];
      var qbi = bigrams(qtoks);
      var qphrase = " " + qtoks.join(" ") + " ";
      var rows = [], maxCos = 0, maxBm = 0;

      for (var i2 = 0; i2 < docs.length; i2++) {
        var d = docs[i2];
        var qv = (qvExt && qvExt.length === d.vec.length) ? qvExt
          : (qvHash || (qvHash = embed(q, idfSafe)));
        var c = qv.length === d.vec.length ? clamp01(dot(qv, d.vec)) : 0;
        if (c > maxCos) maxCos = c;
        var b = qtoks.length ? bm25(qtoks, d) : 0;
        if (b > maxBm) maxBm = b;
        var ph = 0;
        if (qtoks.length > 1) {
          if (d.phrase.indexOf(qphrase) >= 0) ph = 1;
          else if (qbi.length) {
            var hit = 0;
            for (var bj = 0; bj < qbi.length; bj++) if (d.phrase.indexOf(qbi[bj]) >= 0) hit++;
            ph = 0.55 * (hit / qbi.length);
          }
        }
        var cc = 0;
        if (qwTotal) {
          var hitW = 0;
          for (var k = 0; k < qconKeys.length; k++) if (d.con[qconKeys[k]]) hitW += qcon[qconKeys[k]];
          cc = hitW / qwTotal;
        }
        rows.push({ item: d.item, cos: c, bm25: b, phrase: ph, concept: cc, score: 0 });
      }

      var bmMax = maxBm || 1;
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r];
        row.bm25n = squash(row.bm25 / bmMax * 3, 2);     // 0..1, stable across corpus sizes
        row.score = 0.50 * row.bm25n + 0.38 * row.cos + 0.07 * row.phrase + 0.05 * row.concept;
      }

      /* Cross-language queries (Persian asked against English text) have no
         lexical overlap at all. Only then let shared concepts carry the rank. */
      if (maxCos < 0.12 && qwTotal) {
        for (var r2 = 0; r2 < rows.length; r2++) {
          var rw = rows[r2];
          if (rw.concept > 0) rw.score = 0.62 * rw.concept + 0.06 * rw.cos + 0.04 * rw.phrase;
        }
      }

      rows.sort(function (a, b2) { return b2.score - a.score; });

      var top = rows[0] ? rows[0].score : 0;
      var abs = typeof o.min === "number" ? o.min : 0.12;
      var rel = typeof o.rel === "number" ? o.rel : 0.55;
      var cut = Math.max(abs, top * rel);
      var out = rows.filter(function (x) { return x.score >= cut; });
      if (o.k) out = out.slice(0, o.k);
      if (o.debug) return { rows: rows.slice(0, o.k || 8), cut: cut };
      return out;
    }

    var idx = {
      size: docs.length,
      search: search,
      encoder: function () { return ENC_NAME; },
      _docs: docs
    };

    /* real encoder (E5): upgrade the vectors in place when it resolves */
    if (ENC) {
      var texts = docs.map(function (d) { return d.text; });
      try {
        var p = ENC(texts, "doc");
        if (p && typeof p.then === "function") {
          idx.ready = p.then(function (vecs) {
            if (!vecs || vecs.length !== docs.length) return idx;
            for (var q2 = 0; q2 < docs.length; q2++) docs[q2].vec = normVec(vecs[q2]);
            return idx;
          }).catch(function () { return idx; });
        } else if (p && p.length === docs.length) {
          for (var q3 = 0; q3 < docs.length; q3++) docs[q3].vec = normVec(p[q3]);
        }
      } catch (_) {}
    }
    return idx;
  }

  function normVec(v) {
    var out = new Float32Array(v.length), n = 0, i;
    for (i = 0; i < v.length; i++) n += v[i] * v[i];
    n = Math.sqrt(n) || 1;
    for (i = 0; i < v.length; i++) out[i] = v[i] / n;
    return out;
  }

  /* ---------- 8. one-shot helpers ---------- */

  function similar(a, b) { return dot(embed(a), embed(b)); }

  /* --- optional real encoder handshake -------------------------------------
     A page may load e5.js, which calls Sem.pending() immediately and
     Sem.setEncoder() once the model is ready. The assistant awaits
     Sem.whenEncoder(ms) with a short budget, so a slow CDN can never hold up
     an answer — it just keeps the hashed encoder. */
  var WAITERS = [], ENC_PENDING = false;

  function pending(on) {
    ENC_PENDING = on !== false;
    if (ENC_PENDING && WAITERS.length === 0) WAITERS = [];
  }

  function flushWaiters() {
    var w = WAITERS;
    WAITERS = [];
    for (var i = 0; i < w.length; i++) { try { w[i](!!ENC); } catch (_) {} }
  }

  function whenEncoder(ms) {
    if (ENC) return Promise.resolve(true);
    if (!ENC_PENDING) return Promise.resolve(false);
    return new Promise(function (res) {
      var done = false;
      var t = setTimeout(function () {
        if (done) return;
        done = true;
        res(false);
      }, typeof ms === "number" ? ms : 1500);
      WAITERS.push(function (ok) {
        if (done) return;
        done = true;
        clearTimeout(t);
        res(ok);
      });
    });
  }

  function setEncoder(fn, name) {
    ENC = typeof fn === "function" ? fn : null;
    ENC_NAME = ENC ? (name || "custom") : "hash-ngram";
    ENC_PENDING = false;
    flushWaiters();
  }

  /* embed one query with the active encoder; resolves to a normalised
     Float32Array, or null when only the hashed encoder is available (the
     index then falls back to its own embedding, no async needed). */
  function embedQuery(text) {
    if (!ENC) return Promise.resolve(null);
    try {
      var p = ENC([String(text || "")], "query");
      if (p && typeof p.then === "function") {
        return p.then(function (vecs) {
          return vecs && vecs[0] ? normVec(vecs[0]) : null;
        }).catch(function () { return null; });
      }
      return Promise.resolve(p && p[0] ? normVec(p[0]) : null);
    } catch (_) {
      return Promise.resolve(null);
    }
  }

  var api = {
    DIM: DIM,
    fold: fold,
    tokens: tokens,
    embed: embed,
    similar: similar,
    concepts: conceptsOf,
    createIndex: createIndex,
    setEncoder: setEncoder,
    pending: pending,
    whenEncoder: whenEncoder,
    embedQuery: embedQuery,
    encoder: function () { return ENC_NAME; }
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.Sem = api;
})(typeof window !== "undefined" ? window : this);
