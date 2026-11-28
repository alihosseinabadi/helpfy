/* ============================================================
   AI&me — separate-app experience. Mounts a launcher card into
   the Courses list and a full-screen overlay onto the body.
   Depends on aime-data.js (window.AIME).
   ============================================================ */
(function () {
  if (!window.AIME) return;
  var KEY = "helpfy_aime_v1";
  var root = null, launchEl = null, splashTimer = null;

  var S = { track: null, view: "landing", tab: "learn", lesson: null };
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (_) {}
  var PROG = { done: {}, proj: {}, cert: {} };
  try { PROG = Object.assign(PROG, JSON.parse(localStorage.getItem(KEY) + "_p" || "{}")); } catch (_) {}
  if (!PROG.done || typeof PROG.done !== "object") PROG.done = {};
  if (!PROG.proj || typeof PROG.proj !== "object") PROG.proj = {};

  function saveS() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} }
  function saveP() { try { localStorage.setItem(KEY + "_p", JSON.stringify(PROG)); } catch (_) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]; }); }
  function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/`(.+?)`/g, "<code>$1</code>"); }
  function pName() { try { var p = JSON.parse(localStorage.getItem("helpfy_profile") || "null"); return (p && p.name) || "Student"; } catch (_) { return "Student"; } }
  function toast2(m) { if (typeof window.toast === "function") { try { window.toast(m, 2200); return; } catch (_) {} } }

  var ICONS = {
    med: '<path d="M12 3v18M3 12h18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    phys: '<circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/><ellipse cx="12" cy="12" rx="10" ry="4.4" stroke="currentColor" stroke-width="1.8" transform="rotate(30 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4.4" stroke="currentColor" stroke-width="1.8" transform="rotate(-30 12 12)"/>',
    eng: '<rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" stroke-width="1.9"/><path d="M9 4v16M15 4v16M4 9h16M4 15h16" stroke="currentColor" stroke-width="1.4" opacity=".6"/>',
    lang: '<path d="M4 5h9M8.5 5v1c0 4-2 7-5 8.5M6 9c0 3 3 5.5 7 6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M13 19l4-9 4 9M14.2 16h5.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>'
  };
  function icon(id, cls) { return '<svg class="' + (cls || "") + '" viewBox="0 0 24 24" fill="none" aria-hidden="true">' + (ICONS[id] || ICONS.eng) + "</svg>"; }

  function trackOf(id) { return (window.AIME.tracks || []).filter(function (t) { return t.id === id; })[0] || null; }
  function courseFor(tid) {
    var tr = trackOf(tid); if (!tr) return null;
    var mods = (window.AIME.core || []).concat((window.AIME.spec || {})[tid] || []);
    var lessons = [];
    mods.forEach(function (m) { (m.lessons || []).forEach(function (l) { lessons.push({ m: m, l: l }); }); });
    return { tr: tr, mods: mods, lessons: lessons, project: (window.AIME.project || {})[tid] || null, accent: tr.accent };
  }
  function progOf(tid) {
    var c = courseFor(tid); if (!c) return { total: 0, done: 0, projS: false, pct: 0, complete: false };
    var total = c.lessons.length;
    var done = c.lessons.filter(function (x) { return PROG.done[x.l.id]; }).length;
    var projS = !!(PROG.proj[tid] && PROG.proj[tid].submitted);
    return { total: total, done: done, projS: projS, pct: total ? Math.round(done / total * 100) : 0, complete: total > 0 && done === total && projS };
  }
  function lessonIndex(tid, lid) { var c = courseFor(tid); if (!c) return -1; for (var i = 0; i < c.lessons.length; i++) if (c.lessons[i].l.id === lid) return i; return -1; }

  /* ---------- content blocks ---------- */
  function readHtml(read) {
    return (read || []).map(function (b) {
      if (typeof b === "string") return "<p>" + md(b) + "</p>";
      if (b.h) return "<h3>" + esc(b.h) + "</h3>";
      if (b.f) return '<div class="aime-formula">' + esc(b.f) + "</div>";
      if (b.note) return '<div class="aime-note">' + md(b.note) + "</div>";
      if (b.ul) return "<ul>" + b.ul.map(function (x) { return "<li>" + md(x) + "</li>"; }).join("") + "</ul>";
      if (b.kv) return '<div class="aime-kv">' + b.kv.map(function (r) { return "<div><b>" + esc(r[0]) + "</b><span>" + md(r[1]) + "</span></div>"; }).join("") + "</div>";
      return "";
    }).join("");
  }

  /* ---------- views ---------- */
  function vLanding() {
    var tr = trackOf(S.track);
    var resume = tr ? '<button type="button" class="aime-btn aime-btn-primary" data-a="course" data-track="' + tr.id + '">Resume ' + esc(tr.short) + " →</button>" : "";
    return '<div class="aime-view aime-hero-view">' +
      '<span class="aime-kicker">A modern AI academy</span>' +
      '<h1 class="aime-h1">AI <em>&amp;</em> Me</h1>' +
      '<p class="aime-sub">Learn what AI <b>really</b> is — the maths, the data, the limits — then make it yours in the field you care about. One shared core, four specialties, a capstone and a certificate.</p>' +
      '<div class="aime-cta-row">' + resume +
      '<button type="button" class="aime-btn aime-btn-' + (tr ? "ghost" : "primary") + '" data-a="tracks">Choose your track</button></div>' +
      '<div class="aime-strip">' +
      '<div><b>4</b><i>Tracks</i></div>' +
      '<div><b>5</b><i>Modules each</i></div>' +
      '<div><b>Free</b><i>Certificate</i></div>' +
      "</div>" +
      '<div class="aime-sec"><div class="aime-sec-h"><h2>Why AI&amp;me</h2></div>' +
      '<div class="aime-tracks">' +
      card("A serious core", "No hype. You will understand models, loss, overfitting and evaluation before a single specialty topic.") +
      card("Your specialty", "The AI core is shared; the second half is built for medicine, physics, engineering or language.") +
      card("A capstone", "You finish by designing a real system in your field — the way professionals actually work.") +
      "</div></div>" +
      '<div class="aime-sec"><div class="aime-sec-h"><h2>Pick a specialty</h2><span>5 modules · capstone</span></div>' +
      '<div class="aime-tracks">' + (window.AIME.tracks || []).map(function (t) { return trackCard(t, false); }).join("") + "</div></div>" +
      '<p class="aime-foot">AI&amp;me is a learning experience inside Helpfy. Progress is stored on this device.</p>' +
      "</div>";
  }
  function card(title, body) {
    return '<div class="aime-card" style="margin-top:0"><h3>' + esc(title) + "</h3><p>" + esc(body) + "</p></div>";
  }
  function trackCard(t, on) {
    return '<button type="button" class="aime-track' + (on ? " on" : "") + '" data-a="open" data-track="' + t.id + '" style="--tc:' + t.accent + '">' +
      '<span class="aime-track-ic">' + icon(t.id) + "</span>" +
      '<span class="aime-track-tx"><b>' + esc(t.label) + "</b><i>" + esc(t.blurb) + "</i></span>" +
      '<span class="aime-track-go">›</span></button>';
  }
  function vTracks() {
    return '<div class="aime-view">' +
      '<span class="aime-kicker">Step 1 of 2</span>' +
      '<h1 class="aime-h1" style="font-size:1.9rem">Choose your specialty</h1>' +
      '<p class="aime-sub">Everyone completes the same AI core. Then you go deep in the field you are heading into. You can switch any time.</p>' +
      '<div class="aime-tracks" style="margin-top:22px">' + (window.AIME.tracks || []).map(function (t) { return trackCard(t, S.track === t.id); }).join("") + "</div>" +
      "</div>";
  }

  function vCourse() {
    var c = courseFor(S.track); if (!c) return vTracks();
    var p = progOf(S.track);
    var tab = S.tab || "learn";
    var body;
    if (tab === "learn") {
      body = c.mods.map(function (m) {
        var lls = (m.lessons || []).map(function (l) {
          var d = !!PROG.done[l.id];
          return '<li class="' + (d ? "done" : "") + '"><button type="button" data-a="lesson" data-les="' + l.id + '">' +
            '<span class="aime-ck">✓</span><span class="aime-lt">' + esc(l.title) + '</span><span class="aime-lm">' + (l.mins || 10) + " min</span></button></li>";
        }).join("");
        return '<div class="aime-mod"><div class="aime-mod-h"><span class="aime-mod-n">' + m.n + '</span><div><b>' + esc(m.title) + "</b><i>" + esc(m.goal || "") + "</i></div></div><ul class=\"aime-les\">" + lls + "</ul></div>";
      }).join("");
    } else if (tab === "project") {
      body = vProject(c);
    } else {
      body = vCert(c, p);
    }
    return '<div class="aime-view">' +
      '<div class="aime-course-head" style="--tc:' + c.accent + '">' +
      '<span class="aime-course-tag">' + esc(c.tr.label) + "</span>" +
      "<h1>" + esc(c.tr.label) + " — AI &amp; Me</h1>" +
      "<p>" + esc(c.tr.blurb) + " You complete a shared AI core, then specialise, then ship a capstone.</p>" +
      '<div class="aime-meta"><span class="aime-chip">Level · Foundations → Applied</span><span class="aime-chip">' + c.mods.length + ' modules</span><span class="aime-chip">' + c.lessons.length + ' lessons</span><span class="aime-chip">Capstone</span><span class="aime-chip">Certificate</span></div>' +
      '<div class="aime-prog"><div class="aime-prog-bar"><i style="width:' + p.pct + '%"></i></div><div class="aime-prog-t"><span>' + p.done + "/" + p.total + " lessons</span><span>" + (p.complete ? "Complete" : p.pct + "%") + "</span></div></div>" +
      "</div>" +
      '<div class="aime-tabs">' +
      tabBtn("learn", "Learn") + tabBtn("project", "Capstone") + tabBtn("cert", "Certificate") +
      "</div>" + body + "</div>";
  }
  function tabBtn(id, label) { return '<button type="button" class="aime-tab' + (S.tab === id ? " on" : "") + '" data-a="tab" data-tab="' + id + '">' + label + "</button>"; }

  function vLesson() {
    var c = courseFor(S.track); if (!c) return vCourse();
    var idx = lessonIndex(S.track, S.lesson); if (idx < 0) idx = 0;
    var cur = c.lessons[idx], L = cur.l;
    var q = L.quiz;
    var opts = q ? '<div class="aime-opts">' + q.options.map(function (o, i) { return '<button type="button" class="aime-opt" data-a="opt" data-i="' + i + '">' + esc(o) + "</button>"; }).join("") + "</div>" : "";
    var next = idx + 1 < c.lessons.length
      ? '<button type="button" class="aime-btn aime-btn-primary" data-a="lesson" data-les="' + c.lessons[idx + 1].l.id + '" style="margin-top:22px">Next lesson →</button>'
      : '<button type="button" class="aime-btn aime-btn-primary" data-a="tab" data-tab="project" style="margin-top:22px">Go to capstone →</button>';
    return '<div class="aime-view">' +
      '<span class="aime-kicker">' + esc(cur.m.title) + " · " + (idx + 1) + "/" + c.lessons.length + "</span>" +
      '<h1 class="aime-h1" style="font-size:1.6rem;margin-top:12px">' + esc(L.title) + "</h1>" +
      '<div class="aime-read" style="margin-top:18px">' + readHtml(L.read) + "</div>" +
      (q ? '<div class="aime-quiz"><div class="aime-quiz-q">' + esc(q.q) + "</div>" + opts + '<div class="aime-explain" hidden></div></div>' : "") +
      '<div data-next="' + (idx + 1 < c.lessons.length ? "1" : "") + '" hidden>' + next + "</div>" +
      "</div>";
  }

  function vProject(c) {
    var P = c.project; if (!P) return '<div class="aime-empty">No capstone for this track.</div>';
    var st = PROG.proj[S.track] || (PROG.proj[S.track] = { ms: {}, evidence: "", submitted: false });
    if (!st.ms) st.ms = {};
    var ms = (P.milestones || []).map(function (r, i) {
      return '<label class="' + (st.ms[i] ? "on" : "") + '"><input type="checkbox" data-a="ms" data-i="' + i + '"' + (st.ms[i] ? " checked" : "") + "><span><b>" + esc(r[0]) + "</b><i>" + esc(r[1]) + "</i></span></label>";
    }).join("");
    var all = (P.milestones || []).every(function (_, i) { return st.ms[i]; });
    var ok = all && (st.evidence || "").trim().length >= 30;
    var submitted = !!st.submitted;
    return '<div class="aime-card"><h3>' + esc(P.title) + "</h3><p>" + esc(P.brief) + "</p>" +
      '<ul class="aime-deliv">' + (P.deliverables || []).map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") + "</ul></div>" +
      '<div class="aime-card"><h3>Milestones</h3><div class="aime-ms">' + ms + "</div>" +
      '<textarea class="aime-area" data-a="evidence" placeholder="Write your plan and evidence here (at least 30 characters)…"' + (submitted ? " disabled" : "") + ">" + esc(st.evidence || "") + "</textarea>" +
      (submitted
        ? '<p class="aime-explain" style="border:0"><b>Submitted.</b> ' + esc(P.eval || "") + "</p>"
        : '<button type="button" class="aime-btn aime-btn-primary" data-a="submit"' + (ok ? "" : " disabled") + ' style="margin-top:14px">Submit capstone</button><p class="aime-explain" style="border:0">Tick every milestone and write at least 30 characters to submit.</p>') +
      "</div>";
  }
  function vCert(c, p) {
    var complete = p.complete;
    var d = new Date();
    var id = "AIME-" + String(S.track || "gen").toUpperCase() + "-" + (d.getFullYear());
    if (!complete) {
      return '<div class="aime-cert locked"><div class="aime-cert-seal">★</div><h2>Certificate locked</h2>' +
        '<p class="aime-cert-sub">Finish all ' + p.total + " lessons and submit the capstone to unlock (" + p.done + "/" + p.total + " lessons, capstone " + (p.projS ? "submitted" : "pending") + ").</p></div>";
    }
    return '<div class="aime-cert"><div class="aime-cert-seal">★</div>' +
      "<h2>Certificate of completion</h2>" +
      '<p class="aime-cert-sub">' + esc(c.tr.label) + " · AI &amp; Me</p>" +
      '<div class="aime-cert-name">' + esc(pName()) + "</div>" +
      '<div class="aime-cert-meta"><span>' + esc(c.tr.label) + "</span><span>" + d.toLocaleDateString() + '</span><span>ID ' + id + "</span></div>" +
      '<small>Self-paced · on-device · Helpfy AI&amp;me</small></div>';
  }

  function viewHtml() {
    if (S.view === "tracks") return vTracks();
    if (S.view === "lesson") return vLesson();
    if (S.view === "course") return vCourse();
    return vLanding();
  }

  function chrome() {
    var tr = trackOf(S.track);
    var back = S.view === "landing"
      ? '<button type="button" class="aime-back" data-a="close" aria-label="Close">✕</button>'
      : '<button type="button" class="aime-back" data-a="back" aria-label="Back">‹</button>';
    var pill = "";
    if (tr) {
      var p = progOf(tr.id);
      pill = '<span class="aime-top-pill">' + icon(tr.id, "") + '<b>' + p.done + "/" + p.total + "</b></span>";
    }
    return '<div class="aime-top">' + back +
      '<span class="aime-brand">AI<i>&amp;</i>me<small>Academy</small></span>' + pill + "</div>";
  }

  function render() {
    if (!root) return;
    root.innerHTML = chrome() + '<div data-body>' + viewHtml() + "</div>";
    root.scrollTop = 0;
  }

  function openIt() {
    if (!root) mount();
    root.hidden = false;
    document.documentElement.classList.add("aime-lock");
    if (splashTimer) { clearTimeout(splashTimer); splashTimer = null; }
    render();
    var sp = document.createElement("div");
    sp.className = "aime-splash";
    sp.innerHTML = '<div style="text-align:center"><span class="aime-brand" style="font-size:2.2rem">AI<i>&amp;</i>me<small>Academy</small></span></div>';
    root.appendChild(sp);
    splashTimer = setTimeout(function () { if (sp && sp.parentNode) sp.parentNode.removeChild(sp); }, 1500);
    try { window.tg?.HapticFeedback?.impactOccurred?.("light"); } catch (_) {}
  }
  function closeIt() {
    if (root) root.hidden = true;
    document.documentElement.classList.remove("aime-lock");
  }

  /* ---------- interactions ---------- */
  function onClick(e) {
    var t = e.target.closest("[data-a]"); if (!t) return;
    var a = t.dataset.a;
    if (a === "close") { closeIt(); return; }
    if (a === "home") { S.view = "landing"; S.lesson = null; saveS(); render(); return; }
    if (a === "back") {
      if (S.view === "lesson") { S.view = "course"; saveS(); render(); return; }
      if (S.view === "course" && trackOf(S.track)) { S.view = "tracks"; saveS(); render(); return; }
      S.view = "landing"; S.lesson = null; saveS(); render(); return;
    }
    if (a === "tracks") { S.view = "tracks"; saveS(); render(); return; }
    if (a === "open" || a === "course") {
      if (t.dataset.track) S.track = t.dataset.track;
      if (S.track) { S.view = "course"; S.tab = S.tab || "learn"; saveS(); render(); }
      return;
    }
    if (a === "tab") { S.tab = t.dataset.tab; S.view = "course"; saveS(); render(); return; }
    if (a === "lesson") { S.view = "lesson"; S.lesson = t.dataset.les; saveS(); render(); return; }
    if (a === "opt") {
      var c = courseFor(S.track); var idx = lessonIndex(S.track, S.lesson);
      var L = c.lessons[idx].l, q = L.quiz; if (!q) return;
      var i = Number(t.dataset.i);
      var wrap = t.closest(".aime-quiz");
      var ex = wrap.querySelector(".aime-explain");
      if (i === q.a) {
        wrap.querySelectorAll(".aime-opt").forEach(function (b) {
          var bi = Number(b.dataset.i);
          b.classList.remove("bad");
          if (bi === q.a) b.classList.add("ok"); else b.classList.add("dim");
          b.disabled = true;
        });
        if (ex) { ex.hidden = false; ex.innerHTML = "<b>Correct.</b> " + esc(q.explain || ""); }
        if (!PROG.done[L.id]) { PROG.done[L.id] = true; saveP(); }
        var nx = root.querySelector("[data-next]"); if (nx) nx.hidden = false;
        try { window.tg?.HapticFeedback?.notificationOccurred?.("success"); } catch (_) {}
      } else {
        t.classList.add("bad");
        if (ex) { ex.hidden = false; ex.innerHTML = "<b>Not quite.</b> That one is worth a second look — try again."; }
        try { window.tg?.HapticFeedback?.notificationOccurred?.("error"); } catch (_) {}
      }
      return;
    }
    if (a === "submit") {
      var P = courseFor(S.track).project; var st = PROG.proj[S.track];
      var all = (P.milestones || []).every(function (_, i) { return st.ms[i]; });
      if (!all || (st.evidence || "").trim().length < 30) { toast2("Complete the milestones first"); return; }
      st.submitted = true; saveP();
      if (progOf(S.track).complete) toast2("Capstone submitted — certificate unlocked");
      else toast2("Capstone submitted");
      render(); return;
    }
  }
  function onChange(e) {
    var t = e.target.closest("[data-a]"); if (!t) return;
    if (t.dataset.a === "ms") {
      var st = PROG.proj[S.track] || (PROG.proj[S.track] = { ms: {}, evidence: "" });
      if (!st.ms) st.ms = {};
      st.ms[Number(t.dataset.i)] = t.checked; saveP();
      var lab = t.closest("label"); if (lab) lab.classList.toggle("on", t.checked);
      var P = courseFor(S.track).project;
      var all = (P.milestones || []).every(function (_, i) { return st.ms[i]; });
      var btn = root.querySelector('[data-a="submit"]');
      if (btn) btn.disabled = !(all && (st.evidence || "").trim().length >= 30);
      return;
    }
  }
  function onInput(e) {
    var t = e.target.closest('[data-a="evidence"]'); if (!t) return;
    var st = PROG.proj[S.track] || (PROG.proj[S.track] = { ms: {}, evidence: "" });
    st.evidence = t.value; saveP();
    var P = courseFor(S.track).project;
    var all = (P.milestones || []).every(function (_, i) { return st.ms[i]; });
    var btn = root.querySelector('[data-a="submit"]');
    if (btn) btn.disabled = !(all && (st.evidence || "").trim().length >= 30);
  }

  /* ---------- mount ---------- */
  function renderLaunch() {
    if (!launchEl) return;
    launchEl.innerHTML = '<button type="button" class="aime-launch" data-aime-open>' +
      '<span class="aime-launch-badge">New</span>' +
      '<span class="aime-launch-ic">AI<i>&amp;</i></span>' +
      '<span class="aime-launch-tx"><b>AI &amp; Me — your AI academy</b><i>Core AI + your specialty · capstone · certificate</i></span>' +
      '<span class="aime-launch-go">›</span></button>';
    launchEl.setAttribute("data-aime-mounted", "1");
  }
  function mount() {
    var learn = document.getElementById("edu-learn");
    if (learn && !document.getElementById("aime-launch")) {
      launchEl = document.createElement("div");
      launchEl.id = "aime-launch";
      learn.insertBefore(launchEl, learn.firstChild);
      renderLaunch();
      launchEl.addEventListener("click", function (e) { if (e.target.closest("[data-aime-open]")) openIt(); });
    } else { launchEl = document.getElementById("aime-launch"); }
    if (!document.getElementById("aime-root")) {
      root = document.createElement("div");
      root.id = "aime-root";
      root.className = "aime-root";
      root.setAttribute("dir", "ltr");
      root.hidden = true;
      document.body.appendChild(root);
      root.addEventListener("click", onClick);
      root.addEventListener("change", onChange);
      root.addEventListener("input", onInput);
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && root && !root.hidden) closeIt(); });
    } else { root = document.getElementById("aime-root"); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();

  window.AIMEApp = { open: openIt, close: closeIt, isOpen: function () { return root && !root.hidden; } };
})();
