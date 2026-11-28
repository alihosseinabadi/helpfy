const tg = window.Telegram?.WebApp;

if (tg) {
  tg.ready();
  tg.expand();
  tg.disableVerticalSwipes?.();
}

const user = tg?.initDataUnsafe?.user;

/* ============ THEME ============ */

const themeBtn = document.getElementById("theme-btn");
function applyTheme(mode) {
  document.documentElement.dataset.theme = mode;
  try { localStorage.setItem("helpfy_theme", mode); } catch (_) {}
  themeBtn.setAttribute("aria-label", mode === "dark" ? "Switch to light theme" : "Switch to dark theme");
}
let savedTheme = "light";
try { savedTheme = localStorage.getItem("helpfy_theme") || ""; } catch (_) {}
if (!savedTheme) savedTheme = tg?.colorScheme === "dark" ? "dark" : "light";
themeBtn.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  tg?.HapticFeedback?.impactOccurred?.("light");
});
applyTheme(savedTheme);

const LANGS = {
  en: {
    dir: "ltr",
    splashSub: "Exchange, beautifully simple.",
    eyebrow: "Live Rates",
    headline: "Exchange to Toman",
    updated: "Rates update live",
    stripTitle: "1 unit → Toman",
    rubTitle: "Ruble → Toman",
    usdTitle: "Dollar → Toman",
    usdtTitle: "Tether → Toman",
    tomanWord: "Toman",
    refreshHour: "hrs ago",
    refreshed: "Updated just now",
    note: "Toman = 10 IRR · live reference rates · market rates on request",
    footer: "Exchangefy · part of Helpfy"
  },
  ru: {
    dir: "ltr",
    splashSub: "Обмен — красиво и просто.",
    eyebrow: "Живые курсы",
    headline: "Обмен в томаны",
    updated: "Курсы обновляются в реальном времени",
    stripTitle: "1 единица → томаны",
    rubTitle: "Рубль → томан",
    usdTitle: "Доллар → томан",
    usdtTitle: "Tether → томан",
    tomanWord: "томан",
    refreshHour: "ч назад",
    refreshed: "Обновлено только что",
    note: "Томан = 10 иранских риалов · ориентировочные курсы · рыночный курс по запросу",
    footer: "Эксчейнджфи · часть Хелпфи"
  },
  fa: {
    dir: "rtl",
    splashSub: "صرافی، ساده و زیبا.",
    eyebrow: "نرخ لحظه‌ای",
    headline: "تبدیل به تومان",
    updated: "به‌روزرسانی زنده نرخ‌ها",
    stripTitle: "۱ واحد ← تومان",
    rubTitle: "روبل ← تومان",
    usdTitle: "دلار ← تومان",
    usdtTitle: "تتر ← تومان",
    tomanWord: "تومان",
    refreshHour: "ساعت پیش",
    refreshed: "تازه به‌روزرسانی شد",
    note: "تومان = ۱۰ ریال ایران · نرخ مرجع زنده · نرخ بازار در صورت درخواست",
    footer: "صرافی‌افای · بخشی از هلپفی"
  }
};

const state = { rub: null, usd: null, usdt: null, live: false };
const API = "https://open.er-api.com/v6/latest/USD";
const CRYPTO = "https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=usd";
const FALLBACK = { rub: 700, usd: 70000, usdt: 70500 };

let t = LANGS.en;

function fmt(n) {
  const v = Math.round(Number(n) || 0);
  return v.toLocaleString("en-US", { maximumFractionDigits: 0 });
}

async function loadRates() {
  const updated = document.getElementById("updated");
  let irrToToman = null;
  let rub = null;
  let usdtUsd = null;

  try {
    const res = await fetch(API);
    const data = await res.json();
    if (data.result !== "success") throw new Error("fx");
    irrToToman = data.rates.IRR / 10;
    rub = data.rates.RUB;
    if (!irrToToman || !rub) throw new Error("fx-missing");
  } catch (_) { /* keep null */ }

  try {
    const res = await fetch(CRYPTO);
    const data = await res.json();
    usdtUsd = data?.tether?.usd;
  } catch (_) { /* keep null */ }

  if (irrToToman && rub) {
    state.rub = irrToToman / rub;
    state.usd = irrToToman;
    state.usdt = usdtUsd ? irrToToman * usdtUsd : FALLBACK.usdt;
    state.live = true;
    updated.textContent = t.refreshed;
  } else {
    state.rub = FALLBACK.rub;
    state.usd = FALLBACK.usd;
    state.usdt = FALLBACK.usdt;
    state.live = false;
    updated.textContent = "• " + t.updated;
  }
  if (state.live) document.getElementById("live-dot").classList.add("on");
  renderRateLines();
  convertAll();
  setTimeout(loadRates, 60000);
}

function renderRateLines() {
  const u = (id, val) => {
    const el = document.getElementById(id);
    const prev = el.dataset.v || "";
    el.textContent = val;
    el.dataset.v = val;
    if (prev && prev !== val) flash(el, "up");
  };
  u("rub-rate", `1 RUB ≈ ${fmt(state.rub)} ${t.tomanWord}`);
  u("usd-rate", `1 USD ≈ ${fmt(state.usd)} ${t.tomanWord}`);
  u("usdt-rate", `1 USDT ≈ ${fmt(state.usdt)} ${t.tomanWord}`);
  u("chip-rub", fmt(state.rub));
  u("chip-usd", fmt(state.usd));
  u("chip-usdt", fmt(state.usdt));
}

function convertAll() { convert("rub"); convert("usd"); convert("usdt"); }

function convert(pair) {
  const amount = parseFloat(document.getElementById(`${pair}-in`).value) || 0;
  const rate = state[pair] ?? 0;
  const out = document.getElementById(`${pair}-out`);
  const next = amount ? (amount * rate).toLocaleString("en-US", { maximumFractionDigits: amount >= 1 ? 0 : 3 }) : "";
  const prev = out.dataset.v || "";
  out.value = next === "" ? "" : next;
  out.dataset.v = next;
  if (next !== "" && prev !== "" && next !== prev) {
    flash(out, parseFloat(String(next).replace(/,/g, "")) > parseFloat(prev.replace(/,/g, "")) ? "up" : "down");
  }
}

function flash(el, dir) {
  el.classList.remove("up", "down");
  void el.offsetWidth;
  el.classList.add(dir);
  clearTimeout(el._ft);
  el._ft = setTimeout(() => el.classList.remove("up", "down"), 900);
}

document.querySelectorAll(".copy-btn").forEach((btn) =>
  btn.addEventListener("click", async () => {
    const out = document.getElementById(`${btn.dataset.copy}-out`);
    const val = out.value || "";
    if (!val) return;
    try { await navigator.clipboard?.writeText(val); } catch (_) {}
    btn.classList.add("ok");
    btn.setAttribute("aria-label", "Copied");
    tg?.HapticFeedback?.notificationOccurred?.("success");
    setTimeout(() => { btn.classList.remove("ok"); btn.setAttribute("aria-label", "Copy result"); }, 1200);
  })
);

/* --- i18n + boot --- */
const name = user?.first_name || "";

function applyLang(code) {
  t = LANGS[code] || LANGS.en;
  const doc = document.documentElement;
  doc.dir = t.dir;
  doc.lang = code;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (t[key] !== undefined) el.textContent = t[key];
  });
  document.querySelectorAll(".lang-btn").forEach((b) => {
    const on = b.dataset.lang === code;
    b.classList.toggle("active", on);
    b.setAttribute("aria-selected", on);
  });
  if (state.rub) renderRateLines();
  try { localStorage.setItem("helpfy_lang", code); } catch (_) {}
}

document.querySelectorAll(".lang-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    tg?.HapticFeedback?.impactOccurred?.("light");
    applyLang(btn.dataset.lang);
  })
);

let saved = "en";
try { saved = localStorage.getItem("helpfy_lang") || "en"; } catch (_) {}
applyLang(saved);

document.getElementById("back-btn").addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  window.location.href = "index.html";
});

/* Shared agentic memory — exchange platform records its visit for the AI hub */
try {
  const m = JSON.parse(localStorage.getItem("helpfy_mem") || "{}");
  m.visits = m.visits || {};
  m.visits["exchange"] = (m.visits["exchange"] || 0) + 1;
  m.lastPlat = "exchange";
  m.lastKey = "exchange";
  m.ts = Date.now();
  localStorage.setItem("helpfy_mem", JSON.stringify(m));
} catch (_) {}

/* Splash timeline */
const splash = document.getElementById("splash");
const app = document.getElementById("app");
const letters = document.querySelectorAll(".splash-word .l");
const reflect = document.querySelector(".splash-reflect");
const LETTER_DELAY = 0.085;
letters.forEach((l, i) => (l.style.animationDelay = `${0.2 + i * LETTER_DELAY}s`));
reflect?.classList.add("line");

function enterApp() {
  if (app.classList.contains("ready")) return;
  splash.classList.add("done");
  app.classList.add("ready");
  const cards = document.querySelectorAll(".card");
  cards.forEach((c, i) => {
    setTimeout(() => c.classList.add("show"), 160 + i * 110);
  });
  tg?.HapticFeedback?.impactOccurred?.("light");
}
setTimeout(enterApp, 2050);
splash.addEventListener("click", enterApp);

/* Inputs convert live */
document.querySelectorAll(".b-in").forEach((input) => {
  input.addEventListener("input", () => convert(input.id.split("-")[0]));
});

loadRates();