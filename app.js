const tg = window.Telegram?.WebApp;
const tgu = tg?.initDataUnsafe?.user;

if (tg) {
  tg.ready();
  tg.expand();
  tg.disableVerticalSwipes?.();
}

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

/* ============ AUTH ============ */

const AUTH_KEY = "helpfy_user";
let auth = { user: null };
try { auth.user = JSON.parse(localStorage.getItem(AUTH_KEY) || "null"); } catch (_) {}

let pendingAction = null;
let authMode = "signin";

const modal = document.getElementById("auth-modal");
const authForm = document.getElementById("auth-form");
const authErr = document.getElementById("auth-err");
const nameField = document.getElementById("f-name");
const authSubmit = document.getElementById("auth-submit");

function openAuthModal() {
  modal.hidden = false;
  modal.classList.add("open");
  authErr.hidden = true;
  gErr.hidden = true;
  gMain.hidden = false;
  gChooser.hidden = true;
  gForm.hidden = true;
  gList.hidden = false;
  setTimeout(() => document.getElementById("auth-email")?.focus(), 60);
}
function closeAuthModal() {
  modal.classList.remove("open");
  modal.hidden = true;
}
function setAuthMode(mode) {
  authMode = mode;
  document.querySelectorAll(".auth-tab").forEach((b) => b.classList.toggle("active", b.dataset.mode === mode));
  nameField.style.display = mode === "signup" ? "" : "none";
  authSubmit.textContent = mode === "signup" ? tNow().signUpBtn : tNow().signInBtn;
}
document.querySelector("[data-authclose]")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  closeAuthModal();
});
modal.querySelector(".modal-backdrop")?.addEventListener("click", () => closeAuthModal());
document.querySelectorAll(".auth-tab").forEach((tab) =>
  tab.addEventListener("click", () => {
    tg?.HapticFeedback?.impactOccurred?.("light");
    setAuthMode(tab.dataset.mode);
  })
);

function failAuth(msg) {
  authErr.textContent = msg;
  authErr.hidden = false;
  const card = document.querySelector(".auth-card");
  card.classList.remove("shake");
  void card.offsetWidth;
  card.classList.add("shake");
}

function setAuth(u) {
  auth.user = u;
  try { localStorage.setItem(AUTH_KEY, JSON.stringify(u)); } catch (_) {}
  renderAccChip();
  renderAccountContent();
}

function completeAuth() {
  closeAuthModal();
  const t = tNow();
  tg?.HapticFeedback?.notificationOccurred?.("success");
  toast(t.welcome.replace("{n}", auth.user.name || ""), 2400);
  const done = pendingAction;
  pendingAction = null;
  if (done) done();
}

authForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = (document.getElementById("auth-name").value || "").trim();
  const email = (document.getElementById("auth-email").value || "").trim();
  const pass = document.getElementById("auth-pass").value || "";
  const t = tNow();
  if (authMode === "signup" && !name) return failAuth(t.authErrName);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return failAuth(t.authErrEmail);
  if (pass.length < 4) return failAuth(t.authErrPass);
  setAuth({ name: name || email.split("@")[0], email, source: "form", ts: Date.now() });
  completeAuth();
});

document.getElementById("auth-tg").addEventListener("click", () => {
  const t = tNow();
  if (!tgu) return failAuth(t.authErrTg);
  setAuth({ name: tgu.first_name || "", email: (tgu.username || "tg") + "@t.me", source: "telegram", ts: Date.now() });
  completeAuth();
});

/* Google account chooser (client-side; swap for real OAuth when backend lands) */
const G_KEY = "helpfy_google";
let gAccounts = [];
try { gAccounts = JSON.parse(localStorage.getItem(G_KEY) || "[]"); } catch (_) {}
const gMain = document.querySelector(".auth-main");
const gChooser = document.getElementById("auth-chooser");
const gList = document.getElementById("chooser-list");
const gForm = document.getElementById("chooser-form");
const gName = document.getElementById("g-name");
const gEmail = document.getElementById("g-email");
const gErr = document.getElementById("g-err");

function escHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function renderChooser() {
  gList.innerHTML = "";
  gAccounts.forEach((a) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chooser-item";
    const av = document.createElement("span");
    av.className = "chooser-av";
    av.textContent = (a.name || a.email || "G")[0].toUpperCase();
    const info = document.createElement("span");
    info.innerHTML = `<b>${escHtml(a.name || a.email.split("@")[0])}</b><small>${escHtml(a.email)}</small>`;
    b.append(av, info);
    b.addEventListener("click", () => pickGoogle(a));
    gList.appendChild(b);
  });
}
function pickGoogle(a) {
  setAuth({ name: a.name || a.email.split("@")[0], email: a.email, source: "google", ts: a.ts || Date.now() });
  completeAuth();
}
function openGoogle() {
  gMain.hidden = true;
  gChooser.hidden = false;
  renderChooser();
}
function closeGoogle() {
  gChooser.hidden = true;
  gMain.hidden = false;
}
document.getElementById("auth-google").addEventListener("click", openGoogle);
document.getElementById("chooser-back").addEventListener("click", () => {
  closeGoogle();
  gForm.hidden = true;
  gList.hidden = false;
  gErr.hidden = true;
});
document.getElementById("chooser-add").addEventListener("click", () => {
  gList.hidden = true;
  gForm.hidden = false;
  gErr.hidden = true;
  gName.value = "";
  gEmail.value = "";
  setTimeout(() => gEmail.focus(), 40);
});
gForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = (gName.value || "").trim();
  const email = (gEmail.value || "").trim();
  const t = tNow();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    gErr.textContent = t.authErrEmail;
    gErr.hidden = false;
    return;
  }
  const acc = { name: name || email.split("@")[0], email, ts: Date.now() };
  gAccounts = gAccounts.filter((a) => a.email !== email);
  gAccounts.unshift(acc);
  try { localStorage.setItem(G_KEY, JSON.stringify(gAccounts)); } catch (_) {}
  pickGoogle(acc);
});

function signOut() {
  try { localStorage.removeItem(AUTH_KEY); } catch (_) {}
  auth.user = null;
  pendingAction = null;
  renderAccChip();
  go("home");
  toast(tNow().signOutMsg, 1800);
}
document.getElementById("sign-out")?.addEventListener("click", signOut);
document.getElementById("acc-auth")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  openAuthModal();
});

function guard(fn) {
  if (auth.user) { fn(); return true; }
  pendingAction = fn;
  openAuthModal();
  return false;
}

/* ============ TOAST ============ */

const toastEl = document.getElementById("toast");
let toastTimer;
function toast(msg, ms) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  toastEl.classList.remove("show");
  void toastEl.offsetWidth;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
    setTimeout(() => (toastEl.hidden = true), 300);
  }, ms || 2200);
}

/* exchange + memory state (declared early — used by applyLang below) */
const state = { rub: null, usd: null, usdt: null, live: false };
let t = {};
const memory = { lastKey: null, lastLang: null, history: [], visits: {} };
try {
  const savedMem = JSON.parse(localStorage.getItem("helpfy_mem") || "{}");
  if (savedMem.lastKey) memory.lastKey = savedMem.lastKey;
  if (savedMem.lastLang) memory.lastLang = savedMem.lastLang;
  if (savedMem.visits) memory.visits = savedMem.visits;
  if (savedMem.lastPlat) memory.lastPlat = savedMem.lastPlat;
} catch (_) {}

/* ============ ANALYTICS — local-first event log (no backend) ============
   Every event: {t, cat, act, label, ref}. Ring buffer (500). ?ref= codes
   persist and attach to all later events. Export lives on Account screen. */
const EV_CAP = 500;
let helpfyRef = "";
function resolveRef() {
  try {
    const rq = new URLSearchParams(location.search);
    const rqRef = (rq.get("ref") || "").slice(0, 40);
    const tgRef = (window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.start_param) || "";
    if (rqRef) helpfyRef = rqRef;
    else if (tgRef) helpfyRef = String(tgRef).slice(0, 40);
    else {
      try { helpfyRef = localStorage.getItem("helpfy_ref") || ""; } catch (_) {}
      return helpfyRef;
    }
    try { localStorage.setItem("helpfy_ref", helpfyRef); } catch (_) {}
  } catch (_) {}
  return helpfyRef;
}
resolveRef();
function logEv(cat, act, label) {
  try {
    const arr = JSON.parse(localStorage.getItem("helpfy_events") || "[]");
    arr.push({ t: Date.now(), cat, act, label: String(label || "").slice(0, 80), ref: helpfyRef || "" });
    while (arr.length > EV_CAP) arr.shift();
    localStorage.setItem("helpfy_events", JSON.stringify(arr));
  } catch (_) {}
}
function helpfyStats() {
  let arr = [];
  try { arr = JSON.parse(localStorage.getItem("helpfy_events") || "[]"); } catch (_) {}
  const byAct = {};
  arr.forEach((e) => {
    const k = e.cat + "." + e.act;
    byAct[k] = (byAct[k] || 0) + 1;
  });
  return { total: arr.length, byAct, ref: helpfyRef };
}

/* ============ SCREEN ROUTER ============ */

const SCREENS = {
  home: "screen-home",
  exchange: "screen-exchange",
  housing: "screen-hamkhoonefy",
  visa: "screen-visafy",
  education: "screen-educational",
  account: "screen-account"
};

function showScreen(id) {
  document.body.dataset.srv = id;
  document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.dataset.screen === id));
  document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.go === id));
  const scr = document.getElementById(SCREENS[id]);
  if (scr) {
    scr.classList.remove("enter");
    void scr.offsetWidth;
    scr.classList.add("enter");    scr.querySelectorAll(".card, .band, .svc-card, .assist, .hero, .plat-feat, .rate-strip, .hm-card, .hm-quick, .hm-head").forEach((c, i) => {
      setTimeout(() => c.classList.add("show"), 90 + i * 80);
    });
  }
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  const fab = document.getElementById("ask-fab");
  const hasAssistant = id === "exchange" || id === "housing" || id === "visa" || id === "education";
  if (fab) {
    fab.hidden = !hasAssistant;
    if (hasAssistant) paintAskSticker();
  }
  try { logEv("nav", "view", id); } catch (_) {}
}

function recordVisit(cat) {
  try {
    const m = JSON.parse(localStorage.getItem("helpfy_mem") || "{}");
    m.visits = m.visits || {};
    m.visits[cat] = (m.visits[cat] || 0) + 1;
    m.lastPlat = cat;
    const lastKey = { exchange: "exchange", housing: "housing_roommate", visa: "visa_student", education: "education_russian" }[cat];
    if (lastKey) m.lastKey = lastKey;
    m.ts = Date.now();
    localStorage.setItem("helpfy_mem", JSON.stringify(m));
    memory.lastPlat = cat;
    memory.visits = m.visits;
  } catch (_) {}
}

function go(cat) {
  /* Guest browsing: every mini-app is explorable without an account.
     Sign-in is only requested at write actions (posting, connecting, paying). */
  if (cat === "home") { showScreen("home"); return; }
  if (cat === "account") {
    if (!auth.user) { openAuthModal(); return; }
    showScreen("account");
    renderAccountContent();
    return;
  }
  showScreen(cat);
  recordVisit(cat);
  if (cat === "exchange") { ensureRates(); renderExGate(); }
  if (cat === "visa") renderVGate();
}

document.querySelectorAll(".tab").forEach((tab) =>
  tab.addEventListener("click", () => {
    tg?.HapticFeedback?.impactOccurred?.("light");
    go(tab.dataset.go);
  })
);

document.addEventListener("click", (e) => {
  const band = e.target.closest("a.band, a.svc-card");
  if (band) {
    e.preventDefault();
    morphCard(band);
    enterWithVeil(band.dataset.go);
    return;
  }
  if (e.target.closest("#ai-support")) {
    e.preventDefault();
    tg?.HapticFeedback?.impactOccurred?.("light");
    document.getElementById("screen-home").querySelector(".assist")?.scrollIntoView({ behavior: "smooth", block: "center" });
    document.getElementById("ask-input")?.focus();
    return;
  }
  if (e.target.closest("#seen-all")) {
    document.getElementById("services")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});
/* Escape closes the topmost open layer: auth modal > ask sheet > room sheet */
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  try {
    if (!document.getElementById("auth-modal")?.hidden) { closeAuthModal(); return; }
    if (!document.getElementById("ask-sheet")?.hidden) { closeAsk(); return; }
    if (!document.getElementById("h-sheet")?.hidden) { closeSheet(); return; }
  } catch (_) {}
});

document.getElementById("acc-chip").addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  go("account");
});

/* ============ i18n ============ */

const LANGS = {
  en: {
    dir: "ltr",
    splashSub: "Services, beautifully simple.",
    splashTap: "tap to continue",
    heroBadge: "All services · one place",
    heroTitle: "Everything you need in Russia.",
    heroSub: "Money, housing, visas and education — in one place.",
    explore: "Explore Helpfy",
    coop: "Cooperation",
    supportCta: "Support",
    hsCoopS: "Partnerships that bring money, housing and study closer to people.",
    hsSupportS: "Pick a topic — instant answers first, a human after.",
    hsCo1: "Business & services", hsCo1s: "Exchange, housing and visa partners",
    hsCo2: "Advertising", hsCo2s: "Reach students and newcomers",
    hsCo3: "Content & translation", hsCo3s: "Guides, lessons and localisation",
    hsCo4: "Careers", hsCo4s: "Join the Helpfy team",
    hsSu1: "Ask Helpfy now", hsSu1s: "Instant answers, 24/7",
    hsSu2: "Report a problem", hsSu2s: "Something isn't working",
    hsSu3: "Account & access", hsSu3s: "Sign-in, data and profile",
    hsSu4: "Safety & privacy", hsSu4s: "How your data is handled",
    secTitle: "Services", appsKicker: "Four mini-apps \u00b7 one Helpfy",
    seeAll: "See all",
    tagExchange: "Finance",
    tagHome: "Real estate",
    tagVisa: "Visas",
    tagEdu: "Education",
    exchangeTitle: "Exchange",
    exchangeSub: "Ruble, Dollar & Tether to Toman",
    hamTitle: "Hamkhoonefy",
    hamSub: "Roommates & flats in Moscow",
    visaTitle: "Visafy",
    visaSub: "Student, tour & work visas",
    eduTitle: "Educational",
    eduSub: "Courses & language programs",
    cta: "Learn more",
    openEx: "Open Exchange",
    supportBtn: "AI-powered support",
    askTitle: "How can Helpfy help?",
    askSub: "Ask anything — get an instant answer.",
    askPh: "e.g. need a roommate in Moscow",
    chipRoom: "Find me a room in Moscow",
    chipVisa: "How do I get a student visa?",
    chipEx: "Where can I exchange to Toman?",
    chipEdu: "Find an English-taught course",
    comingSoon: "Coming soon.",
    footer: "Helpfy · AI-powered · 24/7",
    eyebrow: "Live Rates",
    headline: "Exchange to Toman", exGateT: "How do you want to exchange?", exGateS: "Live rates on either path.", exClubT: "Exchange Club", exClubS: "For club members", exRegT: "Regular exchange", exRegS: "No membership needed", exSwitch: "Switch",
    updated: "Rates update live",
    stripTitle: "1 unit → Toman",
    rubTitle: "Ruble → Toman",
    usdTitle: "Dollar → Toman",
    usdtTitle: "Tether → Toman",
    tomanWord: "Toman",
    refreshed: "Updated just now",
    note: "Toman = 10 IRR · live reference rates · market rates on request",
    housingKicker: "Housing · Moscow",
    housingTitle: "Roommates & verified flats",
    housingSub: "Filter by budget, metro line and move-in date. AI matches you to your place.",
    visaKicker: "Visas · Russia",
    visaTitle2: "Student, tour & work visas",
    visaSub2: "Invitations, checklists and timelines — managed end-to-end for Russia.",
    eduKicker0: "Courses · Russia",
    eduTitle2: "Language, dentistry & AI-in-Med",
    eduSub2: "Russian and English from A1 to C1, dentistry theory and AI in medicine.",
    platSoon: "Full platform experience is launching soon.",
    tabHome: "Home",
    tabEx: "Exchange",
    tabHousing: "Housing",
    tabVisa: "Visas",
    tabEdu: "Courses",
    authTitle: "Sign in to Helpfy",
    authSub: "One account for every service.",
    signInTab: "Sign in",
    signUpTab: "Sign up",
    fName: "Full name",
    fEmail: "Email",
    fPass: "Password",
    signInBtn: "Sign in",
    signUpBtn: "Create account",
    authTg: "Continue with Telegram",
    authOr: "or continue with",
    authGoogle: "Continue with Google",
    gTitle: "Choose an account",
    gSub: "to continue to Helpfy",
    gAdd: "Use another account",
    gCont: "Continue",
    gBack: "Back to sign in",
    authLock: "Protected · TensorCitizen",
    authErrName: "Please enter your full name",
    authErrEmail: "Enter a valid email",
    authErrPass: "Password must be at least 4 characters",
    authErrTg: "Telegram account not detected — sign up manually.",
    accActivity: "Your activity",
    accAsks: "AI assistant",
    accGuestName: "Browsing as a guest",
    accGuestSub: "Sign in to keep your progress across devices.",
    accSignIn: "Sign in",
    accB1T: "Your progress is saved",
    accB1S: "Courses, visa steps and listings stay where you left them.",
    accB2T: "One account, every device",
    accB2S: "Pick up on your phone where your laptop stopped.",
    accB3T: "Faster requests",
    accB3S: "Your details are ready before you ask.",
    memberSince: "Member since",
    signOut: "Sign out",
    signOutMsg: "Signed out.",
    welcome: "Welcome, {n}!"
  },
  ru: {
    dir: "ltr",
    splashSub: "Сервисы — красиво и просто.",
    splashTap: "нажмите, чтобы продолжить",
    heroBadge: "Все сервисы · в одном месте",
    heroTitle: "Всё нужное в России.",
    heroSub: "Деньги, жильё, визы и образование — в одном месте.",
    explore: "Открыть Helpfy",
    coop: "Сотрудничество",
    supportCta: "Поддержка",
    hsCoopS: "Партнёрства, которые делают деньги, жильё и учёбу ближе.",
    hsSupportS: "Выберите тему — сначала мгновенный ответ, затем человек.",
    hsCo1: "Бизнес и сервисы", hsCo1s: "Партнёры по обмену, жилью и визам",
    hsCo2: "Реклама", hsCo2s: "Доступ к студентам и новоприбывшим",
    hsCo3: "Контент и перевод", hsCo3s: "Гайды, уроки и локализация",
    hsCo4: "Карьера", hsCo4s: "Присоединяйтесь к команде",
    hsSu1: "Спросить Helpfy", hsSu1s: "Мгновенные ответы, 24/7",
    hsSu2: "Сообщить о проблеме", hsSu2s: "Что-то не работает",
    hsSu3: "Аккаунт и доступ", hsSu3s: "Вход, данные и профиль",
    hsSu4: "Безопасность и приватность", hsSu4s: "Как обрабатываются данные",
    secTitle: "Услуги", appsKicker: "\u0427\u0435\u0442\u044b\u0440\u0435 \u043c\u0438\u043d\u0438-\u043f\u0440\u0438\u043b\u043e\u0436\u0435\u043d\u0438\u044f \u00b7 \u043e\u0434\u0438\u043d Helpfy",
    seeAll: "Все",
    tagExchange: "Финансы",
    tagHome: "Недвижимость",
    tagVisa: "Визы",
    tagEdu: "Образование",
    exchangeTitle: "Обмен валют",
    exchangeSub: "Рубль, доллар и Tether в томаны",
    hamTitle: "Хамхунефи",
    hamSub: "Соседи и жильё в Москве",
    visaTitle: "Визафи",
    visaSub: "Студенческие, рабочие и туристические визы",
    eduTitle: "Образование",
    eduSub: "Курсы и языковые программы",
    cta: "Подробнее",
    openEx: "Открыть обмен",
    supportBtn: "Поддержка на ИИ",
    askTitle: "Чем помочь?",
    askSub: "Спросите что угодно — мгновенный ответ.",
    askPh: "напр. нужен сосед в Москве",
    chipRoom: "Найти комнату в Москве",
    chipVisa: "Как получить студенческую визу?",
    chipEx: "Где обменять в томаны?",
    chipEdu: "Найти курс на английском",
    comingSoon: "Скоро.",
    footer: "Хелпфи · ИИ-технологии · 24/7",
    eyebrow: "Живые курсы",
    headline: "Обмен в томаны", exGateT: "Как хотите обменять?", exGateS: "Актуальные курсы в любом случае.", exClubT: "Exchange Club", exClubS: "Для членов клуба", exRegT: "Обычный обмен", exRegS: "Без членства", exSwitch: "Сменить",
    updated: "Курсы обновляются в реальном времени",
    stripTitle: "1 единица → томаны",
    rubTitle: "Рубль → томан",
    usdTitle: "Доллар → томан",
    usdtTitle: "Tether → томан",
    tomanWord: "томан",
    refreshed: "Обновлено только что",
    note: "Томан = 10 иранских риалов · ориентировочные курсы · рыночный курс по запросу",
    housingKicker: "Жильё · Москва",
    housingTitle: "Соседи и проверенные квартиры",
    housingSub: "Фильтры по бюджету, метро и дате заезда. ИИ подберёт ваше жильё.",
    visaKicker: "Визы · Россия",
    visaTitle2: "Студенческие, туристические и рабочие визы",
    visaSub2: "Приглашения, документы и сроки — всё под ключ для России.",
    eduKicker0: "Курсы · Россия",
    eduTitle2: "Языки, стоматология и ИИ в медицине",
    eduSub2: "Русский и английский от A1 до C1, теория стоматологии и ИИ в медицине.",
    platSoon: "Полная версия платформы скоро.",
    tabHome: "Дом",
    tabEx: "Обмен",
    tabHousing: "Жильё",
    tabVisa: "Визы",
    tabEdu: "Курсы",
    authTitle: "Вход в Helpfy",
    authSub: "Один аккаунт для всех сервисов.",
    signInTab: "Вход",
    signUpTab: "Регистрация",
    fName: "Имя",
    fEmail: "Почта",
    fPass: "Пароль",
    signInBtn: "Войти",
    signUpBtn: "Создать аккаунт",
    authTg: "Войти через Telegram",
    authOr: "или",
    authGoogle: "Войти через Google",
    gTitle: "Выберите аккаунт",
    gSub: "для продолжения в Хелпфи",
    gAdd: "Другой аккаунт",
    gCont: "Продолжить",
    gBack: "Назад ко входу",
    authLock: "Защищено · TensorCitizen",
    authErrName: "Укажите имя",
    authErrEmail: "Введите корректную почту",
    authErrPass: "Пароль минимум 4 символа",
    authErrTg: "Аккаунт Telegram не найден — зарегистрируйтесь вручную.",
    accActivity: "Ваша активность",
    accAsks: "ИИ-ассистент",
    accGuestName: "Вы просматриваете как гость",
    accGuestSub: "Войдите, чтобы сохранить прогресс на всех устройствах.",
    accSignIn: "Войти",
    accB1T: "Прогресс сохраняется",
    accB1S: "Курсы, шаги по визе и объявления остаются на месте.",
    accB2T: "Один аккаунт на всех устройствах",
    accB2S: "Продолжайте с телефона там, где остановились.",
    accB3T: "Быстрые запросы",
    accB3S: "Данные уже заполнены — остаётся спросить.",
    memberSince: "С нами с",
    signOut: "Выйти",
    signOutMsg: "Вы вышли.",
    welcome: "Добро пожаловать, {n}!"
  },
  fa: {
    dir: "rtl",
    splashSub: "خدمات، ساده و زیبا.",
    splashTap: "برای ادامه ضربه بزنید",
    heroBadge: "همه خدمات · یک مکان",
    heroTitle: "هرچه در روسیه نیاز دارید.",
    heroSub: "پول، مسکن، ویزا و آموزش — در یک مکان.",
    explore: "مشاهده هلپفای",
    coop: "همکاری با ما",
    supportCta: "پشتیبانی",
    hsCoopS: "همکاری‌هایی که پول، مسکن و تحصیل را به مردم نزدیک‌تر می‌کند.",
    hsSupportS: "یک موضوع انتخاب کنید — اول پاسخ فوری، بعد یک انسان.",
    hsCo1: "کسب‌وکار و خدمات", hsCo1s: "همکار در ارز، مسکن و ویزا",
    hsCo2: "تبلیغات", hsCo2s: "دسترسی به دانشجوها و تازه‌واردها",
    hsCo3: "محتوا و ترجمه", hsCo3s: "راهنما، درس و بومی‌سازی",
    hsCo4: "فرصت‌های شغلی", hsCo4s: "به تیم هلپفای بپیوندید",
    hsSu1: "همین حالا از هلپفای بپرسید", hsSu1s: "پاسخ فوری، ۲۴ ساعته",
    hsSu2: "گزارش مشکل", hsSu2s: "چیزی درست کار نمی‌کند",
    hsSu3: "حساب و دسترسی", hsSu3s: "ورود، داده و پروفایل",
    hsSu4: "امنیت و حریم خصوصی", hsSu4s: "داده‌های شما چگونه مدیریت می‌شود",
    secTitle: "خدمات", appsKicker: "\u0686\u0647\u0627\u0631 \u0645\u06cc\u0646\u06cc\u200c\u0627\u067e \u00b7 \u06cc\u06a9 \u0647\u0644\u067e\u06cc",
    seeAll: "همه",
    tagExchange: "مالی",
    tagHome: "املاک",
    tagVisa: "ویزا",
    tagEdu: "آموزش",
    exchangeTitle: "صرافی",
    exchangeSub: "روبل، دلار و تتر به تومان",
    hamTitle: "هم‌خانه‌فی",
    hamSub: "هم‌خانه و آپارتمان در مسکو",
    visaTitle: "ویزافای",
    visaSub: "ویزای دانشجویی، کاری و توریستی",
    eduTitle: "آموزشی",
    eduSub: "دوره‌ها و برنامه‌های زبان",
    cta: "بیشتر بدانید",
    openEx: "ورود به صرافی",
    supportBtn: "پشتیبانی مبتنی بر هوش مصنوعی",
    askTitle: "چطور کمکتان کنم؟",
    askSub: "هرچه می‌خواهید بپرسید — پاسخ فوری.",
    askPh: "مثلاً هم‌خانه در مسکو می‌خواهم",
    chipRoom: "در مسکو اتاق پیدا کن",
    chipVisa: "ویزای دانشجویی چطور بگیرم؟",
    chipEx: "کجا به تومان تبدیل کنم؟",
    chipEdu: "دوره انگلیسی‌زبان پیدا کن",
    comingSoon: "به‌زودی.",
    footer: "هلپفی · هوش مصنوعی · ۲۴/۷",
    eyebrow: "نرخ لحظه‌ای",
    headline: "تبدیل به تومان", exGateT: "چطور می‌خواهید تبدیل کنید؟", exGateS: "نرخ‌های زنده در هر دو مسیر.", exClubT: "Exchange Club", exClubS: "برای اعضای باشگاه", exRegT: "تبدیل عادی", exRegS: "بدون نیاز به عضویت", exSwitch: "تغییر",
    updated: "به‌روزرسانی زنده نرخ‌ها",
    stripTitle: "۱ واحد ← تومان",
    rubTitle: "روبل ← تومان",
    usdTitle: "دلار ← تومان",
    usdtTitle: "تتر ← تومان",
    tomanWord: "تومان",
    refreshed: "تازه به‌روزرسانی شد",
    note: "تومان = ۱۰ ریال ایران · نرخ مرجع زنده · نرخ بازار در صورت درخواست",
    housingKicker: "مسکن · مسکو",
    housingTitle: "هم‌خانه و آپارتمان تأییدشده",
    housingSub: "فیلتر بر اساس بودجه، خط مترو و تاریخ ورود. هوش مصنوعی شما را به خانه‌تان می‌رساند.",
    visaKicker: "ویزا · روسیه",
    visaTitle2: "ویزای دانشجویی، توریستی و کاری",
    visaSub2: "دعوت‌نامه، مدارک و زمان‌بندی — از ابتدا تا انتها برای روسیه.",
    eduKicker0: "دوره‌ها · روسیه",
    eduTitle2: "زبان، دندان‌پزشکی و هوش مصنوعی در پزشکی",
    eduSub2: "روسی و انگلیسی A1 تا C1، تئوری دندان‌پزشکی و هوش مصنوعی در پزشکی.",
    platSoon: "تجربه کامل پلتفرم به‌زودی عرضه می‌شود.",
    tabHome: "خانه",
    tabEx: "صرافی",
    tabHousing: "مسکن",
    tabVisa: "ویزا",
    tabEdu: "دوره‌ها",
    authTitle: "ورود به هلپفی",
    authSub: "یک حساب برای همه خدمات.",
    signInTab: "ورود",
    signUpTab: "ثبت‌نام",
    fName: "نام کامل",
    fEmail: "ایمیل",
    fPass: "رمز عبور",
    signInBtn: "ورود",
    signUpBtn: "ایجاد حساب",
    authTg: "ادامه با تلگرام",
    authOr: "یا",
    authGoogle: "ادامه با گوگل",
    gTitle: "یک حساب انتخاب کنید",
    gSub: "برای ادامه در هلپفی",
    gAdd: "حساب دیگری",
    gCont: "ادامه",
    gBack: "بازگشت به ورود",
    authLock: "محافظت‌شده · TensorCitizen",
    authErrName: "لطفاً نام کامل را وارد کنید",
    authErrEmail: "ایمیل معتبر وارد کنید",
    authErrPass: "رمز عبور حداقل ۴ کاراکتر",
    authErrTg: "حساب تلگرام پیدا نشد — دستی ثبت‌نام کنید.",
    accActivity: "فعالیت شما",
    accAsks: "دستیار هوش مصنوعی",
    accGuestName: "در حال مرور به‌عنوان مهمان",
    accGuestSub: "برای ذخیره پیشرفت روی همه دستگاه‌ها وارد شوید.",
    accSignIn: "ورود",
    accB1T: "پیشرفت شما ذخیره می‌شود",
    accB1S: "دوره‌ها، مراحل ویزا و آگهی‌ها سر جای خود می‌مانند.",
    accB2T: "یک حساب، همه دستگاه‌ها",
    accB2S: "از گوشی همان‌جایی ادامه دهید که رها کردید.",
    accB3T: "درخواست‌های سریع‌تر",
    accB3S: "اطلاعات شما پیش از پرسیدن آماده است.",
    memberSince: "عضو از",
    signOut: "خروج",
    signOutMsg: "خارج شدید.",
    welcome: "خوش آمدید، {n}!"
  }
};

const tNow = () => t;

/* platform feature copy (shared per platform) */
const PLATS = {
  housing: {
    en: [["Verified listings", "Every flat and tenant is checked before it goes live."],
         ["Smart filters", "Budget, metro line and move-in date — exactly your match."],
         ["AI roommate match", "Get matched to compatible roommates instantly."]],
    ru: [["Проверенные объекты", "Квартиры и соседи проходят проверку до публикации."],
         ["Умные фильтры", "Бюджет, линия метро и дата заезда — точно под вас."],
         ["Подбор соседей на ИИ", "Совместимые соседи находятся мгновенно."]],
    fa: [["لیست تأییدشده", "هر آپارتمان و هم‌خانه قبل از انتشار بررسی می‌شود."],
         ["فیلتر هوشمند", "بودجه، خط مترو و تاریخ ورود — دقیقاً برای شما."],
         ["پیشنهاد هم‌خانه با هوش مصنوعی", "هم‌خانه‌های سازگار فوراً پیشنهاد می‌شوند."]]
  },
  visa: {
    en: [["Three visa tracks", "Student, tourist and work — each with a step-by-step flow."],
         ["Invitation + checklist", "We prepare the invitation and your full document list."],
         ["Appointment & timing", "Submission slots and clear timelines, tracked for you."]],
    ru: [["Три направления", "Студенческая, туристическая и рабочая — пошагово."],
         ["Приглашение и чек-лист", "Готовим приглашение и полный список документов."],
         ["Запись и сроки", "Окна подачи и понятные сроки — всё отслеживается."]],
    fa: [["سه مسیر ویزا", "دانشجویی، توریستی و کاری — هر کدام گام‌به‌گام."],
         ["دعوت‌نامه و چک‌لیست", "دعوت‌نامه و فهرست کامل مدارک را آماده می‌کنیم."],
         ["نوبت و زمان‌بندی", "وقت ارسال و زمان‌بندی مشخص، همه پیگیری می‌شود."]]
  },
  education: {
    en: [["Language A1–C1", "Russian & English courses, online or in Moscow."],
         ["Dentistry theory", "A full curriculum for future doctors."],
         ["AI in Medicine", "Imaging, diagnostics and hands-on medical AI projects."]],
    ru: [["Языки A1–C1", "Курсы русского и английского — онлайн или в Москве."],
         ["Теория стоматологии", "Полная программа для будущих врачей."],
         ["ИИ в медицине", "Изображения, диагностика и практические проекты."]],
    fa: [["زبان A1 تا C1", "دوره‌های روسی و انگلیسی — آنلاین یا در مسکو."],
         ["تئوری دندان‌پزشکی", "برنامه کامل برای پزشکان آینده."],
         ["هوش مصنوعی در پزشکی", "تصویربرداری، تشخیص و پروژه‌های عملی پزشکی."]]
  }
};

function fillPlatformFeats(code) {
  for (const cat in PLATS) {
    const feats = PLATS[cat][code] || PLATS[cat].en;
    const scr = document.getElementById(SCREENS[cat]);
    if (!scr) continue;
    scr.querySelectorAll(".plat-feat").forEach((f, i) => {
      const ft = feats[i];
      if (!ft) return;
      f.querySelector("b").textContent = ft[0];
      f.querySelector("span").textContent = ft[1];
    });
  }
}

function applyLang(code) {
  t = Object.assign({}, LANGS[code] || LANGS.en, GROWTH_T[code] || GROWTH_T.en);
  const doc = document.documentElement;
  doc.dir = t.dir;
  document.documentElement.lang = code;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (t[key] !== undefined) el.textContent = t[key];
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const key = el.dataset.i18nTitle;
    if (t[key] !== undefined) el.title = t[key];
  });
  document.querySelectorAll(".lang-btn, .lang-opt").forEach((el) => el.classList.remove("active"));
  const codeEl = document.querySelector("#lang-btn .lang-code");
  if (codeEl) codeEl.textContent = code.toUpperCase();
  document.querySelectorAll(".lang-opt").forEach((o) => o.classList.toggle("active", o.dataset.lang === code));
  const input = document.getElementById("ask-input");
  if (input && t.askPh) input.placeholder = t.askPh;
  const tutIn = document.getElementById("tut-in");
  if (tutIn && t.tutPh) tutIn.placeholder = t.tutPh;
  const ocIn = document.getElementById("offer-contact");
  if (ocIn && t.ofContactPh) ocIn.placeholder = t.ofContactPh;
  if (authSubmit && authMode === "signup") authSubmit.textContent = t.signUpBtn;
  const tgLabel = document.getElementById("auth-tg-label");
  if (tgLabel) tgLabel.textContent = tgu ? `${t.authTg} · ${tgu.first_name || ""}${tgu.last_name ? " " + tgu.last_name : ""}` : t.authTg;
  fillPlatformFeats(code);
  renderHousing();
  renderVTracks();
  renderVPanel();
  renderCourses();
  renderEduDetail();
  renderEduStats();
  renderTutor();
  renderOffer();
  renderAccountContent();
  renderExchange();
  renderHome();
  renderHomeGreeting();
  renderQuiz();
  renderVGate();
  try { localStorage.setItem("helpfy_lang", code); } catch (_) {}
}

const langBtn = document.getElementById("lang-btn");
const langMenu = document.getElementById("lang-menu");
function closeLangMenu() {
  langBtn.classList.remove("open");
  langBtn.setAttribute("aria-expanded", "false");
  langMenu.hidden = true;
}
langBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  tg?.HapticFeedback?.impactOccurred?.("light");
  if (langMenu.hidden) {
    langBtn.classList.add("open");
    langBtn.setAttribute("aria-expanded", "true");
    langMenu.hidden = false;
  } else {
    closeLangMenu();
  }
});
document.querySelectorAll(".lang-opt").forEach((o) =>
  o.addEventListener("click", () => {
    tg?.HapticFeedback?.impactOccurred?.("light");
    applyLang(o.dataset.lang);
    closeLangMenu();
  })
);
document.addEventListener("click", (e) => {
  if (!langMenu.hidden && !e.target.closest(".lang-wrap")) closeLangMenu();
});
document.addEventListener("scroll", closeLangMenu, true);

let saved = "en";
try { saved = localStorage.getItem("helpfy_lang") || "en"; } catch (_) {}

/* ============ ACCOUNT SCREEN ============ */

const ACC_CATS = ["exchange", "housing", "visa", "education"];
const PLAT_NAME = {
  housing: { en: "Hamkhoonefy", ru: "Хамхунефи", fa: "هم‌خانه‌فی" },
  visa: { en: "Visafy", ru: "Визафи", fa: "ویزافای" },
  exchange: { en: "Exchangefy", ru: "Эксчейнджфи", fa: "اکس‌چنج‌فای" },
  education: { en: "Educational", ru: "Эдьюкейшнл", fa: "آموزشی" }
};
const GO_LABEL = { en: "Open", ru: "Открыть", fa: "باز کردن" };

function renderAccChip() {
  const chip = document.getElementById("acc-initial");
  const initial = auth.user ? (auth.user.name || "U").trim().charAt(0).toUpperCase() : "?";
  const myPhoto = (typeof profGet === "function") ? (profGet().photo || "") : "";
  if (auth.user && myPhoto) chip.innerHTML = `<img class="acc-img" src="${myPhoto}" alt="">`;
  else chip.textContent = initial;
  chip.parentElement.classList.toggle("on", !!auth.user);
  chip.parentElement.hidden = !auth.user;
  const authPill = document.getElementById("acc-auth");
  if (authPill) authPill.hidden = !!auth.user;
  const hv = document.getElementById("hm-av-letter");
  if (hv) { hv.hidden = !auth.user; hv.textContent = initial; }
  const hmAv = document.getElementById("hm-av");
  if (hmAv) {
    hmAv.classList.toggle("on", !!auth.user);
    const ic = hmAv.querySelector("svg");
    if (ic) ic.style.display = auth.user ? "none" : "";
  }
}

function memberDate(ts) {
  if (!ts) return null;
  const d = new Date(ts);
  const opts = document.documentElement.lang === "fa"
    ? { year: "numeric", month: "long" }
    : { year: "numeric", month: "short" };
  return d.toLocaleDateString(document.documentElement.lang === "fa" ? "fa-IR" : "en-US", opts);
}

function renderAccountContent() {
  const t = tNow();
  const avatar = document.getElementById("acc-avatar");
  const nameEl = document.getElementById("acc-name");
  const emailEl = document.getElementById("acc-email");
  const sinceEl = document.getElementById("acc-since");
  const statsEl = document.getElementById("acc-stats");
  const authLogo = document.getElementById("auth-logo");
  if (authLogo && typeof stickerAvatar === "function") {
    authLogo.innerHTML = stickerAvatar("helpfy", "stk-float", { mint: true });
    authLogo.classList.add("stk-hold");
  }

  if (!auth.user) {
    const gp = (typeof hxProfile === "function" ? hxProfile() : {}) || {};
    avatar.innerHTML = stickerAvatar(gp.name || "salam", "", stkOpts({ tone: gp.tone, shape: gp.shape, name: gp.name || "salam" }));
    avatar.classList.add("acc-avatar--guest", "stk-hold");
    nameEl.textContent = t.accGuestName || "Browsing as a guest";
    emailEl.textContent = t.accGuestSub || "Sign in to keep your progress across devices.";
    if (sinceEl) { sinceEl.hidden = true; sinceEl.textContent = ""; }
    const title = document.getElementById("acc-activity-title");
    if (title) title.hidden = true;
    const exp = document.getElementById("data-export");
    const out = document.getElementById("sign-out");
    if (exp) exp.hidden = true;
    if (out) out.hidden = true;
    statsEl.innerHTML = "";
    const guestCard = document.getElementById("acc-guest");
    if (guestCard) guestCard.hidden = false;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "acc-signin";
    btn.textContent = t.accSignIn || t.signInTab || "Sign in";
    btn.addEventListener("click", () => { try { openAuthModal(); } catch (_) {} });
    statsEl.appendChild(btn);
    return;
  }

  if (sinceEl) sinceEl.hidden = false;
  avatar.classList.remove("acc-avatar--guest");
  const guestEl = document.getElementById("acc-guest");
  if (guestEl) guestEl.hidden = true;
  const titleEl = document.getElementById("acc-activity-title");
  if (titleEl) titleEl.hidden = false;
  const expEl = document.getElementById("data-export");
  const outEl = document.getElementById("sign-out");
  if (expEl) expEl.hidden = false;
  if (outEl) outEl.hidden = false;

  const myPhoto2 = (typeof profGet === "function") ? (profGet().photo || "") : "";
  const ap = (typeof hxProfile === "function" ? hxProfile() : {}) || {};
  const an = auth.user.name || "salam";
  avatar.innerHTML = myPhoto2
    ? `<img class="acc-img" src="${myPhoto2}" alt="">`
    : stickerAvatar(an, "", stkOpts({ tone: ap.tone, shape: ap.shape, name: an }));
  avatar.classList.add("stk-hold");
  nameEl.textContent = auth.user.name;
  emailEl.textContent = auth.user.email;
  sinceEl.textContent = auth.user.ts ? `${t.memberSince} ${memberDate(auth.user.ts)}` : t.authTg;

  const { lang } = document.documentElement;
  const ACC_DOT = { exchange: "#FF9F0A", housing: "#F2552F", visa: "#5C4BE6", education: "#F0387D" };
  const rows = ACC_CATS.map((cat) => {
    const n = memory.visits && memory.visits[cat] ? memory.visits[cat] : 0;
    return `<div class="acc-stat"><span class="acc-ic" style="background:${ACC_DOT[cat] || "var(--ink)"}"></span><span class="acc-lb">${PLAT_NAME[cat][lang] || PLAT_NAME[cat].en}</span><b>${n}</b></div>`;
  }).join("");
  const asks = memory.history && memory.history.length ? memory.history.length : 0;
  let extra = "";
  if (hReqs && hReqs.length) extra += `<div class="acc-stat"><span class="acc-ic" style="background:#C96A4A"></span><span class="acc-lb">${t.accReq}</span><b>${hReqs.length}</b></div>`;
  if (enrolledCourses && enrolledCourses.length) extra += `<div class="acc-stat"><span class="acc-ic" style="background:#E67B2F"></span><span class="acc-lb">${t.accCourses}</span><b>${enrolledCourses.length}</b></div>`;
  if (vState && vState.submitted) extra += `<div class="acc-stat"><span class="acc-ic" style="background:#176B52"></span><span class="acc-lb">${t.accVisa}</span><b>1</b></div>`;
  statsEl.innerHTML = rows + `<div class="acc-stat acc-ai"><span class="acc-ic" style="background:var(--ink)"></span><span class="acc-lb">${t.accAsks}</span><b>${asks}</b></div>` + extra;
  try {
    const oj = JSON.parse(localStorage.getItem("helpfy_offer") || "null");
    if (oj && oj.ts) statsEl.innerHTML += `<div class="acc-stat"><span class="acc-ic" style="background:#E67B2F"></span><span class="acc-lb">${t.anJoined || "Founding-100 place"}</span><b>1</b></div>`;
  } catch (_) {}
  try { renderWeekDash(statsEl); } catch (_) {}
}
/* ---- Weekly dashboard: real aggregates from the local event log ----
   Honest scope: counts events ON THIS DEVICE from the last 7 days. */
function renderWeekDash(statsEl) {
  const t = tNow();
  let arr = [];
  try { arr = JSON.parse(localStorage.getItem("helpfy_events") || "[]"); } catch (_) {}
  const cut = Date.now() - 7 * 864e5;
  const wk = arr.filter((e) => e.t >= cut);
  const cnt = (cat, act) => wk.filter((e) => e.cat === cat && (!act || e.act === act)).length;
  const views = cnt("nav");
  const conv = cnt("edu", "enroll") + cnt("edu", "lesson_done") + cnt("edu", "cert_view") + cnt("housing", "contact") + cnt("housing", "request") + cnt("exchange", "order") + cnt("visa", "submit") + cnt("offer", "join");
  const refs = {};
  wk.forEach((e) => { if (e.ref) refs[e.ref] = (refs[e.ref] || 0) + 1; });
  const topRef = Object.keys(refs).sort((a, b) => refs[b] - refs[a])[0] || "";
  const row = (lb, v) => `<div class="acc-stat"><span class="acc-ic" style="background:var(--ink)"></span><span class="acc-lb">${lb}</span><b>${v}</b></div>`;
  statsEl.innerHTML += `<div class="acc-head2" style="margin-top:14px">${t.anWeek || "This week · this device"}</div>` +
    (wk.length ? row(t.anViews || "Screen views", views) + row(t.anConv || "Key actions", conv) + (topRef ? row(t.anRef || "Top source", topRef + " · " + refs[topRef]) : "") : row(t.anNoData || "No activity yet", "—"));
}
document.getElementById("data-export")?.addEventListener("click", () => {
  const t = tNow();
  let ev = [], offer = null;
  try { ev = JSON.parse(localStorage.getItem("helpfy_events") || "[]"); } catch (_) {}
  try { offer = JSON.parse(localStorage.getItem("helpfy_offer") || "null"); } catch (_) {}
  const data = { v: 1, ts: Date.now(), ref: helpfyRef, profile: (typeof profGet === "function" ? profGet() : {}), events: ev, edu_prog: (typeof eduProg !== "undefined" ? eduProg : {}), edu_game: (typeof eduGame !== "undefined" ? eduGame : {}), offer, courses: (typeof enrolledCourses !== "undefined" ? enrolledCourses : []) };
  const s = JSON.stringify(data);
  const done = () => toast(t.anCopied || "Copied — paste it anywhere", 2200);
  tg?.HapticFeedback?.notificationOccurred?.("success");
  logEv("account", "export", "");
  if (navigator.clipboard?.writeText) navigator.clipboard.writeText(s).then(done).catch(() => toast(s.slice(0, 120), 3000));
  else toast(s.slice(0, 120), 3000);
});

/* ============ ASK HELPFY AI — rule-based RAG + agentic memory ============
   Engine: company knowledge rules (KB) + live finance data (RAG source).
   Retrieval: NLU translates complex speech → simple rule tokens → weighted scoring. */

const KB = {
  en: [
    { k: "housing_flats", w: ["flat", "apartment", "housing", "accommodation", "moscow flat", "live", "stay", "dorm", "rent a room"],
      t: "Hamkhoonefy — flats",
      a: "Verified flats in Moscow, filtered by budget, metro line and move-in date.",
      facts: ["Live listings · AI match", "Free to browse", "New inventory daily"] },
    { k: "housing_roommate", w: ["roommate", "room mate", "flatmate", "housemate", "share flat", "room in moscow", "friends"],
      t: "Hamkhoonefy — roommates",
      a: "Vetted roommates or share your flat — both sides verified.",
      facts: ["Budget & area filters", "Move-in date sync", "Per-user ratings"] },
    { k: "visa_student", w: ["student", "study", "university", "письмо", "invitation russia"],
      t: "Visafy — student visa",
      a: "Russian student visa handled end-to-end: invitation, docs, timeline.",
      facts: ["Invitation managed", "Checklist provided", "~7–10 working days"] },
    { k: "visa_tourist", w: ["tourist", "tourism", "tour", "travel", "sightseeing"],
      t: "Visafy — tourist visa",
      a: "Tourist visa package — invitation, voucher, appointment booking.",
      facts: ["1 & 2 entry options", "Hotel voucher included"] },
    { k: "visa_work", w: ["work", "job", "labor", "employer", "migration", "work permit"],
      t: "Visafy — work visa",
      a: "Work permits + migration support for Russia, guided step by step.",
      facts: ["Employer paperwork handled", "Work & residence covered"] },
    { k: "exchange", w: ["exchange", "currency", "money", "transfer", "ruble", "dollar", "tether", "usdt", "toman", "usd to", "rub to", "send money", "rate", "euro", "euros", "pound", "pounds", "yuan", "bucks", "quid"],
      t: "Exchangefy — live rates",
      a: "Rates pulled from the market right now — no guesswork.",
      facts: ["Auto-updates every minute", "Offline fallback rates"],
      live: true },
    { k: "education_russian", w: ["russian", "русс", "russian course", "learn russian"],
      t: "Educational — Russian",
      a: "Russian courses, A1–C1, online or in Moscow.",
      facts: ["Small groups · native teachers", "Flexible schedule"] },
    { k: "education_english", w: ["english", "англи", "english course", "learn english"],
      t: "Educational — English",
      a: "English courses from A1 to C1, including exam prep.",
      facts: ["IELTS prep track", "Conversation clubs"] },
    { k: "education_dentistry", w: ["dentistry", "dental", "stomatology", "medicine"],
      t: "Educational — Dentistry",
      a: "Dentistry theory programs for aspiring doctors.",
      facts: ["Full curriculum", "AI-backed study tools"] },
    { k: "education_ai", w: ["ai", "ai in medicine", "machine learning", "medicine ai"],
      t: "Educational — AI in Med",
      a: "AI-in-medicine courses: medical imaging, diagnostics, tools.",
      facts: ["Hands-on projects", "Moscow or online"] },
    { k: "housing_budget", w: ["budget", "cheap", "under", "affordable", "below"],
      t: "Hamkhoonefy — budget search",
      a: "Open the Housing tab and filter by budget chips — prices shown in rubles and Toman.",
      facts: ["Budget chips up to 50k ₽", "Request a room in one tap", "AI match on every listing"] },
    { k: "course_offer", w: ["courses", "catalog", "what courses", "enroll", "offers", "take a course"],
      t: "Educational — catalog",
      a: "Every course has its own card with level, weeks and price — enroll directly from the Courses tab.",
      facts: ["Russian A1–C1", "Dentistry theory", "AI in medicine"] },
    { k: "greeting", w: ["hello", "good morning", "good evening", "thanks", "thank you", "goodbye", "bye"],
      t: "Hello! What do you need?",
      a: "Ask me about exchange rates, housing, visas or courses — I answer from market data + company knowledge.",
      facts: ["Real-time market data", "Short & sharp answers"] },
    { k: "support", w: ["support", "contact", "problem", "issue", "complaint", "admin", "hotline", "helpdesk", "broken", "not working", "bug", "error", "crash"],
      t: "Help & support",
      a: "Describe your problem right here in a few words — I'll take you to the right place: money, housing, visa or study.",
      facts: ["I understand EN / RU / FA", "Short & sharp answers"] },
    { k: "cooperation", w: ["cooperation", "cooperate", "collaborate", "collaboration", "partnership", "partner", "advertise", "advertising", "sponsor", "sponsorship", "vacancy", "career", "careers", "hiring", "contributor"],
      t: "Cooperation with Helpfy",
      a: "Four tracks: business & services, advertising, content & translation, careers. Tell me which one fits — I'll route it to the team with the details you already gave.",
      facts: ["Business · ads · content · jobs", "Reply in 2 business days"] },
    { k: "account", w: ["account", "profile", "sign in", "signin", "log in", "login", "sign out", "logout", "register", "my data"],
      t: "Your account",
      a: "Tap the avatar at the top-right to open your account: requests, enrollments, visa status and sign-out.",
      facts: ["One tap away", "Synced on this device"] },
    { k: "visa_docs", w: ["documents", "document", "checklist", "papers", "paperwork", "requirements", "requirement"],
      t: "Visafy — documents",
      a: "Every application shows a checklist: tick what you have, upload a photo, or mark 'Don't have' — submit when all are resolved.",
      facts: ["Photo upload per document", "'Don't have' is allowed"] },
    { k: "visa_invite", w: ["invitation", "invite", "invited", "invitational", "invitation letter", "letter of invitation", "visa invitation", "visa invite"],
      t: "Visafy — invitation",
      a: "Student invitations come from your university after acceptance. Finish admission first, then open your Visa File.",
      facts: ["Acceptance first", "Saved in the app", "Then apply for visa"] },
    { k: "education_uni", w: ["university", "universities", "sechenov", "rudn", "kazan federal", "spbu", "hse", "institute", "admission", "admissions", "apply", "enrolment"],
      t: "Education — universities",
      a: "Browse Sechenov, RUDN, Kazan Federal and more: programs, tuition, deadlines and match % — start the application inside.",
      facts: ["6 universities", "Match score", "Deadlines included"] },
    { k: "education_scholar", w: ["scholarship", "scholarships", "free study", "study free", "funding", "stipend"],
      t: "Education — scholarships",
      a: "RUDN, Kazan Federal and Novosibirsk State offer scholarships. Check their profiles and apply early.",
      facts: ["RUDN · KFU · NSU", "Apply early"] },
    { k: "education_deadline", w: ["deadline", "deadlines", "closing", "last date", "until when"],
      t: "Education — deadlines",
      a: "Each university has its own deadline (e.g. Sechenov ≈ Aug 15). Open its profile — don't wait for August.",
      facts: ["Per-university dates", "Intake every year"] },
    { k: "settings_lang", w: ["app language", "switch language", "change language", "persian", "interface language"],
      t: "App language",
      a: "Tap EN / RU / FA at the top bar — the whole app switches instantly, Persian flips to RTL.",
      facts: ["3 languages", "Instant switch"] }
  ],
  ru: [
    { k: "housing_flats", w: ["квартир", "жиль", "аренд", "москв", "снять", "метро", "общежити", "рядом"],
      t: "Хамхунефи — квартиры",
      a: "Проверенные квартиры в Москве: фильтры по бюджету, метро и дате заезда.",
      facts: ["Живые объявления · подбор ИИ", "Бесплатный поиск", "Новые варианты каждый день"] },
    { k: "housing_roommate", w: ["сосед", "соседи", "комнат", "поделить"],
      t: "Хамхунефи — соседи",
      a: "Проверенные соседи или сдайте свою комнату — обе стороны верифицированы.",
      facts: ["Фильтры по бюджету и району", "Синхронизация даты заезда", "Рейтинги пользователей"] },
    { k: "visa_student", w: ["студен", "учёб", "универ", "приглашен"],
      t: "Визафи — студенческая виза",
      a: "Студенческая виза в Россию под ключ: приглашение, документы, сроки.",
      facts: ["Приглашение берём на себя", "Чек-лист документов", "≈7–10 рабочих дней"] },
    { k: "visa_tourist", w: ["тури", "поезд", "путешестви", "туры"],
      t: "Визафи — туристическая виза",
      a: "Туристическая виза: приглашение, ваучер, запись на подачу.",
      facts: ["Однократный и двукратный въезд", "Гостиничный ваучер"] },
    { k: "visa_work", w: ["рабоч", "труд", "работодател", "миграц", "разрешен"],
      t: "Визафи — рабочая виза",
      a: "Рабочие разрешения и миграционная поддержка шаг за шагом.",
      facts: ["Пакет для работодателя", "Работа и ВНЖ закрыты"] },
    { k: "exchange", w: ["обмен", "валю", "деньг", "перевод", "рубль", "доллар", "тетер", "томан", "курс", "евро", "фунт", "юань", "йен", "бакс"],
      t: "Эксчейнджфи — живые курсы",
      a: "Курсы прямо с рынка прямо сейчас — без предположений.",
      facts: ["Обновление каждую минуту", "Резервные курсы офлайн"],
      live: true },
    { k: "education_russian", w: ["русск", "русский язык", "курс рус", "выуч"],
      t: "Образование — русский",
      a: "Курсы русского A1–C1 — онлайн или в Москве.",
      facts: ["Малые группы · носители", "Гибкое расписание"] },
    { k: "education_english", w: ["англ", "английск", "курс англ"],
      t: "Образование — английский",
      a: "Курсы английского A1–C1, включая подготовку к экзаменам.",
      facts: ["Поток IELTS", "Разговорные клубы"] },
    { k: "education_dentistry", w: ["стоматолог", "стоматологи", "медицин"],
      t: "Образование — стоматология",
      a: "Теория стоматологии для будущих врачей.",
      facts: ["Полная программа", "ИИ-инструменты для учёбы"] },
    { k: "education_ai", w: ["ии", "искусствен", "ии в медицине", "машин"],
      t: "Образование — ИИ в медицине",
      a: "Курсы ИИ в медицине: диагностика изображений, инструменты.",
      facts: ["Практические проекты", "Москва или онлайн"] },
    { k: "housing_budget", w: ["бюджет", "дешев", "недорог", "недорого", "доступн"],
      t: "Хамхунефи — поиск по бюджету",
      a: "Откройте вкладку «Жильё» и фильтруйте по бюджету — цены в рублях и томанах.",
      facts: ["Фильтры до 50k ₽", "Отклик в один тап", "Подбор ИИ для каждого варианта"] },
    { k: "course_offer", w: ["курс", "каталог", "записаться", "какие курсы", "обучение"],
      t: "Образование — каталог",
      a: "У каждого курса своя карточка: уровень, недели, цена. Запись прямо во вкладке «Курсы».",
      facts: ["Русский A1–C1", "Теория стоматологии", "ИИ в медицине"] },
    { k: "greeting", w: ["привет", "здравствуйте", "спасибо", "доброе утро", "добрый вечер", "до свидания"],
      t: "Привет! Чем помочь?",
      a: "Спросите про курсы валют, жильё, визы или курсы — отвечаю по живым данным и знаниям компании.",
      facts: ["Живые курсы", "Коротко и по делу"] },
    { k: "support", w: ["поддержк", "связаться", "проблем", "жалоб", "админ", "помощь", "не работа", "ошибк", "сломал", "баг", "глюк"],
      t: "Помощь и поддержка",
      a: "Опишите проблему парой слов — направлю куда нужно: деньги, жильё, виза или учёба.",
      facts: ["Понимаю EN / RU / FA", "Коротко и по делу"] },
    { k: "cooperation", w: ["сотрудничеств", "сотрудничать", "партнёр", "партнер", "партнёрств", "партнерств", "реклам", "спонсор", "ваканс", "карьер", "нанимать"],
      t: "Сотрудничество с Helpfy",
      a: "Четыре направления: бизнес и сервисы, реклама, контент и перевод, карьера. Скажите, какое ближе — передам команде вместе с деталями.",
      facts: ["Бизнес · реклама · контент · работа", "Ответ в течение 2 рабочих дней"] },
    { k: "account", w: ["аккаунт", "профиль", "войти", "выйти", "регистрац", "мои данные"],
      t: "Ваш аккаунт",
      a: "Нажмите на аватар справа вверху: заявки, записи на курсы, статус визы и выход.",
      facts: ["В один тап", "Синхронизация на устройстве"] },
    { k: "visa_docs", w: ["документ", "чек-лист", "чеклист", "бумаг", "справк", "требован"],
      t: "Визафи — документы",
      a: "В каждой заявке есть чек-лист: отмечайте готовое, загружайте фото или ставьте «Нет документа» — отправляйте, когда всё закрыто.",
      facts: ["Загрузка фото к документу", "«Нет документа» — можно"] },
    { k: "visa_invite", w: ["приглашение", "пригласительное", "инвайт", "визовое приглашение"],
      t: "Визафи — приглашение",
      a: "Студенческие приглашения выдаёт университет после зачисления. Сначала поступление, потом Visa File.",
      facts: ["Сначала зачисление", "Хранится в приложении", "Затем подача на визу"] },
    { k: "education_uni", w: ["университет", "университеты", "сеченов", "рудн", "казанский федеральный", "спбгу", "институт", "поступление", "поступить"],
      t: "Образование — университеты",
      a: "Сеченов, РУДН, КФУ и другие: программы, цены, дедлайны и % совпадения — поступление внутри.",
      facts: ["6 университетов", "Оценка совпадения", "Дедлайны указаны"] },
    { k: "education_scholar", w: ["стипенди", "стипендия", "бесплатн"],
      t: "Образование — стипендии",
      a: "РУДН, КФУ и НовГУ дают стипендии. Смотрите профили и подавайтесь раньше.",
      facts: ["РУДН · КФУ · НовГУ", "Подавайтесь раньше"] },
    { k: "education_deadline", w: ["дедлайн", "когда заканчивается", "до какого", "последний срок"],
      t: "Образование — дедлайны",
      a: "У каждого университета свой дедлайн (Сеченов ≈ 15 августа). Откройте профиль — не ждите августа.",
      facts: ["Даты по университетам", "Набор каждый год"] },
    { k: "settings_lang", w: ["язык приложения", "сменить язык", "поменять язык", "интерфейс"],
      t: "Язык приложения",
      a: "Кнопка EN / RU / FA в верхней панели — всё переключается мгновенно.",
      facts: ["3 языка", "Мгновенно"] }
  ],
  fa: [
    { k: "housing_flats", w: ["آپارتمان", "خانه", "مسکن", "اجاره", "مسکو", "سکونت", "خونه", "مترو", "نزدیک", "خوابگاه"],
      t: "هم‌خانه‌فی — آپارتمان",
      a: "آپارتمان‌های تأییدشده در مسکو با فیلتر بودجه، مترو و تاریخ ورود.",
      facts: ["لیست زنده · پیشنهاد هوشمند", "جستجوی رایگان", "موجودی روزانه جدید"] },
    { k: "housing_roommate", w: ["هم‌خانه", "همخانه", "هم‌اتاقی", "شریک", "تقسیم"],
      t: "هم‌خانه‌فی — هم‌خانه",
      a: "هم‌خانه تأییدشده پیدا کنید یا خانه‌تان را شریک کنید.",
      facts: ["فیلتر بودجه و منطقه", "هماهنگی تاریخ ورود", "امتیاز کاربران"] },
    { k: "visa_student", w: ["دانشجویی", "تحصیلی", "دانشگاه", "دعوت"],
      t: "ویزافای — ویزای دانشجویی",
      a: "ویزای دانشجویی روسیه از ابتدا تا انتها: دعوت‌نامه، مدارک، زمان‌بندی.",
      facts: ["مدیریت دعوت‌نامه", "چک‌لیست مدارک", "حدود ۷ تا ۱۰ روز کاری"] },
    { k: "visa_tourist", w: ["توریستی", "سفر", "گردشگری", "گردشگر"],
      t: "ویزافای — ویزای توریستی",
      a: "بسته ویزای توریستی: دعوت‌نامه، ووچر، نوبت ارسال.",
      facts: ["ورود یک‌باره و دو باره", "شامل ووچر هتل"] },
    { k: "visa_work", w: ["کاری", "شغلی", "کارفرما", "مهاجرت", "مجوز کار"],
      t: "ویزافای — ویزای کاری",
      a: "مجوز کار و خدمات مهاجرتی روسیه، گام به گام.",
      facts: ["کاغذبازی کارفرما", "پوشش کار و اقامت"] },
    { k: "exchange", w: ["صرافی", "ارز", "پول", "انتقال", "روبل", "دلار", "تتر", "تومان", "نرخ", "یورو", "پوند", "یوان"],
      t: "صرافی‌افای — نرخ لحظه‌ای",
      a: "نرخ‌ها همین حالا از بازار گرفته می‌شوند — بدون حدس.",
      facts: ["به‌روزرسانی هر دقیقه", "نرخ جایگزین آفلاین"],
      live: true },
    { k: "education_russian", w: ["روسی", "زبان روسی", "یادگیری روسی"],
      t: "آموزشی — روسی",
      a: "دوره‌های زبان روسی A1 تا C1 — آنلاین یا در مسکو.",
      facts: ["گروه‌های کوچک · استاد بومی", "زمان‌بندی انعطاف‌پذیر"] },
    { k: "education_english", w: ["انگلیسی", "زبان انگلیسی", "آیلتس", "دوره انگلیسی"],
      t: "آموزشی — انگلیسی",
      a: "دوره‌های انگلیسی A1 تا C1 با آمادگی آزمون.",
      facts: ["مسیر آیلتس", "کلاب مکالمه"] },
    { k: "education_dentistry", w: ["دندان‌پزشکی", "دندان", "پزشکی"],
      t: "آموزشی — دندان‌پزشکی",
      a: "برنامه‌های تئوری دندان‌پزشکی برای پزشکان آینده.",
      facts: ["برنامه کامل", "ابزارهای مطالعه با هوش مصنوعی"] },
    { k: "education_ai", w: ["هوش مصنوعی", "ای‌آی", "پزشکی هوش", "یادگیری ماشین"],
      t: "آموزشی — هوش مصنوعی در پزشکی",
      a: "دوره‌های هوش مصنوعی در پزشکی: تصویربرداری، تشخیص، ابزارها.",
      facts: ["پروژه‌های عملی", "مسکو یا آنلاین"] },
    { k: "housing_budget", w: ["بودجه", "ارزان", "ارزون", "کم‌هزینه", "مقرون به صرفه"],
      t: "هم‌خانه‌فی — جستجوی بودجه",
      a: "تب «مسکن» را باز کنید و با چیپ بودجه فیلتر کنید — قیمت به روبل و تومان.",
      facts: ["چیپ بودجه تا ۵۰ هزار ₽", "درخواست با یک لمس", "پیشنهاد هوشمند برای هر مورد"] },
    { k: "course_offer", w: ["دوره", "کاتالوگ", "ثبت‌نام", "چه دوره‌هایی", "آموزش"],
      t: "آموزشی — کاتالوگ",
      a: "هر دوره کارت خودش را دارد: سطح، هفته‌ها و قیمت. ثبت‌نام مستقیم از تب «دوره‌ها».",
      facts: ["روسی A1 تا C1", "تئوری دندان‌پزشکی", "هوش مصنوعی در پزشکی"] },
    { k: "greeting", w: ["سلام", "درود", "ممنون", "مرسی", "خداحافظ", "صبح بخیر", "عصر بخیر"],
      t: "سلام! چه کمکی می‌خواهید؟",
      a: "درباره نرخ ارز، مسکن، ویزا یا دوره‌ها بپرسید — از داده زنده و دانش شرکت پاسخ می‌دهم.",
      facts: ["داده زنده بازار", "پاسخ کوتاه و مفید"] },
    { k: "support", w: ["پشتیبانی", "تماس", "مشکل", "شکایت", "مدیر", "کار نمی", "خراب", "خطا", "باگ"],
      t: "پشتیبانی و کمک",
      a: "مشکلتان را در چند کلمه همین‌جا بنویسید — به جای درست می‌برمتان: پول، مسکن، ویزا یا تحصیل.",
      facts: ["فارسی / انگلیسی / روسی", "پاسخ کوتاه و مفید"] },
    { k: "cooperation", w: ["همکاری", "همکار", "شراکت", "پارتنر", "تبلیغات", "تبلیغ", "اسپانسر", "استخدام", "موقعیت شغلی", "فرصت شغلی"],
      t: "همکاری با هلپفای",
      a: "چهار مسیر: کسب‌وکار و خدمات، تبلیغات، محتوا و ترجمه، فرصت‌های شغلی. بگویید کدام به شما نزدیک‌تر است — همراه جزئیات به تیم می‌رسانم.",
      facts: ["کسب‌وکار · تبلیغات · محتوا · شغل", "پاسخ تا ۲ روز کاری"] },
    { k: "account", w: ["حساب", "پروفایل", "ورود", "وارد", "لاگین", "ثبت نام", "خروج", "اطلاعات من"],
      t: "حساب شما",
      a: "روی آواتار بالا-راست بزنید تا حسابتان باز شود: درخواست‌ها، ثبت‌نام‌ها، وضعیت ویزا و خروج.",
      facts: ["با یک لمس", "همگام در همین دستگاه"] },
    { k: "visa_docs", w: ["مدارک", "مدرک", "چک‌لیست", "کاغذ", "گواهی", "الزامات"],
      t: "ویزافای — مدارک",
      a: "هر درخواست یک چک‌لیست دارد: آماده‌ها را تیک بزنید، عکس آپلود کنید یا «ندارم» بزنید — وقتی همه مشخص شد ارسال کنید.",
      facts: ["آپلود عکس برای هر مدرک", "«ندارم» مجاز است"] },
    { k: "visa_invite", w: ["دعوت‌نامه", "دعوتنامه", "دعوت"],
      t: "ویزافای — دعوت‌نامه",
      a: "دعوت‌نامه دانشجویی را دانشگاه بعد از پذیرش می‌دهد. اول پذیرش، بعد پرونده ویزا.",
      facts: ["اول پذیرش", "در اپ ذخیره می‌شود", "بعد اقدام برای ویزا"] },
    { k: "education_uni", w: ["دانشگاه", "دانشگاه‌ها", "سچنوف", "رودن", "کازان", "پذیرش", "اپلای", "ثبت‌نام دانشگاه"],
      t: "آموزشی — دانشگاه‌ها",
      a: "سچنوف، رودن، کازان فدرال و بقیه: برنامه‌ها، شهریه، مهلت‌ها و درصد هماهنگی — اقدام از داخل اپ.",
      facts: ["۶ دانشگاه", "امتیاز هماهنگی", "مهلت‌ها مشخص است"] },
    { k: "education_scholar", w: ["بورسیه", "بورس", "رایگان"],
      t: "آموزشی — بورسیه",
      a: "رودن، کازان فدرال و نووسیبیرسک بورسیه می‌دهند. پروفایل‌ها را ببینید و زود اقدام کنید.",
      facts: ["رودن · کازان · نووسیبیرسک", "زود اقدام کنید"] },
    { k: "education_deadline", w: ["مهلت", "ددلاین", "آخرین مهلت", "تا کی"],
      t: "آموزشی — مهلت‌ها",
      a: "هر دانشگاه مهلت خودش را دارد (مثلاً سچنوف ≈ ۱۵ اوت). پروفایلش را باز کنید — تا اوت صبر نکنید.",
      facts: ["مهلت هر دانشگاه", "پذیرش هر سال"] },
    { k: "settings_lang", w: ["زبان اپ", "تغییر زبان", "عوض کردن زبان"],
      t: "زبان اپ",
      a: "دکمه EN / RU / FA در نوار بالا — کل اپ فوراً عوض می‌شود.",
      facts: ["۳ زبان", "تعویض فوری"] }
  ]
};

const KB_DEFAULT = {
  en: { k: "ai", t: "How can I help?", a: "Ask about flats, roommates, visas, live exchange rates or courses — I answer from live data + company knowledge.", facts: ["Tap a topic below", "Answers stay short & sharp"] },
  ru: { k: "ai", t: "Чем помочь?", a: "Спросите про жильё, соседей, визы, курсы или живой курс — отвечаю по данным + знаниям компании.", facts: ["Нажмите тему ниже", "Ответы коротко и по делу"] },
  fa: { k: "ai", t: "چطور کمک کنم؟", a: "درباره مسکن، هم‌خانه، ویزا، نرخ زنده یا دوره‌ها بپرسید — از داده زنده و دانش شرکت پاسخ می‌دهم.", facts: ["روی یک موضوع بزنید", "پاسخ‌ها کوتاه و مفید"] }
};

/* live finance source (RAG over market data) */
const liveRates = { on: false, rub: 700, usd: 70000, usdt: 70500, ts: 0 };
async function refreshFinance() {
  if (Date.now() - liveRates.ts < 30000) return;
  liveRates.ts = Date.now();
  try {
    const r = await fetch("https://open.er-api.com/v6/latest/USD");
    const d = await r.json();
    const tom = d?.rates?.IRR / 10, rb = d?.rates?.RUB;
    if (d?.result === "success" && tom && rb) {
      liveRates.on = true;
      liveRates.usd = Math.round(tom);
      liveRates.rub = Math.round(tom / rb);
    }
  } catch (_) {}
  try {
    const c = await fetch("https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=usd");
    const dd = await c.json();
    if (dd?.tether?.usd && liveRates.on) liveRates.usdt = Math.round(liveRates.usd * dd.tether.usd);
  } catch (_) {}
  if (!liveRates.on) { liveRates.rub = 700; liveRates.usd = 70000; liveRates.usdt = 70500; }
}

function fmtNum(n) { return Math.round(Number(n) || 0).toLocaleString("en-US"); }

function catOf(k) {
  if (k === "cooperation") return "support";
  if (k.startsWith("housing")) return "housing";
  if (k.startsWith("visa")) return "visa";
  if (k.startsWith("education")) return "education";
  return k;
}

/* --- AI translate layer: complex customer speech → simple rule tokens --- */
const NLU = {
  stop: new Set(["please", "i", "need", "want", "would", "like", "and", "or", "the", "to", "a", "an", "for", "my", "me", "can", "could", "how", "what", "where", "which", "get", "have", "some", "this", "about", "help", "find", "make", "do", "is", "are", "am", "in", "on", "at", "it", "we", "you", "your", "yours", "of", "as", "be", "by", "if", "so", "up", "out", "all", "any", "our", "us", "they", "them", "their", "he", "she", "him", "her", "his", "its", "that", "these", "those", "but", "not", "no", "will", "just", "now", "here", "there", "very", "much", "many", "more", "most", "own", "same", "than", "then", "too", "when", "while", "who", "whom", "whose", "s", "t", "there", "here"]),
  alias: {
    en: [
      ["somewhere to live", "housing"], ["place to live", "housing"], ["need a place", "housing"],
      ["where can i stay", "housing"], ["apartment for rent", "housing"], ["find a flat", "housing"],
      ["moving to", "housing"], ["relocate", "housing"], ["my own room", "housing"],
      ["flatmate wanted", "roommate"], ["share a room", "roommate"], ["share an apartment", "roommate"],
      ["room to rent", "roommate"], ["find a roommate", "roommate"], ["live with someone", "roommate"],
      ["how do i get a visa", "visa"], ["visa application", "visa"], ["apply for visa", "visa"],
      ["get into russia", "visa"], ["enter russia", "visa"], ["invitation letter", "visa"],
      ["send money home", "exchange"], ["convert money", "exchange"], ["exchange money", "exchange"],
      ["how much is", "exchange"], ["buy usdt", "exchange"], ["cash out", "exchange"],
      ["transfer money", "exchange"], ["currency conversion", "exchange"],
      ["study russian", "russian"], ["take a course", "course"], ["which courses", "course"],
      ["learn a language", "course"], ["english lessons", "english"], ["i want to study", "study"],
      ["what about", "@CONT"], ["and how about", "@CONT"], ["also", "@CONT"], ["another option", "@CONT"]
    ],
    ru: [
      ["хочу жить", "жиль"], ["где жить", "жиль"], ["снять квартиру", "жиль"], ["ищу жиль", "жиль"],
      ["переехать", "жиль"], ["комната в аренду", "жиль"], ["квартиру в аренду", "жиль"],
      ["снять комнату", "сосед"], ["поделить квартиру", "сосед"], ["ищу соседа", "сосед"],
      ["как получить визу", "виз"], ["хочу визу", "виз"], ["подать на визу", "виз"],
      ["приглашение в россию", "виз"], ["въехать в россию", "виз"],
      ["поменять деньги", "обмен"], ["перевести деньги", "обмен"], ["узнать курс", "обмен"],
      ["сколько стоит", "обмен"], ["валютный обмен", "обмен"], ["вывести деньги", "обмен"],
      ["выучить русский", "русск"], ["найти курс", "курс"], ["языковые курсы", "курс"],
      ["англ в москве", "англ"], ["что ещё", "@CONT"], ["а ещё", "@CONT"], ["продолжим", "@CONT"]
    ],
    fa: [
      ["می‌خوام خونه", "مسکن"], ["کجا زندگی کنم", "مسکن"], ["اجاره نشین", "مسکن"],
      ["انتقال به مسکو", "مسکن"], ["خونه می‌خوام", "مسکن"], ["جای زندگی", "مسکن"],
      ["هم‌خانه می‌خوام", "هم‌خانه"], ["تقسیم خونه", "هم‌خانه"], ["هم‌اتاقی", "هم‌خانه"],
      ["ویزا می‌خوام", "ویزا"], ["درخواست ویزا", "ویزا"], ["ورود به روسیه", "ویزا"],
      ["چطور برم روسیه", "ویزا"], ["دعوت‌نامه", "ویزا"],
      ["عوض کردن پول", "صرافی"], ["تبدیل ارز", "صرافی"], ["چقدره قیمت", "صرافی"],
      ["حواله", "صرافی"], ["کارت ارزی", "صرافی"], ["انتقال پول به ایران", "صرافی"],
      ["زبان یاد بگیرم", "زبان"], ["کلاس روسی", "روسی"], ["دوره ببینم", "دوره"],
      ["بعدش", "@CONT"], ["چه چیز دیگه", "@CONT"], ["همچنین", "@CONT"],
      ["khome", "خانه"], ["khoone", "خانه"], ["khane", "خانه"], ["mikham", "میخواهم"],
      ["salam", "سلام"], ["merci", "مرسی"], ["madrak", "مدرک"],
      ["arz", "ارز"], ["toman", "تومان"], ["dollar", "دلار"], ["dolar", "دلار"],
      ["euro", "یورو"], ["ruble", "روبل"], ["rouble", "روبل"], ["metro", "مترو"], ["visa", "ویزا"]
    ]
  },
  currency: /usd|usdt|rub(tle)?|tether|dollar|ruble|томан|доллар|рубл|تومان|دلار|روبل/
};

function normalize(query, lang) {
  query = String(query || "").toLowerCase()
    .replace(/[ي]/g, "\u06cc").replace(/[ك]/g, "\u06a9")
    .replace(/[\u200c\u200d\u0640\u200e\u200f\u0610-\u061a\ufe70-\ufeff\u00ad]/g, "")
    .replace(/ё/g, "е")
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));
  for (const [phrase, simple] of NLU.alias[lang]) {
    query = query.replaceAll(phrase, ` ${simple} `);
  }
  return query
    .replace(/[.,!?;:،؛؟"]/g, " ")
    .split(/\s+/)
    .filter((w) => !NLU.stop.has(w))
    .join(" ")
    .trim();
}
const ZW = /[\u200c\u200d\u0640\u200e\u200f\u0610-\u061a\ufe70-\ufeff\u00ad]/g;
function lev(a, b) {
  if (a === b) return 0;
  const la = a.length, lb = b.length;
  if (!la) return lb;
  if (!lb) return la;
  if (Math.abs(la - lb) > 2) return 99;
  let prev = new Array(lb + 1);
  for (let j = 0; j <= lb; j++) prev[j] = j;
  for (let i = 1; i <= la; i++) {
    const cur = [i];
    for (let j = 1; j <= lb; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[lb];
}
function hitScore(tk, kw) {
  const k = String(kw).replace(ZW, "");
  if (tk === k) return 1;
  /* a one-letter token ("в", "a") is a substring of almost everything —
     it must never nudge a keyword. Only real words score. */
  if (tk.length < 2) return 0;
  const longer = tk.length >= k.length ? tk : k;
  const shorter = tk.length >= k.length ? k : tk;
  if (tk.includes(k) || k.includes(tk)) {
    if (longer.startsWith(shorter) || longer.endsWith(shorter)) {
      const extra = longer.length - shorter.length;
      if (extra <= 1) return 1;
      if (extra <= 3) return 0.6;
      return 0.3;
    }
    return 0;
  }
  if (k.length >= 4 && tk.length >= 4) {
    const d = lev(tk, k);
    if (d === 1) return 0.7;
    if (d === 2) return 0.4;
  }
  return 0;
}

/* --- live amount conversion: "100 dollars to toman" answered with market rates --- */
const CUR_WORDS = [
  { id: "usd", code: "USD", rx: /(usd|\$|dollars?|bucks?|доллар|دلار)/ },
  { id: "eur", code: "EUR", rx: /(eur(o|os)?|€|евро|یورو)/ },
  { id: "rub", code: "RUB", rx: /(rub|₽|rubles?|рубль|рублей|روبل)/ },
  { id: "gbp", code: "GBP", rx: /(gbp|£|pounds?|quid|фунт|پوند)/ },
  { id: "cny", code: "CNY", rx: /(cny|¥|yuan|юань|یوان)/ },
  { id: "usdt", code: "USDT", rx: /(usdt|₮|tether|тетер|تتر)/ },
  { id: "toman", code: "Toman", rx: /(toman|tomans|томан|تومان|irr|rials?)/ }
];
function parseAmount(raw) {
  const latin = String(raw || "")
    .replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d))
    .replace(/,/g, "");
  const m = latin.match(/(\d+(?:\.\d+)?)/);
  if (!m) return null;
  let amount = parseFloat(m[1]);
  const low = latin.toLowerCase();
  if (/(million|миллион|میلیون)/.test(low)) amount *= 1e6;
  else if (/(thousand|тысяч|هزار)/.test(low)) amount *= 1e3;
  const numIdx = m.index;
  let best = null, bestDist = Infinity;
  for (const c of CUR_WORDS) {
    const ix = low.search(c.rx);
    if (ix >= 0 && Math.abs(ix - numIdx) < bestDist) { best = c; bestDist = Math.abs(ix - numIdx); }
  }
  if (!best) return null;
  return { amount, cur: best.id, code: best.code };
}

/* --- did-you-mean: top near-misses become tappable questions --- */
const DIDYOUMEAN = {
  exchange: { en: "dollar rate today", ru: "курс доллара", fa: "قیمت دلار" },
  housing: { en: "find a flat", ru: "найти квартиру", fa: "پیدا کردن خانه" },
  visa: { en: "student visa", ru: "студенческая виза", fa: "ویزای دانشجویی" },
  education: { en: "sechenov programs", ru: "программы сеченова", fa: "برنامه‌های سچنوف" }
};
function attachSuggest(entry, res, lang) {
  const seen = new Set();
  const sugg = [];
  for (const [k] of (res.ranked || [])) {
    const c = catOf(k);
    if (!DIDYOUMEAN[c] || !DIDYOUMEAN[c][lang] || seen.has(c)) continue;
    seen.add(c);
    sugg.push(DIDYOUMEAN[c][lang]);
    if (sugg.length >= 3) break;
  }
  if (!sugg.length) {
    for (const c of ["exchange", "housing", "visa", "education"]) {
      if (DIDYOUMEAN[c] && DIDYOUMEAN[c][lang]) sugg.push(DIDYOUMEAN[c][lang]);
    }
  }
  if (sugg.length) entry = { ...entry, suggest: sugg };
  return entry;
}

/* --- conversational memory + dynamic answers (feels like an LLM) --- */
function followUp(raw, lang) {
  if (!memory.conv) return null;
  const low = String(raw || "").toLowerCase();
  const tks = low.trim().split(/\s+/);
  const head = lang === "fa" ? tks[0] === "و"
    : lang === "ru" ? tks[0] === "а"
    : tks[0] === "and" || tks.slice(0, 2).join(" ") === "what about" || tks.slice(0, 2).join(" ") === "how about";
  const cur = CUR_WORDS.find((c) => c.rx.test(low));
  const hasNum = /\d/.test(low);
  const codeOf = (id) => (CUR_WORDS.find((c) => c.id === id) || {}).code || id;
  if (head && cur) return `${memory.conv.amount} ${cur.code}`;
  const priceQ = lang === "fa" ? /قیمت|چنده|چقدر/
    : lang === "ru" ? /цен|сколько|стоит/
    : /how much|price|cost/;
  if (priceQ.test(low) && !hasNum && !cur) return `${memory.conv.amount} ${codeOf(memory.conv.cur)}`;
  const m = low.match(/(\d+(?:\.\d+)?)/);
  if (m && !cur) return `${m[1]} ${codeOf(memory.conv.cur)}`;
  return null;
}
function parseBudget(raw) {
  const latin = String(raw || "").replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d)).replace(/,/g, "");
  const m = latin.match(/(under|below|до|تا|زیر|less than|max)\s*(\d+(?:\.\d+)?)/i);
  if (!m) return null;
  let v = parseFloat(m[2]);
  if (/(thousand|тысяч|هزار)/i.test(latin)) v *= 1e3;
  return v;
}
async function enrichAnswer(entry, raw, lang, conv) {
  const t = tNow();
  const k = entry.k;
  if (k === "greeting") {
    const h = new Date().getHours();
    const day = (h < 5 || h >= 18) ? t.hmGe : h < 12 ? t.hmGm : t.hmGa;
    const nm = ((auth.user && auth.user.name) || "").trim().split(/\s+/)[0] || "";
    entry = { ...entry, a: `${day}${nm ? ", " + nm : ""}! ${entry.a}`, follow: t.fGe || [] };
    return entry;
  }
  if (k === "exchange") {
    if (conv && conv.amount > 0) memory.conv = { amount: conv.amount, cur: conv.cur };
    entry.follow = t.fEx || [];
    return entry;
  }
  if (k === "housing_flats" || k === "housing_budget") {
    const cap = parseBudget(raw);
    if (cap) {
      const list = LISTINGS.filter((L) => L.price <= cap);
      const min = list.length ? Math.min(...list.map((L) => L.price)) : 0;
      entry = { ...entry, facts: list.length
        ? [`${list.length} under ₽${fmtNum(cap)} · from ₽${fmtNum(min)}`, ...entry.facts.slice(0, 2)]
        : entry.facts };
    } else {
      const min = Math.min(...LISTINGS.map((L) => L.price));
      entry = { ...entry, facts: [`${LISTINGS.length} verified homes · from ₽${fmtNum(min)}`, ...entry.facts.slice(0, 2)] };
    }
    entry.follow = t.fHo || [];
    return entry;
  }
  if (k === "housing_roommate") {
    const top = LISTINGS.map((L) => ({ n: L.mate.n, s: mateScore(L) })).sort((a, b) => b.s - a.s)[0];
    if (top) entry = { ...entry, facts: [`Best match: ${top.n} · ${top.s}%`, ...entry.facts.slice(0, 2)] };
    entry.follow = t.fHo || [];
    return entry;
  }
  if (k === "education_uni") {
    const top = UNIS.map((U) => ({ U, s: uniScore(U) })).sort((a, b) => b.s - a.s).slice(0, 3);
    entry = { ...entry, facts: top.map(({ U, s }) => `${U.name} · ${s}%`) };
    entry.follow = t.fEd || [];
    return entry;
  }
  if (k === "visa_student" || k === "visa_tourist" || k === "visa_work") {
    if (vState.track) {
      const D = VDATA[vState.track];
      const total = (D.docs.en || []).length || 4;
      const done = vState.docs.filter(Boolean).length;
      const label = (D.t[langCode()] || D.t.en);
      entry = { ...entry, facts: [`${label} · ${done}/${total} docs`, ...entry.facts.slice(0, 2)] };
    }
    entry.follow = t.fVi || [];
    return entry;
  }
  if (k === "support") { entry.follow = t.fGe || []; return entry; }
  if (k === "ai") { entry.follow = t.fGe || []; return entry; }
  if (k === "education_scholar" || k === "education_deadline" || k === "education_dentistry" || k === "education_russian" || k === "education_english" || k === "education_ai" || k === "course_offer") {
    entry.follow = t.fEd || [];
    return entry;
  }
  return entry;
}

/* --- search engine: HYBRID RETRIEVAL over company knowledge ---
   final = 0.68 · hybrid(BM25 + dense cosine + concept) + 0.32 · curated stems
   The curated stems still win on exact domain words ("виз" → "визу"); the
   hybrid carries paraphrases, typos and cross-language questions. */
let _semLang = null, _semIdx = null, _semEnc = null;
function semIndex(lang) {
  if (!window.Sem) return null;
  /* an optional real encoder can arrive after the first build — rebuild the
     index so its vectors are the model's, not the hashed ones. */
  const enc = window.Sem.encoder();
  if (_semIdx && _semLang === lang && _semEnc === enc) return _semIdx;
  const rows = KB[lang] || KB.en;
  _semIdx = window.Sem.createIndex(rows, (r) => [
    r.t || "",
    (r.w || []).join(" "),
    [r.a || "", (r.facts || []).join(" "), (r.follow || []).join(" ")].join(" ")
  ]);
  _semLang = lang;
  _semEnc = enc;
  return _semIdx;
}

/* the curated keys are plain text, so phrase keys ("sign in", "не работает")
   must be matched against the raw query — normalize() rewrites aliases and
   drops stop-words, which would eat the phrase before it is seen. */
function phraseText(raw, norm) {
  const s = String(raw || "").toLowerCase()
    .replace(/[ي]/g, "\u06cc").replace(/[ك]/g, "\u06a9")
    .replace(/[\u200c\u200d\u0640\u200e\u200f]/g, "")
    .replace(/ё/g, "е")
    .replace(/[.,!?;:،؛؟"'«»“”]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return " " + (s || norm) + " ";
}

function keywordHit(tokens, r, pText) {
  let s = 0, phrase = false;
  for (const w of r.w) {
    let m = 0;
    if (w.includes(" ")) {
      if (pText.includes(" " + w) || pText.includes(w + " ")) { m = 1; phrase = true; }
    } else {
      for (const tk of tokens) {
        const h = hitScore(tk, w);
        if (h > m) m = h;
      }
    }
    if (m > 0) s += m * w.length * 2;
  }
  return { s, phrase };
}

/* score floor for "I found an answer"; tuned on the 35-case EN/RU/FA probe
   with a wide margin over the hardest negative ("what's the weather", 0.12) */
const SEARCH_MIN = 0.34;

function searchEngine(norm, lang, mem, raw, qvec) {
  const tokens = norm.split(/\s+/).filter(Boolean);
  const all = KB[lang] || KB.en;
  const idx = semIndex(lang);
  /* the hybrid channel gets the raw query *plus* the alias-expanded one:
     raw keeps "invitation letter" intact, norm brings the curated synonyms
     ("где жить" → "жиль"). Both are fed to BM25/embeddings, never to the keys. */
  const hyText = [norm, String(raw || "").trim()].filter(Boolean).join(" ") || norm;
  const res = idx ? idx.search(hyText, { k: 14, min: 0, rel: 0, debug: true, qvec: qvec || null }) : null;
  const byKey = {};
  if (res && res.rows) for (const h of res.rows) byKey[h.item.k] = h;
  const pText = phraseText(raw, norm);

  let best = null, bestScore = 0, anyHit = false;
  const ranked = [];
  for (const r of all) {
    const kw = keywordHit(tokens, r, pText);
    if (kw.s > 0) anyHit = true;
    /* saturating curve: 1 hit ≈ .17, 3 hits ≈ .38, 8 hits ≈ .62 — a long key
       list can no longer out-score a better hybrid match by sheer volume */
    const kwN = kw.s / (kw.s + 5);
    const h = byKey[r.k];
    const hy = h ? h.score : 0;
    /* an exact multi-word domain phrase ("не работает", "کار نمی") is worth
       more than the sum of its words — it is what the curator wrote it for. */
    let s = 0.62 * hy + 0.30 * kwN + (kw.phrase ? 0.16 : 0);
    if (NLU.currency.test(norm) && r.k === "exchange") s = Math.max(s, 0.86);
    if (s > bestScore) { best = r; bestScore = s; }
    if (s > 0.02) ranked.push([r.k, Math.round(s * 1000) / 10]);
  }
  ranked.sort((a, b) => b[1] - a[1]);
  const continuation = !anyHit && tokens.length <= 2 && !!mem.lastKey;
  return {
    rule: (bestScore >= SEARCH_MIN ? best : null),
    score: Math.round(bestScore * 1000) / 10,
    signals: byKey[best ? best.k : ""] || null,
    continuation,
    ranked: ranked.slice(0, 6)
  };
}

const answerBox = document.getElementById("answer");
const askInput = document.getElementById("ask-input");
const _assistFace = () => document.getElementById("assist-face");
const _assistStage = () => document.getElementById("answer");
function _assistLive() {
  const st = _assistStage();
  if (!st) return;
  st.classList.add("is-live");
  clearTimeout(st._liveT);
  st._liveT = setTimeout(() => st.classList.remove("is-live"), 1500);
}
function _assistBlink(root) {
  const f = root || _assistFace();
  if (!f) return;
  const el = (f.classList && f.classList.contains("stk")) ? f : f.querySelector(".stk");
  if (!el) return;
  el.classList.add("is-blink");
  clearTimeout(el._blinkT);
  el._blinkT = setTimeout(() => el.classList.remove("is-blink"), 200);
}
/* it blinks on its own, a little irregularly, now and then twice */
(function _blinkLoop() {
  setTimeout(() => {
    if (!document.hidden && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      _assistBlink();
      if (Math.random() < 0.32) setTimeout(() => _assistBlink(), 260);
    }
    _blinkLoop();
  }, 2100 + Math.random() * 2600);
})();
function assistThink(on) {
  const st = _assistStage();
  if (!st) return;
  const f = _assistFace();
  const was = st.classList.contains("is-thinking");
  clearTimeout(st._thinkT);
  st.classList.toggle("is-thinking", !!on);
  if (on) {
    st.classList.add("is-live");
    if (!was) { _assistBlink(f); stkGaze(f, 0, -1.6); }
    st._thinkT = setTimeout(() => st.classList.remove("is-thinking", "is-live"), 8000);
  } else {
    clearTimeout(st._liveT);
    st.classList.remove("is-live");
  }
}
/* alive when idle: it glances around, then comes back to you */
setInterval(() => {
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const f = _assistFace();
  const st = _assistStage();
  if (!f || !st || st.classList.contains("is-thinking")) return;
  const inp = document.getElementById("ask-input");
  if (inp && document.activeElement === inp) return;
  stkGaze(f, (Math.random() * 2 - 1) * 2.1, (Math.random() * 2 - 1) * 1.3);
  clearTimeout(st._gazeT);
  st._gazeT = setTimeout(() => {
    if (!st.classList.contains("is-thinking")) stkGaze(_assistFace(), 0, 0);
  }, 1600);
}, 4400);
askInput?.addEventListener("input", () => {
  const f = _assistFace();
  if (!f) return;
  clearTimeout(_assistStage()?._gazeT);
  stkLookAt(f, askInput);
  stkNudge(f);
  _assistLive();
});
askInput?.addEventListener("focus", () => {
  clearTimeout(_assistStage()?._gazeT);
  stkLookAt(_assistFace(), askInput);
  _assistLive();
});
askInput?.addEventListener("blur", () => {
  stkGaze(_assistFace(), 0, 0);
  const st = _assistStage();
  if (st) { clearTimeout(st._liveT); st.classList.remove("is-live"); }
});

/* --- semantic index over the knowledge base (see semantic.js) --- */
let _kbSem = null, _kbSemLang = null;
function kbSemIndex(lang) {
  if (!window.Sem) return null;
  if (_kbSem && _kbSemLang === lang) return _kbSem;
  const rows = KB[lang] || KB.en;
  _kbSem = window.Sem.createIndex(rows, (r) =>
    [r.t, r.t, r.t, r.a, (r.facts || []).join(" "), (r.w || []).join(" ")].join(" "));
  _kbSemLang = lang;
  return _kbSem;
}

function renderAnswer(entry, note, lang) {
  const facts = (entry.facts || []).slice(0, 3);
  const cat = catOf(entry.k);
  const plat = PLAT_NAME[cat];
  answerBox.classList.remove("typing");
  answerBox.innerHTML = chatAvatar() +
    `<div class="ans-body"><div class="ans-head"><span class="ans-pill ${cat}"></span><span class="ans-title">${entry.t}</span></div>
     <p class="ans-a">${entry.a}</p>
     ${facts.map((f) => `<div class="fact"><span></span>${f}</div>`).join("")}
     ${plat ? `<button class="ans-go" data-go-cat="${cat}">${GO_LABEL[lang] || "Open"} ${plat[lang] || plat.en}<svg viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : ""}
     ${(entry.follow || []).length ? `<div class="ans-follows">${entry.follow.map((f, i) => `<button class="ans-follow" data-follow="${i}">${f}</button>`).join("")}</div>` : ""}
     ${(entry.suggest || []).length ? `<div class="ans-suggest"><span>${tNow().didYouMean || "Did you mean?"}</span><div class="ans-follows">${entry.suggest.map((s, i) => `<button class="ans-follow" data-suggest="${i}">${s}</button>`).join("")}</div></div>` : ""}
     ${note ? `<div class="norm-line">${note}</div>` : ""}</div>`;
  answerBox._entry = entry;
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const p = answerBox.querySelector(".ans-a");
  if (p && !reduce) {
    const full = p.textContent;
    p.textContent = "";
    let i = 0;
    const step = () => {
      i += 3;
      p.textContent = full.slice(0, i);
      if (i < full.length) setTimeout(step, 13);
    };
    step();
  }
}

answerBox.addEventListener("click", (e) => {
  const sg = e.target.closest("[data-suggest]");
  if (sg && answerBox._entry && answerBox._entry.suggest) {
    const q = answerBox._entry.suggest[Number(sg.dataset.suggest)];
    if (q) {
      askInput.value = q;
      tg?.HapticFeedback?.impactOccurred?.("light");
      trySearch();
    }
    return;
  }
  const fl = e.target.closest("[data-follow]");
  if (fl && answerBox._entry && answerBox._entry.follow) {
    const q = answerBox._entry.follow[Number(fl.dataset.follow)];
    if (q) {
      askInput.value = q;
      tg?.HapticFeedback?.impactOccurred?.("light");
      trySearch();
    }
    return;
  }
  const btn = e.target.closest("[data-go-cat]");
  if (btn) {
    tg?.HapticFeedback?.impactOccurred?.("medium");
    go(btn.dataset.goCat);
  }
});

/* ============ LAYA AI BRAIN (hosted decision model) ============
   Local keyword KB answers instantly. When it has no confident match,
   Laya classifies intent + complexity and Helpfy routes on the answer.
   Docs: https://laya-ai.com/laya-api  (POST /v1/systemone, Bearer auth)
   NOTE: browsers block direct calls (CORS preflight is refused by the
   API). Set LAYA.endpoint to YOUR proxy (see laya-proxy-worker.js) for
   live decisions; otherwise the local KB answers on its own. */
const LAYA = {
  endpoint: (window.HELPFY_LAYA && window.HELPFY_LAYA.endpoint) || "https://api.laya-ai.com/v1/systemone",
  /* never hard-code the key: it lives in config.local.js (git-ignored) or in
     localStorage["helpfy_laya_key"]. Copy config.example.js to start. */
  key: (window.HELPFY_LAYA && window.HELPFY_LAYA.key) || (() => {
    try { return localStorage.getItem("helpfy_laya_key") || ""; } catch (_) { return ""; }
  })(),
  model: "multilingual",
  timeoutMs: 9000,
  minConfidence: 0.55
};
const LAYA_INTENT_KEY = {
  exchange: "exchange",
  housing: "housing_flats",
  visa: "visa_student",
  education: "education_russian"
};
async function askLaya(raw, lang) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), LAYA.timeoutMs);
  try {
    const headers = { "Content-Type": "application/json" };
    if (LAYA.key) headers["Authorization"] = `Bearer ${LAYA.key}`;
    const res = await fetch(LAYA.endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        state: raw.slice(0, 2000),
        questions: {
          intent: { type: "choice", instructions: "What does the user want help with? Pick exactly one.",
            criteria: {
              exchange: "currency exchange, rates, converting money, dollars, rubles, tether, toman",
              housing: "renting a flat or apartment, roommates, sharing a room, metro, district, budget",
              visa: "visas, invitations, passport, migration documents, travel to Russia",
              education: "university, study, courses, admission, learning languages",
              greeting: "hello, hi, thanks, goodbye, small talk",
              other: "anything else" } },
          complex: { type: "noul", instructions: "Does this need detailed personal guidance beyond a simple lookup?" }
        },
        model: LAYA.model,
        lang: lang === "fa" ? "fa" : lang === "ru" ? "ru" : "en"
      }),
      signal: ctrl.signal
    });
    if (!res.ok) return null;
    const data = await res.json();
    const ans = data && data.answers && data.answers.intent;
    if (!ans || !ans.choice) return null;
    const conf = typeof ans.answer_confidence === "number" ? ans.answer_confidence : 0;
    const complex = data.answers.complex && typeof data.answers.complex.noul === "number" ? data.answers.complex.noul : 0;
    return { intent: ans.choice, confidence: conf, complex, ok: conf >= LAYA.minConfidence };
  } catch (_) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function searchKB() {
  const raw = (askInput.value || "").trim();
  if (!raw) return;
  const _thinkAt = Date.now();
  assistThink(true);
  const lang = KB[document.documentElement.lang] ? document.documentElement.lang : "en";
  const norm = normalize(raw, lang);
  /* an optional real model (e5.js) may still be loading: give it a short
     budget, never block the answer on the network */
  let qvec = null;
  if (window.Sem && window.Sem.whenEncoder) {
    try {
      if (await window.Sem.whenEncoder(1200)) {
        const si0 = semIndex(lang);
        if (si0 && si0.ready) await si0.ready;
        qvec = await window.Sem.embedQuery(norm + " " + raw);
      }
    } catch (_) {}
  }
  const res = searchEngine(norm, lang, memory, raw, qvec);
  let entry = res.rule ? (KB[lang].find((x) => x.k === res.rule.k) || KB_DEFAULT[lang]) : null;
  let note = `→ intent: ${entry ? catOf(entry.k) : "—"}`;
  if (!entry && res.continuation && memory.lastKey) {
    entry = KB[lang].find((x) => x.k === memory.lastKey) || KB_DEFAULT[lang];
    note = `→ intent: ${catOf(entry.k)} · from memory`;
  }
  if (entry && memory.lastPlat === catOf(entry.k)) {
    note += ` · resumed from ${PLAT_NAME[catOf(entry.k)][lang] || ""}`;
  }

  answerBox.hidden = false;
  answerBox.classList.add("typing");
  answerBox.innerHTML = chatAvatar() +
    '<div class="ans-body"><span class="ans-dot"></span><span class="ans-dot"></span><span class="ans-dot"></span></div>';
  tg?.HapticFeedback?.impactOccurred?.("light");

  const fup = followUp(raw, lang);
  const conv = parseAmount(fup || raw);
  if (conv && conv.amount > 0) {
    await refreshFinance();
    const tom = { en: "Toman", ru: "томан", fa: "تومان" }[lang] || "Toman";
    const exT = (KB[lang].find((x) => x.k === "exchange") || {}).t || "Exchange";
    let aText, facts;
    if (conv.cur === "toman") {
      const usd = conv.amount / (liveRates.usd || 70000);
      aText = `${fmtNum(conv.amount)} ${tom} ≈ ${usd >= 100 ? fmtNum(usd) : usd.toFixed(2)} USD`;
      facts = [`1 USD ≈ ${fmtNum(liveRates.usd)} ${tom}`, `1 RUB ≈ ${fmtNum(liveRates.rub)} ${tom}`];
    } else {
      const rate = rates[conv.cur] || liveRates[conv.cur] || 0;
      aText = `${fmtNum(conv.amount)} ${conv.code} ≈ ${fmtNum(conv.amount * rate)} ${tom}`;
      facts = [`1 ${conv.code} ≈ ${fmtNum(rate)} ${tom}`, `1 USD ≈ ${fmtNum(liveRates.usd)} ${tom}`];
    }
    entry = { k: "exchange", t: exT, a: aText, facts };
    note = "→ intent: exchange · convert";
  }

  if (!entry) {
    // semantic match before spending a model call
    const si = kbSemIndex(lang);
    const sh = si ? si.search(norm, { k: 1, min: 0.24, rel: 0 })[0] : null;
    if (sh && sh.score >= 0.24) {
      entry = sh.item;
      note = ` intent: ${catOf(entry.k)} · semantic ${sh.score.toFixed(2)}`;
    }
  }

  if (!entry) {
    const ai = await askLaya(raw, lang);
    if (ai && ai.ok && LAYA_INTENT_KEY[ai.intent]) {
      entry = KB[lang].find((x) => x.k === LAYA_INTENT_KEY[ai.intent]) || KB_DEFAULT[lang];
      note = `✦ Laya · ${ai.intent} (${Math.round(ai.confidence * 100)}%)${ai.complex >= 0.7 ? " · detailed" : ""}`;
    } else {
      entry = KB_DEFAULT[lang];
      if (ai) note = `→ intent: ${ai.intent} (${Math.round(ai.confidence * 100)}% · low)`;
      entry = attachSuggest(entry, res, lang);
    }
  }
  if (!entry) entry = attachSuggest(KB_DEFAULT[lang], res, lang);
  entry = await enrichAnswer(entry, raw, lang, conv);

  if (entry.live) {
    await refreshFinance();
    const tom = { en: "Toman", ru: "томан", fa: "تومان" }[lang] || "Toman";
    entry = { ...entry, facts: [`1 USD ≈ ${fmtNum(liveRates.usd)} ${tom}`, `1 RUB ≈ ${fmtNum(liveRates.rub)} ${tom}`, `1 USDT ≈ ${fmtNum(liveRates.usdt)} ${tom}`] };
  }
  memory.lastKey = entry.k;
  memory.lastLang = lang;
  memory.history = memory.history || [];
  memory.history.push({ q: raw, n: norm, t: Date.now() });
  if (memory.history.length > 6) memory.history.shift();
  try {
    localStorage.setItem("helpfy_mem", JSON.stringify({ lastKey: memory.lastKey, lastLang: memory.lastLang, visits: memory.visits, lastPlat: memory.lastPlat, n: memory.history.length }));
  } catch (_) {}
  setTimeout(() => {
    renderAnswer(entry, note, lang);
    setTimeout(() => {
      const f = _assistFace();
      assistThink(false);
      stkGaze(f, 0, 0);
      stkNod(f);
    }, Math.max(0, 1250 - (Date.now() - _thinkAt)));
  }, 500);
}

function trySearch() {
  searchKB();
}

document.getElementById("ask-btn").addEventListener("click", trySearch);
askInput.addEventListener("keydown", (e) => { if (e.key === "Enter") trySearch(); });
document.querySelectorAll(".ask-chip").forEach((chip) =>
  chip.addEventListener("click", () => {
    askInput.value = chip.dataset.ask;
    trySearch();
  })
);

/* ============ EXCHANGE ENGINE ============ */

const FX_PRIMARY = "https://open.er-api.com/v6/latest/USD";
const FX_SECOND = "https://api.frankfurter.dev/v1/latest?base=USD&symbols=IRR,RUB,EUR,GBP,CNY";
const CRYPTO = "https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=usd";
const jfetch = (url, ms = 8000) => (AbortSignal.timeout ? fetch(url, { signal: AbortSignal.timeout(ms) }) : fetch(url));

function fmt(n) { return Math.round(Number(n) || 0).toLocaleString("en-US", { maximumFractionDigits: 0 }); }
function fmtShort(n) {
  const v = Math.abs(Number(n) || 0);
  if (v >= 1e9) return (v / 1e9).toFixed(1) + "B";
  if (v >= 1e6) return (v / 1e6).toFixed(1) + "M";
  if (v >= 1000) return (v / 1000).toFixed(1) + "K";
  return fmt(v);
}
function fmtFine(n) {
  const v = Number(n) || 0;
  return v >= 10000 ? fmt(v) : v.toLocaleString("en-US", { maximumFractionDigits: 2 });
}

const CURS = [
  { id: "usd",  code: "USD",  sym: "$",  hue: "#1fb35c", names: { en: "US Dollar", ru: "Доллар США", fa: "دلار آمریکا" } },
  { id: "eur",  code: "EUR",  sym: "€",  hue: "#2f6fed", names: { en: "Euro", ru: "Евро", fa: "یورو" } },
  { id: "rub",  code: "RUB",  sym: "₽",  hue: "#2f6fed", names: { en: "Russian Ruble", ru: "Российский рубль", fa: "روبل روسیه" } },
  { id: "usdt", code: "USDT", sym: "₮",  hue: "#12a886", names: { en: "Tether USDT", ru: "Тетер USDT", fa: "تتر" } },
  { id: "gbp",  code: "GBP",  sym: "£",  hue: "#7b4bd8", names: { en: "Pound Sterling", ru: "Фунт стерлингов", fa: "پوند بریتانیا" } },
  { id: "cny",  code: "CNY",  sym: "¥",  hue: "#d1453c", names: { en: "Chinese Yuan", ru: "Китайский юань", fa: "یوان چین" } }
];
const CUR_BY = Object.fromEntries(CURS.map((c) => [c.id, c]));
const FALLBACK = { usd: 70000, eur: 76500, rub: 700, usdt: 70500, gbp: 89000, cny: 9600 };
const rates = Object.assign({}, FALLBACK);

const dayKey = new Date().toISOString().slice(0, 10);
let dayOpen = null;
try { const o = JSON.parse(localStorage.getItem("helpfy_open") || "null"); if (o && o.d === dayKey) dayOpen = o; } catch (_) {}

let seedN = (Date.now() / 60000) % 9973;
const rnd = () => { seedN = (seedN * 16807) % 2147483647; return (seedN % 100000) / 100000; };
function walk(len, amp) {
  const pts = [];
  let v = 0;
  for (let i = 0; i < len; i++) { v += (rnd() - 0.46) * amp; pts.push(v); }
  return pts;
}

let deltaCache = {};
function deltaOf(id) {
  const cur = rates[id];
  if (dayOpen && dayOpen[id] && cur) return { pct: ((cur - dayOpen[id]) / dayOpen[id]) * 100, abs: cur - dayOpen[id] };
  const pct = (rnd() * 1.6 - 0.55);
  return { pct, abs: cur * (pct / 100) };
}
function deltaCached(id) {
  if (!deltaCache[id]) deltaCache[id] = deltaOf(id);
  return deltaCache[id];
}

function seriesOf(id, range) {
  const base = Math.max(1, rates[id] || 1);
  const amp = { "1D": base * 0.0022, "1W": base * 0.006, "1M": base * 0.013, "1Y": base * 0.055, "5Y": base * 0.22 }[range] || base * 0.002;
  const rel = walk(48, amp / base);
  const start = (rnd() - 0.5) * amp * 2;
  const pts = rel.map((v) => v + start);
  pts[pts.length - 1] = 0;
  return pts.map((v) => base + v);
}

const order = { side: "buy", cur: "usd", range: "1D", amount: 100, limit: 0, useLimit: false };
const lang = () => t.dir === "rtl" ? "fa" : (document.documentElement.lang || "en");
const nameOf = (c) => c.names[lang()] || c.names.en;

async function loadRates() {
  const updated = document.getElementById("updated");
  let src = null;
  for (const [url, label] of [[FX_PRIMARY, "open.er-api"], [FX_SECOND, "ECB"]]) {
    try {
      const res = await jfetch(url);
      const data = await res.json();
      const r = data?.rates || {};
      if (r.IRR && r.RUB) {
        const toman = r.IRR / 10;
        if (r.USD) rates.usd = toman;
        if (r.EUR) rates.eur = toman / r.EUR;
        if (r.RUB) rates.rub = toman / r.RUB;
        if (r.GBP) rates.gbp = toman / r.GBP;
        if (r.CNY) rates.cny = toman / r.CNY;
        rates.usdt = rates.usd * 1.006;
        src = label;
        break;
      }
    } catch (_) {}
  }

  try {
    const res = await jfetch(CRYPTO);
    const data = await res.json();
    const usd = data?.tether?.usd;
    if (usd && rates.usd) rates.usdt = rates.usd * usd;
  } catch (_) {}

  if (src) {
    state.live = true;
    liveRates.on = true;
    liveRates.usd = Math.round(rates.usd);
    liveRates.rub = Math.round(rates.rub);
    liveRates.usdt = Math.round(rates.usdt);
    liveRates.ts = Date.now();
    if (!dayOpen) {
      dayOpen = Object.assign({ d: dayKey }, rates);
      try { localStorage.setItem("helpfy_open", JSON.stringify(dayOpen)); } catch (_) {}
    }
    if (updated) updated.textContent = `${t.refreshed} · ${src}`;
    document.getElementById("live-dot")?.classList.add("on");
    document.getElementById("exr-live-dot")?.classList.add("on");
  } else {
    state.live = false;
    if (updated) updated.textContent = `• ${t.updated} · ${t.off}`;
  }
  renderExchange();
  setTimeout(loadRates, 60000);
}

function priceFor(id) {
  const mid = rates[id] || 0;
  if (order.useLimit && order.limit > 0) return order.limit;
  return order.side === "buy" ? mid * 1.004 : mid * 0.996;
}

/* ---------- Market tiles (chand style) ---------- */
function miniSpark(id, up) {
  const pts = seriesOf(id, "1D").filter((_, i) => i % 3 === 0);
  const W = 120, H = 26, P = 3;
  const lo = Math.min(...pts), hi = Math.max(...pts), sp = hi - lo || 1;
  const line = pts.map((v, i) => `${(P + (i / (pts.length - 1)) * (W - P * 2)).toFixed(1)},${(H - P - ((v - lo) / sp) * (H - P * 2)).toFixed(1)}`).join(" ");
  const col = up ? "#1fb35c" : "#e5484d";
  return `<svg class="cx-tile-spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${line}" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/* ---- Exchange gate: club vs regular (choice persists, same live engine) ---- */
let exMode = null;
try { exMode = localStorage.getItem("helpfy_exmode") || null; } catch (_) {}
function renderExGate() {
  const gate = document.getElementById("ex-gate"), work = document.getElementById("ex-work");
  if (!gate || !work) return;
  gate.hidden = !!exMode;
  work.hidden = !exMode;
  const lab = document.getElementById("ex-modelab");
  if (lab) {
    const t = tNow();
    lab.textContent = exMode === "club" ? t.exClubT : exMode === "regular" ? t.exRegT : "";
  }
}
document.getElementById("ex-gate")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-exmode]");
  if (!b) return;
  exMode = b.dataset.exmode === "club" ? "club" : "regular";
  try { localStorage.setItem("helpfy_exmode", exMode); } catch (_) {}
  tg?.HapticFeedback?.impactOccurred?.("medium");
  renderExGate();
  setTimeout(() => document.getElementById("ex-work")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
});
document.getElementById("ex-switch")?.addEventListener("click", () => {
  exMode = null;
  try { localStorage.removeItem("helpfy_exmode"); } catch (_) {}
  tg?.HapticFeedback?.impactOccurred?.("light");
  renderExGate();
  setTimeout(() => document.getElementById("ex-gate")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
});

function renderMarket() {
  const wrap = document.getElementById("cx-tiles");
  if (!wrap) return;
  wrap.innerHTML = CURS.map((c) => {
    const d = deltaCached(c.id);
    const up = d.pct >= 0;
    return `<button class="cx-tile${order.cur === c.id ? " active" : ""}" data-cur="${c.id}" style="--hue:${c.hue}">
        <span class="cx-tile-top">
          <span class="cx-badge">${c.sym}</span>
          <span class="cx-tile-tx">
            <span class="cx-tile-name">${nameOf(c)}</span>
            <span class="cx-tile-code">${c.code}</span>
          </span>
        </span>
        <span class="cx-tile-delta ${up ? "up" : "down"}">${up ? "▲" : "▼"} ${(up ? "+" : "") + d.pct.toFixed(1)}%</span>
        <span class="cx-tile-price">${fmt(rates[c.id])}</span>
        ${miniSpark(c.id, up)}
      </button>`;
  }).join("");
}

/* ---------- Detail + chart ---------- */
function renderDetail() {
  const c = CUR_BY[order.cur];
  if (!c) return;
  const pts = seriesOf(c.id, order.range);
  const lo = Math.min(...pts);
  const hi = Math.max(...pts);
  const d = deltaCached(c.id);
  const up = d.pct >= 0;

  const badge = document.getElementById("cx-badge");
  const name = document.getElementById("cx-name");
  const code = document.getElementById("cx-code");
  const price = document.getElementById("cx-price");
  const delta = document.getElementById("cx-delta");
  const hEl = document.getElementById("cx-h");
  const lEl = document.getElementById("cx-l");
  const svg = document.getElementById("cx-svg");
  if (badge) { badge.textContent = c.sym; badge.style.background = c.hue; }
  if (name) name.textContent = nameOf(c);
  if (code) code.textContent = c.code;
  if (price) price.textContent = fmt(rates[c.id]);
  if (delta) {
    delta.textContent = `${up ? "▲" : "▼"} ${(up ? "+" : "") + d.pct.toFixed(1)}%`;
    delta.style.color = up ? "#1fb35c" : "#e5484d";
  }
  if (hEl) hEl.textContent = fmtFine(hi);
  if (lEl) lEl.textContent = fmtFine(lo);
  const oEl = document.getElementById("cx-o");
  if (oEl) oEl.textContent = fmtFine(dayOpen && dayOpen[c.id] ? dayOpen[c.id] : pts[0]);

  if (svg) {
    const W = 320, H = 120, P = 10;
    const span = hi - lo || 1;
    const x = (i) => P + (i / (pts.length - 1)) * (W - P * 2);
    const y = (v) => H - P - ((v - lo) / span) * (H - P * 2);
    const line = pts.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    const area = `${P},${H - P} ${line} ${W - P},${H - P}`;
    const lastX = x(pts.length - 1).toFixed(1);
    const lastY = y(pts[pts.length - 1]).toFixed(1);
    svg.innerHTML = `
      <defs><linearGradient id="cxg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${c.hue}" stop-opacity=".28"/>
        <stop offset="100%" stop-color="${c.hue}" stop-opacity="0"/>
      </linearGradient></defs>
      <polygon points="${area}" fill="url(#cxg)"/>
      <polyline points="${line}" fill="none" stroke="${c.hue}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${lastX}" cy="${lastY}" r="4.5" fill="${c.hue}" stroke="#fff" stroke-width="2"/>
    `;
  }
}

/* ---------- Order panel ---------- */
function renderOrder() {
  const c = CUR_BY[order.cur];
  if (!c) return;
  const rate = priceFor(c.id);
  const toman = (order.amount || 0) * rate;
  const buy = order.side === "buy";

  document.querySelectorAll(".ord-tab").forEach((b) => b.classList.toggle("active", b.dataset.side === order.side));
  const lab = document.getElementById("ord-lab");
  if (lab) lab.textContent = `${buy ? t.iWant : t.iSell} ${nameOf(c)}`;
  const badge = document.getElementById("ord-badge");
  if (badge) { badge.textContent = c.sym; badge.style.background = c.hue; }
  const code = document.getElementById("ord-code");
  if (code) code.textContent = c.code;
  const payLab = document.getElementById("ord-pay-lab");
  if (payLab) payLab.textContent = buy ? t.youPay : t.youGet;
  const res = document.getElementById("ord-res");
  if (res) res.textContent = order.amount ? fmt(toman) : "0";
  const rateEl = document.getElementById("ord-rate");
  if (rateEl) rateEl.textContent = `1 ${c.code} = ${fmt(rate)} ${t.tomanShort}`;
  const go = document.getElementById("ord-go");
  if (go) {
    const verb = buy ? t.buyNow : t.sellNow;
    go.textContent = order.amount > 0 ? `${verb} ${c.sym}${fmt(order.amount)}` : verb;
  }
  renderQuick();
  const box = document.getElementById("ord-limit");
  const cb = document.getElementById("ord-limit-cb");
  if (cb) cb.checked = order.useLimit;
  if (box) box.hidden = !order.useLimit;
}

function renderExchange() {
  deltaCache = {};
  renderExGate();
  renderMarket();
  renderDetail();
  renderOrder();
  renderHomeMarket();
}

/* ---------- Wiring ---------- */
document.getElementById("cx-tiles")?.addEventListener("click", (e) => {
  const b = e.target.closest(".cx-tile");
  if (!b) return;
  order.cur = b.dataset.cur;
  tg?.HapticFeedback?.impactOccurred?.("light");
  renderExchange();
});

document.getElementById("cx-ranges")?.addEventListener("click", (e) => {
  const b = e.target.closest(".seg-btn");
  if (!b) return;
  order.range = b.dataset.r;
  document.querySelectorAll("#cx-ranges .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
  renderDetail();
});

document.querySelectorAll(".ord-tab").forEach((tab) =>
  tab.addEventListener("click", () => {
    order.side = tab.dataset.side;
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderOrder();
  })
);

document.getElementById("ord-swap")?.addEventListener("click", () => {
  order.side = order.side === "buy" ? "sell" : "buy";
  tg?.HapticFeedback?.impactOccurred?.("light");
  renderOrder();
});

const ordAmt = document.getElementById("ord-amt");
ordAmt?.addEventListener("input", () => {
  const raw = String(ordAmt.value).replace(/[^0-9.]/g, "");
  order.amount = parseFloat(raw) || 0;
  renderOrder();
});
ordAmt?.addEventListener("focus", () => ordAmt.select());

document.getElementById("ord-limit-cb")?.addEventListener("change", (e) => {
  order.useLimit = e.target.checked;
  renderOrder();
});
document.getElementById("ord-limit-in")?.addEventListener("input", (e) => {
  order.limit = parseFloat(e.target.value) || 0;
  renderOrder();
});
document.getElementById("ord-go")?.addEventListener("click", () => {
  const c = CUR_BY[order.cur];
  const toman = order.amount * priceFor(c.id);
  if (!order.amount) { ordAmt?.focus(); return; }
  toast(`${order.side === "buy" ? t.buyNow : t.sellNow} ${fmt(order.amount)} ${c.code} · ${fmt(toman)} ${t.tomanShort}`, 2600);
  tg?.HapticFeedback?.notificationOccurred?.("success");
  logEv("exchange", "order", order.side + ":" + c.code);
});

let ratesStarted = false;
function ensureRates() {
  if (ratesStarted) return;
  ratesStarted = true;
  loadRates();
}

/* ============ GROWTH MODULES: HOUSING / VISA / COURSES / EXCHANGE EXTRAS ============ */

const GROWTH_T = {
  en: {
    qty: "Quick amounts", trend: "24h trend", trendNote: "Sample trend",
    hSearch: "Search flats, metro, district…", fAny: "Any", noFlat: "No flats match your filters",
    hResult: "{n} listings", hFound: "{n} homes found", reqBtn: "Request", reqed: "Requested", reqSent: "Sent to {n}",
    housingTitle2: "Find your home or roommate",
    housingSub2: "Looking for a place to rent, a room to share, or the right roommate? Helpfy helps you find a home that fits your budget, location, lifestyle, and move-in date.",
    hFeat1T: "Verified homes & roommates", hFeat1S: "Browse homes and roommate profiles checked before they go live.",
    hFeat2T: "Smart matching", hFeat2S: "Tell us what you need and Helpfy finds homes and roommates that match you.",
    hFeat3T: "Made for students", hFeat3S: "Find student-friendly homes, rooms, and roommates across Russia.",
    hLook: "What are you looking for?",
    hModeHome: "Rent a home", hModeHomeS: "Find an apartment or room for yourself.",
    hModeRoom: "Find a roommate", hModeRoomS: "Find someone compatible to share a home with.",
    hModeBoth: "Home + roommate", hModeBothS: "Find a place and compatible roommates together.",
    hFind: "Find your place", hBudget: "Budget", hUpTo20: "Up to 20k", hUpTo35: "Up to 35k", hUpTo50: "Up to 50k", hMin50: "50k+",
    hArea: "Area", hMetro: "Metro", hMetroPh: "Choose metro station or line…",
    hMove: "Move-in", hAnyDate: "Any date", hThisMonth: "This month", hNextMonth: "Next month", hPickDate: "Choose a date",
    hAvailNow: "Available now", hAvailNext: "Available next month", hViewHome: "View home →",
    hRoom1: "1 room", hRoomN: "{n} rooms", hPerMonth: "/ month",
    hRoomTitle: "Looking for a roommate?", hRoomSub: "Tell Helpfy a little about yourself and we'll find people who fit your lifestyle.",
    rmKicker: "Roommates · Moscow", rmHero: "Live with someone right.", rmSub: "Verified roommates across Moscow — matched to your budget, area and lifestyle.", rmLive: "{n} verified in Moscow", rmTeaseT: "Your top matches right now", rmLocked: "Subscribe to reveal", rmSubK: "Match alerts", rmSubT: "Never miss your match.", rmSubS: "New compatible roommates join every week. Subscribers hear first — free.", rmSubBtn: "Notify me", rmSubOn: "You're on the list ✓", rmSubDone: "Done — we'll ping you about new matches.", rmHowT: "How it works", rmHow1T: "Tell us", rmHow1S: "Budget, area, lifestyle — 30 seconds.", rmHow2T: "Meet your deck", rmHow2S: "Swipe real, verified profiles.", rmHow3T: "Say salaam", rmHow3S: "Request, connect, move in.", rmTuneT: "Fine-tune your match", rmTuneS: "Adjust below — your top matches update live.",
    pfTitle: "Your profile", pfSub: "Homes and roommates see this card.", pfPhoto: "Add photo", pfChange: "Change photo", pfNamePh: "Your name", pfAgePh: "Age", pfIAm: "I am", pfContactPh: "Phone or @username", pfBudget: "My budget / mo", pfLife: "About me", pfSave: "Save profile", pfSaved: "Profile saved — good luck!", pfNeed: "One step first — who are you?", pfCreate: "Create your profile", pfComp: "{n}% complete", dmSwipe: "Swipe", dmScroll: "Scroll", pfLike: "Like", pfPass: "Pass",
    prKicker: "Three taps to your people", prWhoQ: "Who would you like to live with?", prWhoS: "Tap one — you can change it any time.", prWhoF: "Calm evenings, shared chores", prWhoM: "Easy-going and tidy", prWhoA: "Open to anyone compatible", prAnyone: "Anyone", prWhereQ: "Which area feels right?", prWhereS: "We are live in Moscow — pick a district, or keep it open.", prAnyArea: "Any area", prAnyAreaS: "Show me everyone", prNext: "Next", prReadyK: "Your shortlist", prReadyQ: "This is who is waiting", prReadyS: "people fit what you are looking for.", prReadyS1: "person fits what you are looking for.", prShow: "Show me my matches",
  rgTitle: "Who's looking?", rgSub: "Your card in 20 seconds — photo, name, age.", rgSave: "Create my card", rgModeT: "How fast?", rgFastT: "Super fast", rgFastS: "3 taps · instant deck", rgExpertT: "Expert filters", rgExpertS: "Budget · preference · lifestyle", rgFastB: "Your budget", rgSee: "See my matches", rgNeed: "Finish your card first",
    rwHero: "Find your kind of roommate.", rwSub: "Good living starts with finding the right person. Let's make that easy.", rwB1t: "Better matches", rwB1s: "Lifestyle-first pairing", rwB2t: "Shared budgets", rwB2s: "Split rent fairly", rwB3t: "Comfortable home", rwB3s: "Live at ease together", rwGo: "Find my roommate", rwHave: "I already have an account", rwNote: "Your profile. Your preferences. Your choice.",
    rwAsk: "Looking for a roommate?", rwYesT: "Yes, find me a roommate", rwYesS: "See who fits — takes a minute", rwNoT: "Not now — show me housing", rwNoS: "Browse flats and rooms instead",
    wzBudgetQ: "What is your budget?", wzBudgetS: "Monthly, in rubles. “Any” is a fine answer.", wzLifeQ: "What makes a home feel right?", wzLifeS: "Pick what feels like home — skip the rest.",
    wzNameQ: "What should we call you?", wzAgeQ: "How old are you?", wzPhotoQ: "Add your photo", wzPhotoS: "People recognize faces faster.", wzPrevQ: "This is you", wzPrevS: "This is how others see you.", wzGo: "Continue", wzBack: "Back", wzSkip: "Skip", wzLook: "Looks good", wzEdit: "Edit profile",
    rpReport: "Report", rpBlock: "Block", rpThanks: "Thanks — we'll review this profile.", rpHidden: "Hidden — you won't see them again.",
    whyBudgetOk: "Budget fits", whyBudgetNo: "Over your budget", whyShare: "{n} shared habits", whyDiff: "Different routines", whyPref: "Fits your preference", whyPrefAny: "Open to anyone", whyPrefNo: "Different preference",
    udUndo: "Undo", udDone: "Undone — welcome back.", dSuper: "Super-liked {n} — you'll stand out.", dSuperB: "Super",
    pmPrev: "Preview · billing not connected", pmTitle: "Find your better match.", pmSub: "Make your search more focused, flexible and personal.", pmB1t: "Undo a pass", pmB1s: "Bring back the last profile you passed.", pmB2t: "30 daily likes", pmB2s: "Free accounts get 10 a day.", pmB3t: "Featured card", pmB3s: "Stand out in the deck.", pmMName: "Monthly", pmMPer: "per month", pmYName: "Yearly", pmYPer: "per year", pmPH: "Sample price", pmTerms: "Renews until cancelled · cancel anytime · preview only, no payment is processed.", pmGo: "Continue with Premium", pmTry: "Preview features", pmLater: "Maybe later", pmNoBill: "Preview only — no charge was made.", pmTryOn: "Preview on — enjoy Premium.", pmCap: "Daily likes used up — fresh ones tomorrow.", pmFeat: "Feature my card", pmFeatOn: "Featured ✓", pmFrom: "From",
    hGender: "Who are you looking to live with?", hMale: "Male", hFemale: "Female", hNoPref: "No preference",
    hCountL: "How many roommates?",
    hLife: "What matters to you?",
    hBack: "All options", hdBudgetL: "Shared budget / mo", hdUp10: "Up to 10k", hdUp15: "Up to 15k", hdUp20: "Up to 20k",
    hdLike: "LIKE", hdPass: "PASS", hdLeft: "{n} left", hdEmpty: "Your next roommate might be one filter away.", hdWiden: "Try widening your budget or lifestyle.",
    hdSeenT: "You've seen everyone", hdReqN: "{n} requests sent", hdReplay: "Replay deck", hdRibbon: "Requested",
    hdReset: "Adjust filters", hdHint: "Swipe to choose · tap card for details", hdView: "View profile →",
    hdBudget: "Shared budget", hdC: "{n} picks for you", rmqN: "{n} roommates", rmq1: "1 roommate",
    hFilterS: "Set your filters — see only homes that fit.", hFilters: "Filters", hStep: "Step {a} of {b}",
    mTitle: "Request sent!", mSub: "Matching homes for you both: {n}", mYes: "See matching homes", mNo: "Not now",
    lifeQuiet: "Quiet", lifeNearUni: "Near university", lifeNearMetro: "Near metro", lifeFurnished: "Furnished",
    lifePrivate: "Private room", lifeInternet: "Internet", lifeStudent: "Student-friendly", lifePet: "Pet-friendly",
    hxTitle: "Find your place", hxSub: "Live homes — tap a filter and the list updates instantly.",
    hmHelloSub: "What can Helpfy do for you today?", hxFaceSub: "Pick a colour and a shape — or just start typing.",
    hxColor: "Colour", hxShape: "Shape",
    hxSearchPh: "Search area, metro or vibe…",
    hxMore: "More", hxVibe: "Your vibe", hxVibeNone: "Pick what matters", hxVibeN: "{n} picked",
    hxSortMatch: "Best match", hxSortPrice: "Price", hxSortNew: "Newest",
    hxHomes: "{n} homes", hxHome1: "1 home",
    hxProfile: "Your profile", hxProfileS: "Make it yours", hxProfileTitle: "Your search profile",
    hxProfileSub: "We use this to rank homes — it stays on your device.",
    hxName: "What should we call you?", hxNamePh: "Your name",
    hxInterests: "What matters in a home?", hxInterestsS: "Pick a few — matches rise to the top.",
    hxSave: "Save profile", hxSurprise: "Surprise me", hxSaved: "Saved — your matches are tuned.",
    hxReset: "Clear filters", hxSheetNote: "Results update as you choose.",
    hxBudgetTitle: "Monthly budget", hxAreaTitle: "Area", hxWhenTitle: "Move-in", hxMoreTitle: "More filters",
    hxMetro: "Metro station", hxDate: "Exact date", hxApply: "Show homes",
    hxNoMatch: "Nothing fits — yet.", hxNoMatchS: "Try a wider budget or clear a filter. New homes land every day.",
    hxMatch: "match", hxView: "View home", hxNow: "Available now", hxNext: "Next month", hxAll: "All",
    hxWider: "{n} more homes outside your filters",
    hMatches: "Your roommate matches", hMatchW: "Match", hViewProfile: "View profile →",
    hWhyT: "Why this match?", hWhyS: "Helpfy compares:",
    hF1: "Budget", hF2: "Location", hF3: "Move-in date", hF4: "Room type", hF5: "Lifestyle", hF6: "Preferences",
    hWhyFit: "Looks like a great fit.", hViewRoommate: "View roommate →",
    hContact: "Contact", hSave: "Save", hChatT: "We'll connect you with {n} soon",
    tomanShort: "Toman",
    vChoose: "Choose your visa track", vWizard: "Application flow", vMark: "Mark step complete",
    visApply: "Submit application", visApplied: "Submitted · pending review", visReset: "Start over",
    docsDone: "{a}/{b} documents", vStep: "Step {i} of {s}",
    jPath: "Your path", jUni: "University", jAdm: "Admission", jInv: "Invitation", jVisa: "Visa", jHs: "Housing", jRu: "Russia",
    eduAdmT: "Study in Russia, step by step",
    eduAdmS: "From choosing a university to invitation, documents and visa — Helpfy walks the whole way with you.",
    aNeedT: "What do you need?",
    aNeedUni: "Find a university", aNeedUniS: "Find the right program and university in Russia.",
    aNeedDoc: "Prepare documents", aNeedDocS: "Check requirements and track your admission.",
    aNeedVisa: "Invitation & visa", aNeedVisaS: "After admission, open your Visa File.",
    aFindT: "Find your university", aSub: "What do you want to study?", aCity: "Where do you want to study?",
    aLevel: "Study level?", aBudget: "Your budget", aSch: "I need a scholarship", aAny: "Any",
    subMed: "Medicine", subBio: "Biology", subEng: "Engineering", subIt: "Computer Science", subEcon: "Business", subArch: "Architecture", subOther: "Other",
    cityMoscow: "Moscow", citySpb: "Saint Petersburg", cityKazan: "Kazan", cityNovosibirsk: "Novosibirsk", cityOther: "Other cities",
    lvlBachelor: "Bachelor", lvlMaster: "Master", lvlSpecialist: "Specialist", lvlPhd: "PhD", lvlPrep: "Preparatory",
    bY1: "Up to ₽150k / year", bY2: "₽150k–300k / year", bY3: "₽300k–500k / year", bY4: "₽500k+ / year",
    aMatches: "matching universities", aNone: "No universities match — loosen a filter",
    aOpen: "Admissions open", aClosed: "Admissions closed", aMatchW: "Match",
    aViewUni: "View", aPrograms: "Programs", aTuition: "Tuition", aPerYear: "/ year",
    aDeadline: "Deadline", aReqs: "Requirements", aStartAdm: "Start application", aPickFirst: "Pick a university first",
    aFileT: "Your admission", aIntake: "Intake", aDocsDone: "documents ready",
    aS1: "Choose university", aS2: "Prepare documents", aS3: "Submit application", aS4: "University decision", aS5: "Invitation", aS6: "Visa", aS7: "Arrival in Russia",
    aSubmitApp: "Submit application", aCheckDec: "Check decision", aSaveInv: "Save invitation", aOpenVisa2: "Open Visa File", aOpenArr: "Open arrival checklist", aInvSaved: "Invitation saved",
    aDocT: "Your checklist",
    adoc1: "Passport", adocD1: "Valid 6+ months. Bio-page scan, JPG or PDF.",
    adoc2: "Diploma", adocD2: "School certificate or degree proving graduation.",
    adoc3: "Translation", adocD3: "Notarized Russian translation of your diploma.",
    adoc4: "Photos", adocD4: "Color 3×4 cm photos on white background.",
    adoc5: "Medical", adocD5: "Health certificate and HIV test for the invitation.",
    adoc6: "Other", adocD6: "Program-specific papers — check your university.",
    aAiT: "Helpfy Assistant", aAiS: "Don't know where to start?",
    aQ1: "How do I apply for medicine in Russia?", aQ2: "What documents do I need?",
    aQ3: "Which university fits my budget?", aQ4: "When does admission close?",
    aQ5: "Do I need to translate my diploma?",
    aCongT: "Congratulations!", aCongS: "You've received your university invitation.",
    aCongNext: "Next step: prepare your visa", aCongGo: "Open Visa File →",
    vStatusT: "Status", vChoose: "Choose your visa track", vPrep: "Preparing documents",
    vJourneyT: "Visa journey", vJ1: "University", vJ2: "Invitation", vJ3: "Documents", vJ4: "Application", vJ5: "Processing", vJ6: "Visa ready",
    vOthersT: "Other visas", vTourT: "Tourist", vTourS: "For trips to Russia.", vWorkT: "Work", vWorkS: "For working in Russia.",
    vOtherT: "Other", vOtherS: "See available options.", vOtherMsg: "Tell us what you need — support will help.",
    vGateT: "Visa assistance or tourism?", vGateS: "Pick a path — you can switch any time.", vAssistT: "Visa assistance", vAssistS: "Invitations, checklists and timelines.", vTourT: "Tourism", vTourS: "See Russia first — visa when you are ready.", vSwitch: "Switch", vTourTitle: "Where to?", vTourSub: "Tourist visas allow stays up to 30 days.", vTourCta: "Start tourist visa",
    vqStartT: "Going to Russia?", vqStartS: "Let's find the right visa for you.", vqStart: "Start",
    vqWhy: "Why are you going to Russia?",
    vqStudy: "Study", vqStudyS: "I want to study",
    vqTravel: "Travel", vqTravelS: "I want to visit",
    vqWork: "Work", vqWorkS: "I want to work",
    vqUni: "Do you already have a university?",
    vqYes: "YES", vqNo: "NO",
    vqYesHave: "I already have admission", vqNoHelp: "Help me find one",
    vqPickUni: "Choose your university",
    vqInv: "Do you already have an invitation?",
    vqYesHaveIt: "I have one", vqNoNeed: "I need one",
    vqPass: "Do you already have a passport?",
    vqYesPass: "I have a valid passport", vqNoPass: "Not yet",
    vqApplied: "Have you applied for your visa?",
    vqYesApp: "I already applied", vqNoApp: "Not yet",
    vqNext: "Your next step", vqGoNext: "Next",
    vqAlmost: "You're almost ready.", vqStart2: "Let's get you started.", vqDone: "You're all set.",
    vqGuide: "Helpfy will guide you through it.", vqContinue: "Continue", vqRetake: "Retake",
    vqNextUni: "Find a university", vqNextInv: "Get your invitation", vqNextPass: "Get your passport",
    vqNextApply: "Apply for your visa", vqNextDone: "Get ready for Russia",
    hArrT: "Welcome to Russia", hArrS: "Your next checklist:",
    arr1: "Visa", arr2: "Ticket", arr3: "Registration", arr4: "Migration card",
    arr5: "University", arr6: "Housing", arr7: "Health insurance", arr8: "Bank & money",
    hArrGo: "Prepare for arrival", hArrGoDone: "Checklist saved — have a smooth trip",
    eCoursesT: "Courses", famAll: "All", famPro: "AI & Professional", famLang: "Languages", pathT: "Learning path", lsnN: "Lesson {n}", startL: "Start lesson", correctT: "Correct!", wrongT: "Not quite — try again", lockedT: "Finish the previous lesson first", certT: "Certificate", certBtn: "View certificate", certLine: "Certificate of completion · Helpfy Education · Not an accredited qualification", certPrint: "Print", certAnon: "Helpfy learner", cDate: "Date",
    rdT: "Further reading", rdMin: "min", rdOpen: "Open", rdRead: "Mark as read", studyT: "About {n} min + project", dgGo: "Check my level", dgT: "Level check", dgR0: "Start from lesson 1 \u2014 strong foundations first.", dgR1: "Solid base \u2014 breeze through the first lessons, then push.", dgR2: "Advanced \u2014 use Review mode and the capstone.", capT: "Capstone project", capGo: "Capstone project", capRubric: "Rubric \u2014 tick all three to submit", capWrite: "Describe your work\u2026", capSub: "Submit project", capDone: "Submitted", capNeed: "Tick all three checks and describe your work.", capDist: "with Capstone Project",
    onbT: "What brings you here?", onbS: "Pick a goal \u2014 we will tune your courses around it.", onbSkip: "Skip", onbStart: "Start learning", onbDaily: "Daily goal", gExam: "Exams", gCareer: "Career", gLang: "Language", gTrip: "Travel", revBtn: "Review {n}", revT: "Review", revDone: "Review complete!", revGain: "+{n} XP earned", masAcc: "Accuracy {n}%", tutWhyLead: "Here is the catch:", tutWhyIs: "The answer is", tutWhyNone: "Answer any lesson question first \u2014 then ask me why.",
    svHo: "{n} roommates \u00b7 {m} homes", svVi: "Student \u00b7 Tourist \u00b7 Work", svViL: "visa routes", svEd: "{n} lessons \u00b7 {m} courses",
    anWeek: "This week \u00b7 this device", anViews: "Screen views", anConv: "Key actions", anRef: "Top source", anNoData: "No activity yet",
    ofTag: "Founding 100", ofTitle: "Lifetime Academy access for early supporters", ofSub: "One payment of ₽990. Only 100 spots. Fully refundable before launch.", ofJoin: "Claim my spot", ofContactPh: "Email or Telegram @ for your invite", ofSave: "Save", ofDone: "You are on the list", ofSavedNote: "Saved on this device. We will reach out before launch.", ofMsg: "Message us", anExport: "Export my data", anJoined: "Founding-100 place", anCopied: "Copied — paste it anywhere",
    etLearn: "Learn", tutSub: "Your study buddy — answers from our courses", tutPh: "Ask about any lesson…", gStreak: "day streak", gXp: "XP", gHearts: "hearts", gGoal: "{n} XP daily goal", streakT: "Day {n} streak — keep it burning!", prBadge: "Practice · +1 heart, no XP", prHeart: "+1 heart", eqCheck: "Check", eqPh: "Type it here", eqRev: "Correct answer:", syT: "Syllabus", syHours: "{h} hours total", syOutcomes: "Outcomes", syStages: "Stages", syLive: "live", syPlanned: "planned", syGrad: "Graduation", syVal: "Validation", pjT: "Projects", pjMS: "Milestones", pjEvidence: "Evidence", pjPh: "Results, numbers, links (20+ chars)", pjRubric: "Rubric - tick what you met", pjScore: "Score {s} / pass {p}", pjSubmit: "Submit project", pjResubmit: "Resubmit", pjSubmitted: "Submitted (self-assessed)", pjNeed: "Tick all milestones, add evidence (20+ chars), reach the pass score", pjDefense: "Defense (written)", pjD0: "Q1: which technical choice mattered most, and why?", pjD1: "Q2: where is your solution most likely to fail?", pjD2: "Q3: which trade-off did you accept?", pjDefSave: "Save defense", pjSelf: "Self-assessed on-device - no human review in this build.", objT: "Objectives", sumT: "Summary", sumStart: "Start learning", sumRef: "Reference library", reqT: "Required", recT: "Recommended", advT: "Advanced", hintT: "Get a hint", hintMore: "More help", lockedPrev: "Finish the previous stage projects first", whyT: "Why", masT: "Mastery", nmPh: "Type the number", st1: "01 | Read", st2: "02 | Quiz", st3: "03 | Recall", st4: "04 | Calculate", st5: "05 | Build", miniT: "Mini-build", miniPh: "Type your answer", miniDone: "Built", discT: "Discuss", discPh: "Ask about this lesson", discAsk: "Ask", discAI: "AI answer from lesson text - verify it", discRes: "Resolve", discOpen: "Reopen", discEmpty: "No questions yet", rflT: "Reflect", msNot: "Not started", msPrac: "Practice", msDem: "Demonstrated", msMas: "Mastered", upNext: "Up next", upDone: "All caught up", abtT: "About", rtyU: "retries unlimited", rvT: "Reviews", rvEmpty: "No submissions yet", trkT: "Tracks", trkAll: "All courses", srcT: "Sources", failT: "Out of hearts!", failS: "Mistakes cost hearts. Breathe — a fresh heart lands soon.", failNext: "Next heart in ≈{n} min", failPrac: "Practice to earn a heart", tutHi: "Hi! I’m me&ai.", tutCap: "I know all {n} courses by heart. Ask me to explain a lesson, quiz you, or give a hint.", tutCh1: "Explain a lesson", tutCh2: "Quiz me", tutCh3: "Give me a hint", tutCh4: "Summarize a course", tutWhich: "Which topic? Pick one to start:", tutNoCtx: "Open any lesson first — then ask me for a hint.", tutHintLead: "Here’s a nudge:", tutHintNot: "it’s not", tutHintRe: "Re-read the lesson text — the answer is hiding there.", tutRight: "Exactly!", tutWrong: "Not quite — try again.", tutLost: "I only know our {n} courses. Try one of these:", tutOpen: "Open this lesson", tutOpenPath: "Open course",
    eduHeroT: "Study in Russia.", eduHeroS: "Courses, a study buddy, and certificates — all in one place.",
    eduFind: "Find a university", eduHaveAdm: "I already have an admission",
    eduContinue: "Continue application", eduBrowse: "Browse universities",
    wSubT: "What do you want to study?", wSubS: "Tell us what you're looking for.",
    wCityT: "Where do you want to study?", wProgT: "Choose your program", wBack: "Back",
    cityAny: "Any city",
    pgGenMed: "General Medicine", pgDent: "Dentistry", pgPharm: "Pharmacy",
    pgBio: "Biology", pgGen: "Genetics", pgMicro: "Microbiology",
    pgMech: "Mechanical Engineering", pgCivil: "Civil Engineering", pgElec: "Electrical Engineering",
    pgCS: "Computer Science", pgSE: "Software Engineering", pgDS: "Data Science",
    pgBA: "Business Administration", pgEco: "Economics", pgFin: "Finance",
    pgPrep: "Preparatory Course", pgRus: "Russian Language", pgFound: "Foundation Year",
    aYrs: "{n} years",
    wResT: "Your universities", wResS: "{n} programs match your preferences", aFrom: "From",
    upLang: "English / Russian",
    appT: "Application", appProg: "In progress", appOf: "of", appDocs: "Documents",
    appSubmit: "Submit application",
    appSubT: "Application submitted", appSubS: "We're waiting for the university's decision.",
    appTl1: "Submitted", appTl2: "Under review", appTl3: "Decision", appTl4: "Invitation",
    invT: "You're accepted.", invS: "Your university invitation is ready for the next step.", invGo: "Continue to visa",
    vReady: "Ready to apply", vProc: "Processing",
    vNotify: "We'll notify you when something changes.", vViewDocs: "View documents",
    fabT: "Ask Helpfy", fabS: "Ask about your application", fabPh: "Ask anything…",
    uniSaved: "Saved", uniLink: "Link copied",
    upPhoto: "Upload photo", noDoc: "Don't have", badPhoto: "Please choose a photo",
    eEnr: "Enrolled in {n} course(s)", enroll: "Enroll", enrolled: "Enrolled", cWeeks: "{n} weeks",
    cFee: "from {p}/mo", accReq: "Housing requests", accCourses: "Course enrollments", accVisa: "Visa applications",
    market: "Market", limit: "Limit", sell: "Sell", buy: "Buy", limitPh: "Your price · Toman", youSend: "You send", youGet: "You get", youPay: "You pay",
    iWant: "I want to buy", iSell: "I want to sell", buyNow: "Buy", sellNow: "Sell", continue: "Continue", toman: "Toman",
    didYouMean: "Did you mean?",
    fEx: ["100 euros to toman", "500 dollars to toman", "dollar rate today"],
    fHo: ["roommate in moscow", "cheap flat near metro", "flats under 30000"],
    fVi: ["student visa steps", "tourist visa documents", "do I need an invitation"],
    fEd: ["sechenov programs", "is there any scholarship", "when is the deadline"],
    fGe: ["dollar rate today", "find a roommate", "student visa steps"],
    hmGm: "Good morning", hmGa: "Good afternoon", hmGe: "Good evening", hmNeed: "What do you need today?",
    hmExT: "Exchange", hmExS: "Currencies & money",
    hmHmT: "Khuneh & Hamkhuneh", hmHmS: "Find your place in Russia", hmHomesN: "homes",
    hmVsT: "Visa File", hmVsS: "Your Russian visa journey", hmVStart: "Not started", hmVStep: "Step {a} of {b}", hmVReady: "Ready",
    hmEdT: "Education File", hmEdS: "Study smarter with AI", hmTools: "AI Study Tools",
    hmOpenEx: "Open Exchange", hmFindHome: "Find a home", hmOpenVisa: "Open Visa File", hmStart: "Start learning",
    hmQuick: "Quick actions", hmGoEx: "Exchange money", hmGoRoom: "Find roommate", hmGoVisa: "Check visa", hmGoAI: "Study with AI",
    today: "Today", trendDay: "Today", srcLive: "live · open.er-api / ECB · CoinGecko", off: "offline · last known",
    pTmn: "Toman", pRub: "Ruble", pUsd: "Dollar", pUsdt: "Tether", tmnName: "Toman = 10 IRR"
  },
  ru: {
    qty: "Быстрая сумма", trend: "Тренд за 24ч", trendNote: "Предварительный тренд",
    hSearch: "Поиск квартир, метро, района…", fAny: "Любая", noFlat: "Нет квартир по фильтрам",
    hResult: "Объявлений: {n}", hFound: "Найдено: {n}", reqBtn: "Отклик", reqed: "Отклик отправлен", reqSent: "Отклик отправлен: {n}",
    housingTitle2: "Найдите дом или соседа",
    housingSub2: "Хотите снять жильё, комнату или найти соседа? Helpfy подберёт вариант под ваш бюджет, район, образ жизни и дату заезда.",
    hFeat1T: "Проверенные дома и соседи", hFeat1S: "Объявления и анкеты проходят проверку перед публикацией.",
    hFeat2T: "Умный подбор", hFeat2S: "Расскажите, что нужно, и Helpfy найдёт подходящие дома и соседей.",
    hFeat3T: "Создано для студентов", hFeat3S: "Студенческое жильё, комнаты и соседи по всей России.",
    hLook: "Что вы ищете?",
    hModeHome: "Снять жильё", hModeHomeS: "Квартира или комната для себя.",
    hModeRoom: "Найти соседа", hModeRoomS: "Найдите совместимого соседа.",
    hModeBoth: "Дом + сосед", hModeBothS: "Жильё и соседи вместе.",
    hFind: "Найти жильё", hBudget: "Бюджет", hUpTo20: "До 20k", hUpTo35: "До 35k", hUpTo50: "До 50k", hMin50: "50k+",
    hArea: "Район", hMetro: "Метро", hMetroPh: "Выберите станцию метро…",
    hMove: "Заезд", hAnyDate: "Любая дата", hThisMonth: "В этом месяце", hNextMonth: "В следующем", hPickDate: "Выбрать дату",
    hAvailNow: "Свободно сейчас", hAvailNext: "Со следующего месяца", hViewHome: "Смотреть жильё →",
    hRoom1: "1 комната", hRoomN: "{n} комнаты", hPerMonth: "/ месяц",
    hRoomTitle: "Ищете соседа?", hRoomSub: "Расскажите немного о себе — подберём подходящих людей.",
    rmKicker: "Соседи · Москва", rmHero: "Живите с подходящим человеком.", rmSub: "Проверенные соседи по всей Москве — подберём по бюджету, району и образу жизни.", rmLive: "{n} проверенных в Москве", rmTeaseT: "Ваши лучшие совпадения", rmLocked: "Подпишитесь, чтобы открыть", rmSubK: "Уведомления", rmSubT: "Не пропустите своего соседа.", rmSubS: "Новые подходящие соседи — каждую неделю. Подписчики узнают первыми — бесплатно.", rmSubBtn: "Уведомить меня", rmSubOn: "Вы в списке ✓", rmSubDone: "Готово — сообщим о новых совпадениях.", rmHowT: "Как это работает", rmHow1T: "Расскажите", rmHow1S: "Бюджет, район, образ жизни — 30 секунд.", rmHow2T: "Ваша колода", rmHow2S: "Листайте настоящие анкеты.", rmHow3T: "Скажите «привет»", rmHow3S: "Отклик, связь, переезд.", rmTuneT: "Точная настройка", rmTuneS: "Настройте ниже — совпадения обновятся сразу.",
    pfTitle: "Ваш профиль", pfSub: "Эту карточку видят арендодатели и соседи.", pfPhoto: "Добавить фото", pfChange: "Сменить фото", pfNamePh: "Ваше имя", pfAgePh: "Возраст", pfIAm: "Я", pfContactPh: "Телефон или @username", pfBudget: "Мой бюджет / мес", pfLife: "Обо мне", pfSave: "Сохранить профиль", pfSaved: "Профиль сохранён — удачи!", pfNeed: "Сначала расскажите, кто вы.", pfCreate: "Создайте профиль", pfComp: "Заполнено на {n}%", dmSwipe: "Свайп", dmScroll: "Лента", pfLike: "Нравится", pfPass: "Дальше",
    prKicker: "Три шага до своих людей", prWhoQ: "С кем вы хотите жить?", prWhoS: "Нажмите на один вариант — его можно изменить.", prWhoF: "Спокойные вечера, общие дела", prWhoM: "Лёгкий характер и порядок", prWhoA: "Открыт для любых подходящих", prAnyone: "Любой", prWhereQ: "Какой район вам близок?", prWhereS: "Мы работаем в Москве — выберите район или оставьте всё открытым.", prAnyArea: "Любой район", prAnyAreaS: "Показать всех", prNext: "Далее", prReadyK: "Ваш список", prReadyQ: "Вот кто вас ждёт", prReadyS: "человек подходят под ваши запросы.", prReadyS1: "человек подходит под ваши запросы.", prShow: "Показать мои совпадения",
    aQ1: "Как поступить на медицинский в России?", aQ2: "Какие документы мне понадобятся?",
    aQ3: "Какой вуз подойдёт по бюджету?", aQ4: "Когда заканчивается приём документов?", aQ5: "Нужно ли переводить диплом?",
  rgTitle: "Кто ищет соседа?", rgSub: "Ваша карточка за 20 секунд — фото, имя, возраст.", rgSave: "Создать карточку", rgModeT: "Как быстро?", rgFastT: "Супербыстро", rgFastS: "3 нажатия · сразу анкеты", rgExpertT: "Точные фильтры", rgExpertS: "Бюджет · предпочтения · образ жизни", rgFastB: "Ваш бюджет", rgSee: "Смотреть совпадения", rgNeed: "Сначала заполните карточку",
    rwHero: "Найдите соседа по душе.", rwSub: "Хорошая жизнь начинается с правильного человека. Давайте сделаем это легко.", rwB1t: "Лучше совпадения", rwB1s: "Подбор по образу жизни", rwB2t: "Общий бюджет", rwB2s: "Делите аренду честно", rwB3t: "Уютный дом", rwB3s: "Живите легко вместе", rwGo: "Найти соседа", rwHave: "У меня уже есть аккаунт", rwNote: "Ваш профиль. Ваши предпочтения. Ваш выбор.",
    rwAsk: "Ищете соседа по душе?", rwYesT: "Да, найти соседа", rwYesS: "Узнайте, кто подходит — минута дела", rwNoT: "Не сейчас — показать жильё", rwNoS: "Вместо этого смотреть квартиры и комнаты",
    wzBudgetQ: "Какой у вас бюджет?", wzBudgetS: "В месяц, в рублях. «Любой» — тоже ответ.", wzLifeQ: "Что делает дом — домом?", wzLifeS: "Выберите своё — остальное пропустите.",
    wzNameQ: "Как к вам обращаться?", wzAgeQ: "Сколько вам лет?", wzPhotoQ: "Добавьте фото", wzPhotoS: "Лица запоминаются быстрее.", wzPrevQ: "Это вы", wzPrevS: "Так вас видят другие.", wzGo: "Дальше", wzBack: "Назад", wzSkip: "Пропустить", wzLook: "Отлично", wzEdit: "Изменить",
    rpReport: "Пожаловаться", rpBlock: "Заблокировать", rpThanks: "Спасибо — проверим эту анкету.", rpHidden: "Скрыто — вы их больше не увидите.",
    whyBudgetOk: "Бюджет подходит", whyBudgetNo: "Выше вашего бюджета", whyShare: "{n} общие привычки", whyDiff: "Разный распорядок", whyPref: "Подходит под запрос", whyPrefAny: "Открыты для всех", whyPrefNo: "Другой запрос",
    udUndo: "Отменить", udDone: "Возвращено.", dSuper: "Суперлайк {n} — вас заметят.", dSuperB: "Супер",
    pmPrev: "Предпросмотр · оплата не подключена", pmTitle: "Найдите совпадение лучше.", pmSub: "Поиск точнее, гибче и личнее.", pmB1t: "Отмена пропуска", pmB1s: "Верните последнюю пропущенную анкету.", pmB2t: "30 лайков в день", pmB2s: "Бесплатно — 10 в день.", pmB3t: "Выделенная карточка", pmB3s: "Заметность в колоде.", pmMName: "Месяц", pmMPer: "в месяц", pmYName: "Год", pmYPer: "в год", pmPH: "Пример цены", pmTerms: "Продлевается до отмены · отмена в любой момент · предпросмотр, оплата не списывается.", pmGo: "Продолжить с Premium", pmTry: "Попробовать функции", pmLater: "Позже", pmNoBill: "Только предпросмотр — оплата не списана.", pmTryOn: "Предпросмотр включён.", pmCap: "Лайки на сегодня кончились — новые завтра.", pmFeat: "Выделить карточку", pmFeatOn: "Выделено ✓", pmFrom: "От",
    hGender: "С кем хотите жить?", hMale: "Мужчина", hFemale: "Женщина", hNoPref: "Не важно",
    hCountL: "Сколько соседей?",
    hLife: "Что для вас важно?",
    hBack: "Все варианты", hdBudgetL: "Общий бюджет / мес.", hdUp10: "До 10k", hdUp15: "До 15k", hdUp20: "До 20k",
    hdLike: "НРАВИТСЯ", hdPass: "ДАЛЬШЕ", hdLeft: "Осталось {n}", hdEmpty: "Ваш следующий сосед — в одном фильтре от вас.", hdWiden: "Попробуйте расширить бюджет или образ жизни.",
    hdSeenT: "Вы всех просмотрели", hdReqN: "Откликов отправлено: {n}", hdReplay: "Смотреть заново", hdRibbon: "Запрошен",
    hdReset: "Изменить фильтры", hdHint: "Свайп — выбор · нажмите для деталей", hdView: "Смотреть анкету →",
    hdBudget: "Общий бюджет", hdC: "{n} вариантов для вас", rmqN: "{n} соседей", rmq1: "1 сосед",
    hFilterS: "Настройте фильтры — увидите подходящее жильё.", hFilters: "Фильтры", hStep: "Шаг {a} из {b}",
    mTitle: "Отклик отправлен!", mSub: "Подходящее жильё для вас обоих: {n}", mYes: "Смотреть подходящее жильё", mNo: "Не сейчас",
    lifeQuiet: "Тихо", lifeNearUni: "Рядом с вузом", lifeNearMetro: "Рядом с метро", lifeFurnished: "Меблировано",
    lifePrivate: "Отдельная комната", lifeInternet: "Интернет", lifeStudent: "Для студентов", lifePet: "Можно с питомцем",
    hxTitle: "Найдите своё жильё", hxSub: "Живые варианты — нажмите фильтр, список обновится сразу.",
    hmHelloSub: "Чем Helpfy поможет сегодня?", hxFaceSub: "Выберите цвет и форму — или просто начните вводить имя.",
    hxColor: "Цвет", hxShape: "Форма",
    hxSearchPh: "Район, метро или атмосфера…",
    hxMore: "Ещё", hxVibe: "Ваш вайб", hxVibeNone: "Выберите важное", hxVibeN: "выбрано: {n}",
    hxSortMatch: "Лучшие", hxSortPrice: "Цена", hxSortNew: "Новые",
    hxHomes: "{n} вариантов", hxHome1: "1 вариант",
    hxProfile: "Ваш профиль", hxProfileS: "Настройте под себя", hxProfileTitle: "Профиль поиска",
    hxProfileSub: "По нему мы сортируем жильё — данные остаются на устройстве.",
    hxName: "Как вас зовут?", hxNamePh: "Ваше имя",
    hxInterests: "Что важно в доме?", hxInterestsS: "Выберите несколько — лучшее будет выше.",
    hxSave: "Сохранить профиль", hxSurprise: "Удиви меня", hxSaved: "Сохранено — подбор настроен.",
    hxReset: "Сбросить фильтры", hxSheetNote: "Список обновляется сразу.",
    hxBudgetTitle: "Бюджет в месяц", hxAreaTitle: "Район", hxWhenTitle: "Заезд", hxMoreTitle: "Ещё фильтры",
    hxMetro: "Станция метро", hxDate: "Точная дата", hxApply: "Показать жильё",
    hxNoMatch: "Пока ничего не подошло.", hxNoMatchS: "Расширьте бюджет или сбросьте фильтр. Новые варианты появляются каждый день.",
    hxMatch: "совпадение", hxView: "Смотреть", hxNow: "Доступно сейчас", hxNext: "В следующем месяце", hxAll: "Все",
    hxWider: "Ещё {n} вариантов вне ваших фильтров",
    hMatches: "Ваши совпадения", hMatchW: "Совпадение", hViewProfile: "Смотреть анкету →",
    hWhyT: "Почему совпало?", hWhyS: "Helpfy сравнивает:",
    hF1: "Бюджет", hF2: "Район", hF3: "Дату заезда", hF4: "Тип комнаты", hF5: "Образ жизни", hF6: "Предпочтения",
    hWhyFit: "Отличное совпадение.", hViewRoommate: "Смотреть соседа →",
    hContact: "Связаться", hSave: "Сохранить", hChatT: "Скоро соединим вас с {n}",
    tomanShort: "Томан",
    vChoose: "Выберите направление", vWizard: "Процесс подачи", vMark: "Шаг завершён",
    visApply: "Отправить заявку", visApplied: "Отправлено · на рассмотрении", visReset: "Начать заново",
    docsDone: "Готово {a}/{b}", vStep: "Шаг {i} из {s}",
    eEnr: "Записано курсов: {n}", enroll: "Записаться", enrolled: "Записан", cWeeks: "{n} нед.",
    eCoursesT: "Курсы", famAll: "Все", famPro: "ИИ и профессии", famLang: "Языки", pathT: "Путь обучения", lsnN: "Урок {n}", startL: "Начать урок", correctT: "Верно!", wrongT: "Почти — попробуйте ещё", lockedT: "Сначала завершите прошлый урок", certT: "Сертификат", certBtn: "Смотреть сертификат", certLine: "Сертификат о прохождении · Helpfy Education · Не является официальным документом", certPrint: "Печать", certAnon: "Ученик Helpfy", cDate: "Дата",
    rdT: "Что почитать", rdMin: "мин", rdOpen: "Открыть", rdRead: "Отметить прочитанным", studyT: "Около {n} мин + проект", dgGo: "Проверить уровень", dgT: "Проверка уровня", dgR0: "Начните с урока 1 \u2014 сначала прочный фундамент.", dgR1: "Хорошая база \u2014 быстро пройдите первые уроки.", dgR2: "Продвинутый уровень \u2014 режим повторения и проект.", capT: "Финальный проект", capGo: "Финальный проект", capRubric: "Критерии \u2014 отметьте все три", capWrite: "Опишите свою работу\u2026", capSub: "Отправить проект", capDone: "Отправлено", capNeed: "Отметьте все три пункта и опишите работу.", capDist: "с финальным проектом",
    onbT: "Что привело вас сюда?", onbS: "\u0412\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u0446\u0435\u043b\u044c \u2014 \u043f\u043e\u0434\u0431\u0435\u0440\u0451\u043c \u043a\u0443\u0440\u0441\u044b \u043f\u043e\u0434 \u043d\u0435\u0451.", onbSkip: "Пропустить", onbStart: "Начать учиться", onbDaily: "Дневная цель", gExam: "Экзамены", gCareer: "Карьера", gLang: "Язык", gTrip: "Поездки", revBtn: "Повторить: {n}", revT: "Повторение", revDone: "Повторение готово!", revGain: "+{n} XP заработано", masAcc: "Точность {n}%", tutWhyLead: "Вот в чём дело:", tutWhyIs: "Правильный ответ", tutWhyNone: "Сначала ответьте на вопрос урока \u2014 потом спросите почему.",
    svHo: "\u0421\u043e\u0441\u0435\u0434\u0438: {n} \u00b7 \u0416\u0438\u043b\u044c\u0451: {m}", svVi: "3 \u0442\u0438\u043f\u0430 \u0432\u0438\u0437\u044b", svViL: "\u0432\u0438\u0437\u043e\u0432\u044b\u0445 \u043c\u0430\u0440\u0448\u0440\u0443\u0442\u0430", svEd: "{n} \u0443\u0440\u043e\u043a\u043e\u0432 \u00b7 \u043a\u0443\u0440\u0441\u043e\u0432: {m}",
    anWeek: "Эта неделя \u00b7 это устройство", anViews: "Просмотры экранов", anConv: "Ключевые действия", anRef: "Топ-источник", anNoData: "Пока пусто",
    ofTag: "Первые 100", ofTitle: "Пожизненный доступ к Академии", ofSub: "Один платёж ₽990. Всего 100 мест. Возврат до запуска.", ofJoin: "Занять место", ofContactPh: "Email или Telegram @ для приглашения", ofSave: "Сохранить", ofDone: "Вы в списке", ofSavedNote: "Сохранено на этом устройстве. Напишем перед запуском.", ofMsg: "Написать нам", anExport: "Выгрузить мои данные", anJoined: "Место в «Первой сотне»", anCopied: "Скопировано",
    etLearn: "Учиться", tutSub: "Твой помощник — отвечает по нашим курсам", tutPh: "Спроси про любой урок…", gStreak: "стрик", gXp: "XP", gHearts: "сердца", gGoal: "Цель дня: {n} XP", streakT: "День {n} подряд — так держать!", prBadge: "Практика · +1 сердце, без XP", prHeart: "+1 сердце", eqCheck: "Проверить", eqPh: "Введи ответ", eqRev: "Правильный ответ:", syT: "Программа", syHours: "Всего {h} часов", syOutcomes: "Результаты", syStages: "Этапы", syLive: "доступен", syPlanned: "план", syGrad: "Выпуск", syVal: "Проверка", pjT: "Проекты", pjMS: "Шаги", pjEvidence: "Доказательства", pjPh: "Результаты, числа, ссылки (20+ символов)", pjRubric: "Рубрика - отметьте выполненное", pjScore: "Баллы {s} / проходной {p}", pjSubmit: "Отправить проект", pjResubmit: "Отправить снова", pjSubmitted: "Отправлено (самооценка)", pjNeed: "Отметьте все шаги, добавьте доказательства (20+ символов), наберите проходной балл", pjDefense: "Защита (письменно)", pjD0: "В1: какое решение было главным и почему?", pjD1: "В2: где ваше решение скорее всего сломается?", pjD2: "В3: на какой компромисс вы пошли?", pjDefSave: "Сохранить защиту", pjSelf: "Самооценка на устройстве - без проверки человеком.", objT: "Цели", sumT: "Конспект", sumStart: "Начать учиться", sumRef: "Библиотека", reqT: "Обязательно", recT: "Рекомендуется", advT: "Продвинутый", hintT: "Взять подсказку", hintMore: "Ещё помощь", lockedPrev: "Сначала сдайте проекты прошлого этапа", whyT: "Почему", masT: "Освоение", nmPh: "Введите число", st1: "01 | Читай", st2: "02 | Тест", st3: "03 | Вспомни", st4: "04 | Считай", st5: "05 | Собери", miniT: "Мини-сборка", miniPh: "Введи ответ", miniDone: "Готово", discT: "Обсуждение", discPh: "Спроси про этот урок", discAsk: "Спросить", discAI: "Ответ ИИ по тексту урока - проверь", discRes: "Решено", discOpen: "Открыть", discEmpty: "Вопросов пока нет", rflT: "Подумай", msNot: "Не начат", msPrac: "Практика", msDem: "Показано", msMas: "Освоено", upNext: "Дальше", upDone: "Всё готово", abtT: "О курсе", rtyU: "попытки безлимитны", rvT: "Проверки", rvEmpty: "Пока нет отправок", trkT: "Треки", trkAll: "Все курсы", srcT: "Источники", failT: "Сердца закончились!", failS: "Ошибки стоят сердец. Передохни — новое сердце уже летит.", failNext: "Следующее сердце через ≈{n} мин", failPrac: "Потренируйся ради сердца", tutHi: "Привет! Я me&ai.", tutCap: "Я знаю все {n} курсов наизусть. Попроси объяснить урок, проверить тебя или дать подсказку.", tutCh1: "Объясни урок", tutCh2: "Проверь меня", tutCh3: "Дай подсказку", tutCh4: "Выжимка курса", tutWhich: "Какая тема? Выбери:", tutNoCtx: "Сначала открой любой урок — потом проси подсказку.", tutHintLead: "Небольшой толчок:", tutHintNot: "это не", tutHintRe: "Перечитай текст урока — ответ прячется там.", tutRight: "Точно!", tutWrong: "Почти — попробуй ещё.", tutLost: "Я знаю только наши {n} курсов. Попробуй вот это:", tutOpen: "Открыть урок", tutOpenPath: "Открыть курс",
    eduHeroT: "Учитесь в России.", eduHeroS: "Курсы, помощник и сертификаты — всё в одном месте.",
    eduFind: "Найти университет", eduHaveAdm: "У меня уже есть поступление",
    eduContinue: "Продолжить поступление", eduBrowse: "Смотреть университеты",
    wSubT: "Что вы хотите изучать?", wSubS: "Расскажите, что вы ищете.",
    wCityT: "Где вы хотите учиться?", wProgT: "Выберите программу", wBack: "Назад",
    cityAny: "Любой город",
    subMed: "Медицина", subBio: "Биология", subEng: "Инженерия", subIt: "Computer Science", subEcon: "Бизнес", subOther: "Другое",
    cityMoscow: "Москва", citySpb: "Санкт-Петербург", cityKazan: "Казань", cityNovosibirsk: "Новосибирск",
    pgGenMed: "Лечебное дело", pgDent: "Стоматология", pgPharm: "Фармация",
    pgBio: "Биология", pgGen: "Генетика", pgMicro: "Микробиология",
    pgMech: "Машиностроение", pgCivil: "Строительство", pgElec: "Электротехника",
    pgCS: "Информатика", pgSE: "Программная инженерия", pgDS: "Наука о данных",
    pgBA: "Бизнес-администрирование", pgEco: "Экономика", pgFin: "Финансы",
    pgPrep: "Подготовительный курс", pgRus: "Русский язык", pgFound: "Подготовительный год",
    aYrs: "{n} г.",
    wResT: "Ваши университеты", wResS: "{n} программ по вашим критериям", aFrom: "От",
    aOpen: "Приём открыт", aClosed: "Приём закрыт", aMatchW: "Совпадение",
    aViewUni: "Смотреть", aTuition: "Стоимость", aPerYear: "/ год",
    aDeadline: "Срок подачи", aReqs: "Требования", aStartAdm: "Начать поступление",
    aPickFirst: "Сначала выберите университет", aIntake: "Набор", aInvSaved: "Приглашение сохранено",
    upLang: "Английский / Русский",
    adoc1: "Паспорт", adocD1: "Действует 6+ месяцев. Скан разворота, JPG или PDF.",
    adoc2: "Диплом", adocD2: "Аттестат или диплом об окончании.",
    adoc3: "Перевод", adocD3: "Нотариальный перевод диплома на русский.",
    adoc4: "Фото", adocD4: "Цветные фото 3×4 на белом фоне.",
    adoc5: "Медицина", adocD5: "Медсправка и тест на ВИЧ для приглашения.",
    adoc6: "Другое", adocD6: "Документы программы — уточните в университете.",
    appT: "Поступление", appProg: "В процессе", appOf: "из", appDocs: "Документы",
    appSubmit: "Отправить заявку",
    appSubT: "Заявка отправлена", appSubS: "Ждём решения университета.",
    appTl1: "Отправлено", appTl2: "На рассмотрении", appTl3: "Решение", appTl4: "Приглашение",
    invT: "Вы приняты.", invS: "Приглашение университета готово к следующему шагу.", invGo: "Перейти к визе",
    vReady: "Готово к подаче", vProc: "Обработка",
    vNotify: "Сообщим, когда что-то изменится.", vViewDocs: "Смотреть документы",
    fabT: "Спросить Helpfy", fabS: "Спросите о вашем поступлении", fabPh: "Спросите что-нибудь…",
    uniSaved: "Сохранено", uniLink: "Ссылка скопирована",
    upPhoto: "Загрузить фото", noDoc: "Нет документа", badPhoto: "Выберите фото",
    vGateT: "Помощь с визой или туризм?", vGateS: "Выберите путь — можно сменить в любой момент.", vAssistT: "Помощь с визой", vAssistS: "Приглашения, чек-листы и сроки.", vTourT: "Туризм", vTourS: "Сначала посмотрите Россию — виза, когда будете готовы.", vSwitch: "Сменить", vTourTitle: "Куда поедете?", vTourSub: "Туристическая виза — до 30 дней пребывания.", vTourCta: "Начать туристическую визу",
    vqStartT: "Едете в Россию?", vqStartS: "Подберём подходящую визу.", vqStart: "Начать",
    vqWhy: "Зачем вы едете в Россию?",
    vqStudy: "Учёба", vqStudyS: "Хочу учиться",
    vqTravel: "Поездка", vqTravelS: "Хочу в гости",
    vqWork: "Работа", vqWorkS: "Хочу работать",
    vqUni: "Университет уже есть?",
    vqYes: "ДА", vqNo: "НЕТ",
    vqYesHave: "Поступление уже есть", vqNoHelp: "Помогите найти",
    vqPickUni: "Выберите университет",
    vqInv: "Приглашение уже есть?",
    vqYesHaveIt: "Есть", vqNoNeed: "Нужно",
    vqPass: "Паспорт уже есть?",
    vqYesPass: "Паспорт действителен", vqNoPass: "Пока нет",
    vqApplied: "На визу уже подали?",
    vqYesApp: "Уже подал(а)", vqNoApp: "Пока нет",
    vqNext: "Ваш следующий шаг", vqGoNext: "Далее",
    vqAlmost: "Почти готово.", vqStart2: "Давайте разберёмся.", vqDone: "Всё готово.",
    vqGuide: "Helpfy поможет с этим.", vqContinue: "Продолжить", vqRetake: "Пройти заново",
    vqNextUni: "Найти университет", vqNextInv: "Получить приглашение", vqNextPass: "Оформить паспорт",
    vqNextApply: "Подать на визу", vqNextDone: "Готовиться к России",
    cFee: "от {p}/мес", accReq: "Отклики на жильё", accCourses: "Запись на курсы", accVisa: "Заявки на визы",
    market: "Рынок", limit: "Лимит", sell: "Продать", buy: "Купить", limitPh: "Ваша цена · томан", youSend: "Вы даёте", youGet: "Вы получаете", youPay: "Вы платите",
    iWant: "Хочу купить", iSell: "Хочу продать", buyNow: "Купить", sellNow: "Продать", continue: "Продолжить", toman: "Томан",
    didYouMean: "Возможно, вы имели в виду?",
    fEx: ["100 евро в томанах", "500 долларов в томанах", "курс доллара"],
    fHo: ["сосед в москве", "дешевая квартира", "квартиры до 30000"],
    fVi: ["студенческая виза", "туристическая виза документы", "нужно ли приглашение"],
    fEd: ["программы сеченова", "стипендия есть", "дедлайн"],
    fGe: ["курс доллара", "сосед в москве", "студенческая виза"],
    hmGm: "Доброе утро", hmGa: "Добрый день", hmGe: "Добрый вечер", hmNeed: "Чем помочь сегодня?",
    hmExT: "Обмен", hmExS: "Валюты и деньги",
    hmHmT: "Жильё и соседи", hmHmS: "Найдите жильё в России", hmHomesN: "квартир",
    hmVsT: "Визовое дело", hmVsS: "Ваша виза в Россию", hmVStart: "Не начато", hmVStep: "Шаг {a} из {b}", hmVReady: "Готово",
    hmEdT: "Учёба", hmEdS: "Учитесь умнее с ИИ", hmTools: "ИИ-инструменты",
    hmOpenEx: "Открыть обмен", hmFindHome: "Найти жильё", hmOpenVisa: "Открыть визу", hmStart: "Начать учиться",
    hmQuick: "Быстрые действия", hmGoEx: "Обменять деньги", hmGoRoom: "Найти соседа", hmGoVisa: "Проверить визу", hmGoAI: "Учиться с ИИ",
    today: "Сегодня", trendDay: "Сегодня", srcLive: "биржа · open.er-api / ECB · CoinGecko", off: "офлайн · последние курсы",
    pTmn: "Томан", pRub: "Рубль", pUsd: "Доллар", pUsdt: "Tether", tmnName: "Томан = 10 IRR"
  },
  fa: {
    qty: "مبالغ سریع", trend: "روند ۲۴ ساعته", trendNote: "روند نمونه",
    hSearch: "جستجوی خانه، مترو، منطقه…", fAny: "همه", noFlat: "مسکنی با فیلتر شما پیدا نشد",
    hResult: "{n} مورد", hFound: "{n} خانه پیدا شد", reqBtn: "درخواست", reqed: "درخواست داده شد", reqSent: "درخواست ارسال شد: {n}",
    housingTitle2: "خانه یا هم‌خانه‌تان را پیدا کنید",
    housingSub2: "دنبال اجاره خانه، اتاق مشترک یا هم‌خانه مناسب هستید؟ هلپفای خانه‌ای متناسب با بودجه، محله، سبک زندگی و تاریخ اسباب‌کشی شما پیدا می‌کند.",
    hFeat1T: "خانه‌ها و هم‌خانه‌های تأییدشده", hFeat1S: "آگهی‌ها و پروفایل‌ها قبل از انتشار بررسی می‌شوند.",
    hFeat2T: "هماهنگی هوشمند", hFeat2S: "بگویید چه می‌خواهید تا هلپفای خانه و هم‌خانه مناسب شما را پیدا کند.",
    hFeat3T: "ساخته‌شده برای دانشجویان", hFeat3S: "خانه‌ها، اتاق‌ها و هم‌خانه‌های دانشجویی در سراسر روسیه.",
    hLook: "دنبال چه هستید؟",
    hModeHome: "اجاره خانه", hModeHomeS: "آپارتمان یا اتاق برای خودتان پیدا کنید.",
    hModeRoom: "پیدا کردن هم‌خانه", hModeRoomS: "هم‌خانه سازگار با خودتان پیدا کنید.",
    hModeBoth: "خانه + هم‌خانه", hModeBothS: "خانه و هم‌خانه‌های سازگار را با هم پیدا کنید.",
    hFind: "محل خود را پیدا کنید", hBudget: "بودجه", hUpTo20: "تا 20k", hUpTo35: "تا 35k", hUpTo50: "تا 50k", hMin50: "+50k",
    hArea: "منطقه", hMetro: "مترو", hMetroPh: "ایستگاه مترو را انتخاب کنید…",
    hMove: "تاریخ اسباب‌کشی", hAnyDate: "هر تاریخی", hThisMonth: "این ماه", hNextMonth: "ماه بعد", hPickDate: "انتخاب تاریخ",
    hAvailNow: "الان موجود است", hAvailNext: "از ماه بعد", hViewHome: "مشاهده خانه ←",
    hRoom1: "۱ اتاق", hRoomN: "{n} اتاق", hPerMonth: "/ ماه",
    hRoomTitle: "دنبال هم‌خانه هستید؟", hRoomSub: "کمی درباره خودتان بگویید تا افرادی متناسب با سبک زندگی‌تان پیدا کنیم.",
    rmKicker: "هم‌خانه · مسکو", rmHero: "با آدم درست زندگی کنید.", rmSub: "هم‌خانه‌های تأییدشده در سراسر مسکو — متناسب با بودجه، محله و سبک زندگی شما.", rmLive: "{n} تأییدشده در مسکو", rmTeaseT: "بهترین هماهنگی‌های شما", rmLocked: "برای دیدن مشترک شوید", rmSubK: "هشدار هماهنگی", rmSubT: "هم‌خانه‌تان را از دست ندهید.", rmSubS: "هر هفته هم‌خانه‌های سازگار جدید می‌آیند. مشترک‌ها اول باخبر می‌شوند — رایگان.", rmSubBtn: "خبرم کن", rmSubOn: "در لیست هستید ✓", rmSubDone: "انجام شد — از هماهنگی‌های جدید خبرتان می‌کنیم.", rmHowT: "چطور کار می‌کند", rmHow1T: "بگویید", rmHow1S: "بودجه، محله، سبک زندگی — ۳۰ ثانیه.", rmHow2T: "دسته شما", rmHow2S: "پروفایل‌های واقعی و تأییدشده را ببینید.", rmHow3T: "سلام کنید", rmHow3S: "درخواست، ارتباط، اسباب‌کشی.", rmTuneT: "تنظیم دقیق", rmTuneS: "پایین را تنظیم کنید — هماهنگی‌ها زنده به‌روز می‌شوند.",
    pfTitle: "پروفایل شما", pfSub: "خانه‌ها و هم‌خانه‌ها این کارت را می‌بینند.", pfPhoto: "افزودن عکس", pfChange: "تغییر عکس", pfNamePh: "نام شما", pfAgePh: "سن", pfIAm: "من", pfContactPh: "تلفن یا @username", pfBudget: "بودجه من / ماه", pfLife: "درباره من", pfSave: "ذخیره پروفایل", pfSaved: "پروفایل ذخیره شد — موفق باشید!", pfNeed: "اول بگویید کی هستید.", pfCreate: "پروفایل بسازید", pfComp: "{n}٪ کامل", dmSwipe: "ورق‌زدن", dmScroll: "فهرست", pfLike: "می‌پسندم", pfPass: "رد",
    prKicker: "سه قدم تا آدم‌های خودتان", prWhoQ: "با چه کسی می‌خواهید زندگی کنید؟", prWhoS: "یکی را بزنید — بعداً می‌توانید عوض کنید.", prWhoF: "عصرهای آرام، کارهای مشترک", prWhoM: "راحت‌خو و مرتب", prWhoA: "باز برای هر کسی که بخواند", prAnyone: "هر کسی", prWhereQ: "کدام محله به شما نزدیک است؟", prWhereS: "فقط در مسکو فعالیم — محله‌ای بگزینید یا همه را باز بگذارید.", prAnyArea: "هر محله", prAnyAreaS: "همه را نشان بده", prNext: "بعدی", prReadyK: "فهرست شما", prReadyQ: "این‌ها منتظر شما هستند", prReadyS: "نفر با خواسته‌های شما می‌خوانند.", prReadyS1: "نفر با خواسته‌های شما می‌خواند.", prShow: "مچ‌هایم را نشان بده",
    aQ1: "برای پزشکی در روسیه چطور اقدام کنم؟", aQ2: "چه مدارکی لازم دارم؟",
    aQ3: "کدام دانشگاه با بودجه‌ام جور است؟", aQ4: "پذیرش کی بسته می‌شود؟", aQ5: "آیا باید دیپلمم را ترجمه کنم؟",
  rgTitle: "چه کسی هم‌خانه می‌خواهد؟", rgSub: "کارت شما در ۲۰ ثانیه — عکس، نام، سن.", rgSave: "ساخت کارت من", rgModeT: "چقدر سریع؟", rgFastT: "فوق‌سریع", rgFastS: "۳ لمس · فوری", rgExpertT: "فیلتر تخصصی", rgExpertS: "بودجه · سلیقه · سبک زندگی", rgFastB: "بودجه شما", rgSee: "دیدن هماهنگی‌ها", rgNeed: "اول کارتتان را کامل کنید",
    rwHero: "هم‌خانه‌ای از جنس خودتان پیدا کنید.", rwSub: "زندگی خوب با آدم درست شروع می‌شود. بگذارید آسانش کنیم.", rwB1t: "هماهنگی بهتر", rwB1s: "تطبیق بر اساس سبک زندگی", rwB2t: "بودجه مشترک", rwB2s: "اجاره را منصفانه تقسیم کنید", rwB3t: "خانه راحت", rwB3s: "با آرامش کنار هم زندگی کنید", rwGo: "هم‌خانه‌ام را پیدا کن", rwHave: "قبلاً حساب دارم", rwNote: "پروفایل شما. سلیقه شما. انتخاب شما.",
    rwAsk: "هم‌خانه پیدا می‌کنید؟", rwYesT: "بله، هم‌خانه پیدا کن", rwYesS: "ببینید چه کسی جور است — یک دقیقه", rwNoT: "الان نه — خانه‌ها را نشانم بده", rwNoS: "به‌جایش آپارتمان و اتاق ببینید",
    wzBudgetQ: "بودجه‌تان چقدر است؟", wzBudgetS: "ماهانه، به روبل. «هر کدام» هم جواب خوبی است.", wzLifeQ: "چه چیزی خانه را درست می‌کند؟", wzLifeS: "هرچه حس خانه می‌دهد بزنید — بقیه را رد کنید.",
    wzNameQ: "چه صدایتان کنیم؟", wzAgeQ: "چند سالتان است؟", wzPhotoQ: "عکس اضافه کنید", wzPhotoS: "چهره‌ها سریع‌تر به خاطر می‌مانند.", wzPrevQ: "این شمایید", wzPrevS: "دیگران شما را این‌طور می‌بینند.", wzGo: "ادامه", wzBack: "برگرد", wzSkip: "رد شدن", wzLook: "عالی است", wzEdit: "ویرایش",
    rpReport: "گزارش", rpBlock: "مسدود", rpThanks: "ممنون — این پروفایل را بررسی می‌کنیم.", rpHidden: "پنهان شد — دیگر نمی‌بینیدشان.",
    whyBudgetOk: "بودجه می‌خواند", whyBudgetNo: "بالاتر از بودجه شما", whyShare: "{n} عادت مشترک", whyDiff: "روتین متفاوت", whyPref: "مطابق سلیقه شما", whyPrefAny: "باز برای همه", whyPrefNo: "سلیقه متفاوت",
    udUndo: "برگرداندن", udDone: "برگردانده شد.", dSuper: "سوپرلایک {n} — دیده می‌شوید.", dSuperB: "سوپر",
    pmPrev: "پیش‌نمایش · پرداخت وصل نیست", pmTitle: "هماهنگی بهتری پیدا کنید.", pmSub: "جستجویی دقیق‌تر، منعطف‌تر و شخصی‌تر.", pmB1t: "برگرداندن رد", pmB1s: "آخرین پروفایل ردشده را برگردانید.", pmB2t: "۳۰ لایک روزانه", pmB2s: "رایگان — ۱۰ عدد در روز.", pmB3t: "کارت ویژه", pmB3s: "در دسته بدرخشید.", pmMName: "ماهانه", pmMPer: "در ماه", pmYName: "سالانه", pmYPer: "در سال", pmPH: "قیمت نمونه", pmTerms: "تا لغو تمدید می‌شود · هر وقت خواستید لغو کنید · فقط پیش‌نمایش، پرداختی انجام نمی‌شود.", pmGo: "ادامه با پریمیوم", pmTry: "امتحان قابلیت‌ها", pmLater: "بعداً", pmNoBill: "فقط پیش‌نمایش — هزینه‌ای کم نشد.", pmTryOn: "پیش‌نمایش روشن شد.", pmCap: "لایک‌های امروز تمام شد — فردا تازه می‌آید.", pmFeat: "ویژه کردن کارت", pmFeatOn: "ویژه شد ✓", pmFrom: "از",
    hGender: "دوست دارید با چه کسی زندگی کنید؟", hMale: "مرد", hFemale: "زن", hNoPref: "فرقی ندارد",
    hCountL: "چند هم‌خانه؟",
    hLife: "چه چیزی برایتان مهم است؟",
    hBack: "همه گزینه‌ها", hdBudgetL: "بودجه مشترک / ماه", hdUp10: "تا 10k", hdUp15: "تا 15k", hdUp20: "تا 20k",
    hdLike: "پسندیدم", hdPass: "رد", hdLeft: "{n} مانده", hdEmpty: "هم‌خانه بعدی‌تان شاید یک فیلتر آن‌طرف‌تر باشد.", hdWiden: "بودجه یا سبک زندگی را بازتر کنید.",
    hdSeenT: "همه را دیده‌اید", hdReqN: "{n} درخواست ارسال شده", hdReplay: "مشاهده دوباره", hdRibbon: "درخواست شد",
    hdReset: "تنظیم فیلترها", hdHint: "بکشید برای انتخاب · برای جزئیات بزنید", hdView: "مشاهده پروفایل ←",
    hdBudget: "بودجه مشترک", hdC: "{n} گزینه برای شما", rmqN: "{n} هم‌خانه", rmq1: "1 هم‌خانه",
    hFilterS: "فیلترها را تنظیم کنید — فقط خانه‌های مناسب را ببینید.", hFilters: "فیلترها", hStep: "مرحله {a} از {b}",
    mTitle: "درخواست ارسال شد!", mSub: "خانه‌های مناسب برای هر دوی شما: {n}", mYes: "مشاهده خانه‌های مناسب", mNo: "فعلاً نه",
    lifeQuiet: "ساکت", lifeNearUni: "نزدیک دانشگاه", lifeNearMetro: "نزدیک مترو", lifeFurnished: "مبله",
    lifePrivate: "اتاق خصوصی", lifeInternet: "اینترنت", lifeStudent: "دانشجویی", lifePet: "حیوان خانگی",
    hxTitle: "خانه‌ات را پیدا کن", hxSub: "نتایج زنده — یک فیلتر را بزن، فهرست همان لحظه عوض می‌شود.",
    hmHelloSub: "امروز چه کاری برایت انجام دهم؟", hxFaceSub: "رنگ و شکلش را انتخاب کن — یا فقط نامت را بنویس.",
    hxColor: "رنگ", hxShape: "شکل",
    hxSearchPh: "محله، مترو یا حال‌وهوا…",
    hxMore: "بیشتر", hxVibe: "سلیقهٔ تو", hxVibeNone: "آنچه مهم است را انتخاب کن", hxVibeN: "{n} انتخاب",
    hxSortMatch: "بهترین تطابق", hxSortPrice: "قیمت", hxSortNew: "جدیدترین",
    hxHomes: "{n} خانه", hxHome1: "۱ خانه",
    hxProfile: "پروفایل تو", hxProfileS: "مخصوص خودت کن", hxProfileTitle: "پروفایل جست‌وجو",
    hxProfileSub: "با آن خانه‌ها را رتبه می‌دهیم — روی دستگاه خودت می‌ماند.",
    hxName: "چه صدایت کنیم؟", hxNamePh: "نام تو",
    hxInterests: "چه چیزی در خانه مهم است؟", hxInterestsS: "چند مورد را بزن — بهترین‌ها بالا می‌آیند.",
    hxSave: "ذخیرهٔ پروفایل", hxSurprise: "غافلگیرم کن", hxSaved: "ذخیره شد — تطابق‌ها تنظیم شد.",
    hxReset: "پاک کردن فیلترها", hxSheetNote: "فهرست همان لحظه به‌روز می‌شود.",
    hxBudgetTitle: "بودجهٔ ماهانه", hxAreaTitle: "محله", hxWhenTitle: "زمان اسباب‌کشی", hxMoreTitle: "فیلترهای بیشتر",
    hxMetro: "ایستگاه مترو", hxDate: "تاریخ دقیق", hxApply: "نمایش خانه‌ها",
    hxNoMatch: "فعلاً چیزی پیدا نشد.", hxNoMatchS: "بودجه را بازتر کن یا فیلترها را پاک کن. هر روز خانهٔ تازه اضافه می‌شود.",
    hxMatch: "تطابق", hxView: "مشاهدهٔ خانه", hxNow: "همین حالا", hxNext: "ماه بعد", hxAll: "همه",
    hxWider: "{n} خانهٔ دیگر بیرون از فیلترهای تو",
    hMatches: "هم‌خانه‌های پیشنهادی شما", hMatchW: "هماهنگی", hViewProfile: "مشاهده پروفایل ←",
    hWhyT: "چرا این هماهنگی؟", hWhyS: "هلپفای این موارد را مقایسه می‌کند:",
    hF1: "بودجه", hF2: "محله", hF3: "تاریخ اسباب‌کشی", hF4: "نوع اتاق", hF5: "سبک زندگی", hF6: "ترجیحات",
    hWhyFit: "به نظر عالی می‌رسد.", hViewRoommate: "مشاهده هم‌خانه ←",
    hContact: "ارتباط", hSave: "ذخیره", hChatT: "به‌زودی شما را به {n} وصل می‌کنیم",
    tomanShort: "تومان",
    vChoose: "مسیر ویزای خود را انتخاب کنید", vWizard: "فرآیند درخواست", vMark: "تکمیل گام",
    visApply: "ارسال درخواست", visApplied: "ارسال شد · در انتظار بررسی", visReset: "شروع مجدد",
    docsDone: "{a}/{b} مدرک", vStep: "گام {i} از {s}",
    eEnr: "در {n} دوره ثبت‌نام کردید", enroll: "ثبت‌نام", enrolled: "ثبت‌نام شد", cWeeks: "{n} هفته",
    eCoursesT: "دوره‌ها", famAll: "همه", famPro: "هوش مصنوعی و تخصصی", famLang: "زبان‌ها", pathT: "مسیر یادگیری", lsnN: "درس {n}", startL: "شروع درس", correctT: "درست است!", wrongT: "نزدیک بود — دوباره تلاش کنید", lockedT: "اول درس قبلی را تمام کنید", certT: "گواهی", certBtn: "مشاهده گواهی", certLine: "گواهی پایان دوره · Helpfy Education · مدرک رسمی نیست", certPrint: "چاپ", certAnon: "زبان‌آموز هلپی", cDate: "تاریخ",
    rdT: "مطالعه بیشتر", rdMin: "دقیقه", rdOpen: "باز کردن", rdRead: "خوانده شد", studyT: "حدود {n} دقیقه + پروژه", dgGo: "سطحم را بسنج", dgT: "سنجش سطح", dgR0: "از درس ۱ شروع کن \u2014 اول پایه قوی.", dgR1: "پایه خوبی داری \u2014 درس‌های اول را سریع بگذر.", dgR2: "پیشرفته \u2014 حالت مرور و پروژه.", capT: "پروژه پایانی", capGo: "پروژه پایانی", capRubric: "معیارها \u2014 هر سه را بزن", capWrite: "کارت را شرح بده\u2026", capSub: "ارسال پروژه", capDone: "ارسال شد", capNeed: "هر سه را بزن و کارت را بنویس.", capDist: "با پروژه پایانی",
    onbT: "چه چیزی شما را اینجا آورد؟", onbS: "\u06cc\u06a9 \u0647\u062f\u0641 \u0628\u0632\u0646\u06cc\u062f \u2014 \u062f\u0648\u0631\u0647\u200c\u0647\u0627 \u0631\u0627 \u0647\u0645\u0627\u0646\u200c\u0637\u0648\u0631 \u0645\u06cc\u200c\u0686\u06cc\u0646\u06cc\u0645.", onbSkip: "رد شدن", onbStart: "شروع یادگیری", onbDaily: "هدف روزانه", gExam: "امتحان", gCareer: "شغل", gLang: "زبان", gTrip: "سفر", revBtn: "مرور {n}", revT: "مرور", revDone: "مرور تمام شد!", revGain: "+{n} XP دریافت شد", masAcc: "دقت {n}٪", tutWhyLead: "نکته اینجاست:", tutWhyIs: "جواب درست", tutWhyNone: "اول به یک سؤال درس جواب بده \u2014 بعد بپرس چرا.",
    svHo: "{n} \u0647\u0645\u200c\u062e\u0627\u0646\u0647 \u00b7 {m} \u062e\u0627\u0646\u0647", svVi: "3 \u0645\u0633\u06cc\u0631 \u0648\u06cc\u0632\u0627", svViL: "\u0645\u0633\u06cc\u0631 \u0648\u06cc\u0632\u0627", svEd: "{n} \u062f\u0631\u0633 \u00b7 {m} \u062f\u0648\u0631\u0647",
    anWeek: "این هفته \u00b7 همین دستگاه", anViews: "بازدید صفحه", anConv: "کنش‌های مهم", anRef: "بهترین منبع", anNoData: "هنوز فعالیتی نیست",
    ofTag: "صد نفر اول", ofTitle: "دسترسی مادام‌العمر به آکادمی", ofSub: "یک پرداخت ₽990. فقط ۱۰۰ جا. بازگشت وجه تا قبل از شروع.", ofJoin: "جای من را نگه دار", ofContactPh: "ایمیل یا @ تلگرام برای دعوت", ofSave: "ذخیره", ofDone: "در لیست هستید", ofSavedNote: "روی همین دستگاه ذخیره شد. قبل از شروع پیام می‌دهیم.", ofMsg: "پیام بدهید", anExport: "خروجی داده‌های من", anJoined: "جای صد نفر اول", anCopied: "کپی شد",
    etLearn: "یادگیری", tutSub: "همراه درسی تو — جواب از دل دوره‌های ما", tutPh: "درباره هر درسی بپرس…", gStreak: "روز پیاپی", gXp: "XP", gHearts: "قلب", gGoal: "هدف روزانه: {n} XP", streakT: "روز {n} پیاپی — همین‌طور ادامه بده!", prBadge: "تمرین · ‎+1 قلب، بدون XP", prHeart: "+1 قلب", eqCheck: "بررسی", eqPh: "پاسخ را بنویس", eqRev: "پاسخ درست:", syT: "برنامه", syHours: "مجموعا {h} ساعت", syOutcomes: "نتایج", syStages: "مراحل", syLive: "فعال", syPlanned: "در طرح", syGrad: "پایان", syVal: "اعتبارسنجی", pjT: "پروژه‌ها", pjMS: "گام‌ها", pjEvidence: "شواهد", pjPh: "نتایج، اعداد، پیوندها (20+ نویسه)", pjRubric: "معیار - موارد انجام‌شده را بزنید", pjScore: "امتیاز {s} / حد {p}", pjSubmit: "ارسال پروژه", pjResubmit: "ارسال دوباره", pjSubmitted: "ارسال شد (خودارزیابی)", pjNeed: "همه گام‌ها، شواهد (20+ نویسه) و حد نصاب لازم است", pjDefense: "دفاع (کتبی)", pjD0: "س۱: مهم‌ترین تصمیم فنی چه بود و چرا؟", pjD1: "س۲: راه‌حل شما کجا احتمالا می‌شکند؟", pjD2: "س۳: چه بده‌بستانی کردید؟", pjDefSave: "ذخیره دفاع", pjSelf: "خودارزیابی روی دستگاه - بدون داوری انسانی.", objT: "اهداف", sumT: "خلاصه", sumStart: "شروع یادگیری", sumRef: "کتابخانه", reqT: "لازم", recT: "پیشنهادی", advT: "پیشرفته", hintT: "راهنمایی بگیر", hintMore: "کمک بیشتر", lockedPrev: "اول پروژه‌های مرحله قبل را تمام کنید", whyT: "چرا", masT: "تسلط", nmPh: "عدد را بنویسید", st1: "01 | بخوان", st2: "02 | آزمون", st3: "03 | یادآوری", st4: "04 | محاسبه", st5: "05 | بساز", miniT: "مینی‌ساخت", miniPh: "جوابت را بنویس", miniDone: "ساخته شد", discT: "گفتگو", discPh: "درباره این درس بپرس", discAsk: "بپرس", discAI: "پاسخ هوش مصنوعی از متن درس - بررسی کن", discRes: "حل شد", discOpen: "باز کن", discEmpty: "هنوز سوالی نیست", rflT: "تأمل", msNot: "شروع نشده", msPrac: "تمرین", msDem: "نشان داده شد", msMas: "تسلط یافت", upNext: "بعدی", upDone: "تمام شد", abtT: "درباره", rtyU: "تلاش نامحدود", rvT: "بازبینی‌ها", rvEmpty: "هنوز ارسالی نیست", trkT: "مسیرها", trkAll: "همه دوره‌ها", srcT: "منابع", failT: "قلب‌ها تمام شد!", failS: "اشتباه‌ها قلب می‌برند. نفس بکش — قلب تازه دارد می‌رسد.", failNext: "قلب بعدی حدود {n} دقیقه دیگر", failPrac: "برای قلب تمرین کن", tutHi: "سلام! من me&ai هستم.", tutCap: "هر {n} دوره را از برم. بخواه درسی را توضیح دهم، از تو آزمون بگیرم یا سرنخ بدهم.", tutCh1: "یک درس را توضیح بده", tutCh2: "از من آزمون بگیر", tutCh3: "سرنخ بده", tutCh4: "خلاصه دوره", tutWhich: "کدام موضوع؟ یکی را انتخاب کن:", tutNoCtx: "اول یک درس را باز کن — بعد سرنخ بخواه.", tutHintLead: "یک هل کوچک:", tutHintNot: "این نیست", tutHintRe: "متن درس را دوباره بخوان — جواب همان‌جاست.", tutRight: "دقیقاۍ!", tutWrong: "نزدیک بود — دوباره تلاش کن.", tutLost: "من فقط {n} دوره خودمان را می‌شناسم. این‌ها را امتحان کن:", tutOpen: "باز کردن درس", tutOpenPath: "باز کردن دوره",
    eduHeroT: "در روسیه تحصیل کنید.", eduHeroS: "دوره‌ها، همراه درسی و گواهی‌ها — همه در یک‌جا.",
    eduFind: "پیدا کردن دانشگاه", eduHaveAdm: "قبلاً پذیرش دارم",
    eduContinue: "ادامه اقدام", eduBrowse: "مشاهده دانشگاه‌ها",
    wSubT: "چه می‌خواهید بخوانید؟", wSubS: "بگویید دنبال چه هستید.",
    wCityT: "کجا می‌خواهید درس بخوانید؟", wProgT: "برنامه را انتخاب کنید", wBack: "بازگشت",
    cityAny: "هر شهری",
    subMed: "پزشکی", subBio: "زیست‌شناسی", subEng: "مهندسی", subIt: "علوم کامپیوتر", subEcon: "کسب‌وکار", subOther: "دیگر",
    cityMoscow: "مسکو", citySpb: "سن‌پترزبورگ", cityKazan: "کازان", cityNovosibirsk: "نووسیبیرسک",
    pgGenMed: "پزشکی عمومی", pgDent: "دندانپزشکی", pgPharm: "داروسازی",
    pgBio: "زیست‌شناسی", pgGen: "ژنتیک", pgMicro: "میکروبیولوژی",
    pgMech: "مهندسی مکانیک", pgCivil: "مهندسی عمران", pgElec: "مهندسی برق",
    pgCS: "علوم کامپیوتر", pgSE: "مهندسی نرم‌افزار", pgDS: "علم داده",
    pgBA: "مدیریت کسب‌وکار", pgEco: "اقتصاد", pgFin: "مالی",
    pgPrep: "دوره آمادگی", pgRus: "زبان روسی", pgFound: "سال پایه",
    aYrs: "{n} سال",
    wResT: "دانشگاه‌های شما", wResS: "{n} برنامه متناسب با شماست", aFrom: "از",
    aOpen: "پذیرش باز است", aClosed: "پذیرش بسته است", aMatchW: "هماهنگی",
    aViewUni: "مشاهده", aTuition: "شهریه", aPerYear: "/ سال",
    aDeadline: "مهلت", aReqs: "مدارک لازم", aStartAdm: "شروع اقدام",
    aPickFirst: "اول دانشگاه را انتخاب کنید", aIntake: "ورودی", aInvSaved: "دعوت‌نامه ذخیره شد",
    upLang: "انگلیسی / روسی",
    adoc1: "گذرنامه", adocD1: "۶+ ماه اعتبار. اسکن صفحه مشخصات، JPG یا PDF.",
    adoc2: "مدرک تحصیلی", adocD2: "دیپلم یا مدرک فارغ‌التحصیلی.",
    adoc3: "ترجمه", adocD3: "ترجمه رسمی روسی مدرک.",
    adoc4: "عکس", adocD4: "عکس رنگی ۳×۴ با پس‌زمینه سفید.",
    adoc5: "پزشکی", adocD5: "گواهی سلامت و آزمایش HIV برای دعوت‌نامه.",
    adoc6: "دیگر", adocD6: "مدارک خاص برنامه — از دانشگاه بپرسید.",
    appT: "اقدام", appProg: "در حال انجام", appOf: "از", appDocs: "مدارک",
    appSubmit: "ارسال درخواست",
    appSubT: "درخواست ارسال شد", appSubS: "منتظر تصمیم دانشگاه هستیم.",
    appTl1: "ارسال شد", appTl2: "در حال بررسی", appTl3: "تصمیم", appTl4: "دعوت‌نامه",
    invT: "پذیرفته شدید.", invS: "دعوت‌نامه دانشگاه برای مرحله بعد آماده است.", invGo: "ادامه به ویزا",
    vReady: "آماده ارسال", vProc: "در حال پردازش",
    vNotify: "وقتی چیزی تغییر کند خبرتان می‌کنیم.", vViewDocs: "مشاهده مدارک",
    fabT: "از هلپفای بپرس", fabS: "درباره اقدامتان بپرسید", fabPh: "چیزی بپرسید…",
    uniSaved: "ذخیره شد", uniLink: "پیوند کپی شد",
    upPhoto: "آپلود عکس", noDoc: "ندارم", badPhoto: "لطفاً عکس انتخاب کنید",
    vGateT: "کمک ویزا یا گردشگری؟", vGateS: "مسیر خود را انتخاب کنید — هر وقت خواستید عوض کنید.", vAssistT: "کمک ویزا", vAssistS: "دعوت‌نامه، چک‌لیست و زمان‌بندی.", vTourT: "گردشگری", vTourS: "اول روسیه را ببینید — ویزا وقتی آماده شدید.", vSwitch: "تغییر", vTourTitle: "کجا می‌روید؟", vTourSub: "ویزای توریستی — اقامت تا ۳۰ روز.", vTourCta: "شروع ویزای توریستی",
    vqStartT: "به روسیه می‌روید؟", vqStartS: "ویزای مناسب شما را پیدا می‌کنیم.", vqStart: "شروع",
    vqWhy: "چرا به روسیه می‌روید؟",
    vqStudy: "تحصیل", vqStudyS: "می‌خواهم درس بخوانم",
    vqTravel: "سفر", vqTravelS: "می‌خواهم سفر کنم",
    vqWork: "کار", vqWorkS: "می‌خواهم کار کنم",
    vqUni: "دانشگاه دارید؟",
    vqYes: "بله", vqNo: "نه",
    vqYesHave: "پذیرش دارم", vqNoHelp: "کمکم کنید پیدا کنم",
    vqPickUni: "دانشگاه را انتخاب کنید",
    vqInv: "دعوت‌نامه دارید؟",
    vqYesHaveIt: "دارم", vqNoNeed: "لازم دارم",
    vqPass: "گذرنامه دارید؟",
    vqYesPass: "گذرنامه معتبر دارم", vqNoPass: "هنوز نه",
    vqApplied: "برای ویزا اقدام کرده‌اید؟",
    vqYesApp: "قبلاً اقدام کردم", vqNoApp: "هنوز نه",
    vqNext: "قدم بعدی شما", vqGoNext: "بعدی",
    vqAlmost: "تقریباً آماده‌اید.", vqStart2: "بگذارید بررسی کنیم.", vqDone: "همه‌چیز آماده است.",
    vqGuide: "هلپفای در این مسیر کمکتان می‌کند.", vqContinue: "ادامه", vqRetake: "شروع دوباره",
    vqNextUni: "پیدا کردن دانشگاه", vqNextInv: "گرفتن دعوت‌نامه", vqNextPass: "گرفتن گذرنامه",
    vqNextApply: "اقدام برای ویزا", vqNextDone: "آماده شدن برای روسیه",
    cFee: "از {p}/ماه", accReq: "درخواست‌های مسکن", accCourses: "دوره‌ها", accVisa: "ویزا",
    market: "بازار", limit: "حدود", sell: "فروش", buy: "خرید", limitPh: "قیمت شما · تومان", youSend: "شما میدهید", youGet: "شما میگیرید", youPay: "شما پرداخت می‌کنید",
    iWant: "می‌خواهم بخرم", iSell: "می‌خواهم بفروشم", buyNow: "خرید", sellNow: "فروش", continue: "ادامه", toman: "تومان",
    didYouMean: "منظورتان این بود؟",
    fEx: ["۱۰۰ یورو چند تومان؟", "۵۰۰ دلار چند تومان؟", "قیمت دلار"],
    fHo: ["هم‌خانه در مسکو", "خونه ارزون نزدیک مترو", "آپارتمان تا ۳۰۰۰۰"],
    fVi: ["ویزای دانشجویی", "مدارک ویزای توریستی", "دعوت‌نامه لازم دارم"],
    fEd: ["برنامه‌های سچنوف", "بورسیه داره؟", "مهلت"],
    fGe: ["قیمت دلار", "هم‌خانه در مسکو", "ویزای دانشجویی"],
    hmGm: "صبح بخیر", hmGa: "ظهر بخیر", hmGe: "عصر بخیر", hmNeed: "امروز چه کمکی می‌خواهید؟",
    hmExT: "صرافی", hmExS: "ارزها و پول",
    hmHmT: "خونه و هم‌خونه", hmHmS: "خانه‌تان را در روسیه پیدا کنید", hmHomesN: "خانه",
    hmVsT: "پرونده ویزا", hmVsS: "سفر ویزای روسیه شما", hmVStart: "شروع نشده", hmVStep: "مرحله {a} از {b}", hmVReady: "آماده",
    hmEdT: "پرونده تحصیل", hmEdS: "با هوش مصنوعی بهتر یاد بگیرید", hmTools: "ابزارهای هوش مصنوعی",
    hmOpenEx: "باز کردن صرافی", hmFindHome: "پیدا کردن خانه", hmOpenVisa: "باز کردن ویزا", hmStart: "شروع یادگیری",
    hmQuick: "اقدامات سریع", hmGoEx: "تبدیل پول", hmGoRoom: "پیدا کردن هم‌خانه", hmGoVisa: "بررسی ویزا", hmGoAI: "یادگیری با هوش مصنوعی",
    today: "امروز", trendDay: "امروز", srcLive: "زنده · open.er-api / ECB · کوین‌گکو", off: "آفلاین · آخرین نرخ‌ها",
    pTmn: "تومان", pRub: "روبل", pUsd: "دلار", pUsdt: "تتر", tmnName: "تومان = ۱۰ IRR"
  }
};

/* ---- Housing ---- */
const LISTINGS = [
  { id: "h1", title: "Bright studio", district: "kitaygorod", metro: "Kitay-Gorod", rooms: 1, price: 25000, avail: "now", tags: ["Wi-Fi", "Near metro", "Furnished"], c1: "#c04a7d", c2: "#e8759d", mate: { n: "Sara", role: "Designer · 27", g: "f", traits: ["quiet", "furnished", "internet"] } },
  { id: "h2", title: "Room for rent", district: "tverskoy", metro: "Pushkinskaya", rooms: 2, price: 18000, avail: "now", tags: ["Quiet", "Work desk", "Furnished"], c1: "#1428a0", c2: "#5f8ef7", mate: { n: "Dmitri", role: "Developer · 31", g: "m", traits: ["quiet", "internet", "private"] } },
  { id: "h3", title: "Cozy studio", district: "khamovniki", metro: "Park Kultury", rooms: 1, price: 32000, avail: "next", tags: ["Renovated", "Balcony", "Near metro"], c1: "#1fb35c", c2: "#63d490", mate: { n: "Leila", role: "Student · 24", g: "f", traits: ["student", "nearUni", "nearMetro"] } },
  { id: "h4", title: "Two-room apartment", district: "basmanny", metro: "Baumanskaya", rooms: 2, price: 28000, avail: "now", tags: ["Pet friendly", "Elevator", "Furnished"], c1: "#d16f08", c2: "#ffb94d", mate: { n: "Omid", role: "Engineer · 29", g: "m", traits: ["pet", "furnished", "internet"] } },
  { id: "h5", title: "Large apartment", district: "khamovniki", metro: "Sportivnaya", rooms: 3, price: 44000, avail: "next", tags: ["Family", "Park nearby", "Furnished"], c1: "#6f5af0", c2: "#a891ff", mate: { n: "Maria", role: "Doctor · 35", g: "f", traits: ["quiet", "furnished", "nearMetro"] } },
  { id: "h6", title: "Rooftop studio", district: "tverskoy", metro: "Mayakovskaya", rooms: 1, price: 52000, avail: "now", tags: ["Panoramic view", "Loft", "Furnished"], c1: "#1976d2", c2: "#5fa8f7", mate: { n: "Alex", role: "Analyst · 33", g: "m", traits: ["private", "internet", "nearMetro"] } },
  { id: "h7", title: "Sunlit loft", district: "presnensky", metro: "Barrikadnaya", rooms: 1, price: 36000, avail: "now", tags: ["Loft", "High ceilings", "Near metro"], c1: "#b4562f", c2: "#ee9b63", mate: { n: "Eva", role: "Illustrator · 26", g: "f", traits: ["quiet", "internet", "nearMetro"] } },
  { id: "h8", title: "Student room", district: "khamovniki", metro: "Frunzenskaya", rooms: 1, price: 15000, avail: "now", tags: ["Student", "Furnished", "Metro 4 min"], c1: "#2b7a78", c2: "#63c2b8", mate: { n: "Nika", role: "Student · 21", g: "f", traits: ["student", "nearUni", "nearMetro"] } },
  { id: "h9", title: "Family flat", district: "zamoskvorechye", metro: "Dobryninskaya", rooms: 2, price: 38000, avail: "next", tags: ["Family", "Park nearby", "Furnished"], c1: "#4458b8", c2: "#8fa2ee", mate: { n: "Pavel", role: "Engineer · 34", g: "m", traits: ["quiet", "furnished", "nearMetro"] } },
  { id: "h10", title: "Minimal studio", district: "arbat", metro: "Smolenskaya", rooms: 1, price: 30000, avail: "now", tags: ["Renovated", "Quiet", "Wi-Fi"], c1: "#8a6134", c2: "#d2a46e", mate: { n: "Lena", role: "Architect · 28", g: "f", traits: ["quiet", "internet", "private"] } },
  { id: "h11", title: "Garden flat", district: "sokolniki", metro: "Sokolniki", rooms: 2, price: 26000, avail: "next", tags: ["Balcony", "Pet friendly", "Near metro"], c1: "#3f7d4a", c2: "#86c98f", mate: { n: "Timur", role: "Vet · 30", g: "m", traits: ["pet", "furnished", "nearMetro"] } },
  { id: "h12", title: "Designer one-bed", district: "presnensky", metro: "Ulitsa 1905 Goda", rooms: 1, price: 42000, avail: "now", tags: ["Designer", "Furnished", "City view"], c1: "#7a2e6a", c2: "#c46bb0", mate: { n: "Sofia", role: "Producer · 29", g: "f", traits: ["private", "internet", "nearMetro"] } }
];
const DSSN = {
  khamovniki: "Khamovniki", kitaygorod: "Kitay-Gorod", tverskoy: "Tverskoy", basmanny: "Basmanny",
  presnensky: "Presnensky", zamoskvorechye: "Zamoskvorechye", arbat: "Arbat", sokolniki: "Sokolniki"
};
const HX_DISTRICTS = ["khamovniki", "kitaygorod", "tverskoy", "basmanny", "presnensky", "zamoskvorechye", "arbat", "sokolniki"];

/* roommate swipe-deck profiles (broader pool, each with its own attributes) */
const ROOMMATES = [
  { id: "r1", n: "Sara", age: 27, g: "f", area: "kitaygorod", metro: "Kitay-Gorod", price: 12000, traits: ["quiet", "furnished", "internet"], lng: ["en", "ru"], c1: "#c04a7d", c2: "#e8759d",
    role: { en: "Designer", ru: "Дизайнер", fa: "طراح" },
    bio: { en: "Digital designer, mostly at the studio. I keep the flat cosy and quiet.", ru: "Цифровой дизайнер, в основном на студии. Дома тихо и уютно.", fa: "طراح دیجیتال، بیشتر در استودیو هستم. خانه را دنج و آرام نگه می‌دارم." } },
  { id: "r2", n: "Dmitri", age: 31, g: "m", area: "tverskoy", metro: "Pushkinskaya", price: 9000, traits: ["quiet", "internet", "private"], lng: ["ru", "en"], c1: "#1428a0", c2: "#5f8ef7",
    role: { en: "Developer", ru: "Разработчик", fa: "برنامه‌نویس" },
    bio: { en: "Night-owl coder, need a calm workspace. Clean, rarely cook.", ru: "Сова-разработчик, нужно тихое рабочее место. Чистый, готовлю редко.", fa: "برنامه‌نویس شب‌بیدار؛ به فضای کاری آرام نیاز دارم. مرتب و کم‌سروصدا." } },
  { id: "r3", n: "Leila", age: 24, g: "f", area: "khamovniki", metro: "Park Kultury", price: 8000, traits: ["student", "nearUni", "nearMetro"], lng: ["fa", "en", "ru"], c1: "#1fb35c", c2: "#63d490",
    role: { en: "Medical student", ru: "Студентка-медик", fa: "دانشجوی پزشکی" },
    bio: { en: "Medical student near Sechenov. Friendly, tidy, early riser.", ru: "Медик возле Сеченова. Дружелюбная, аккуратная, ранняя пташка.", fa: "دانشجوی پزشکی نزدیک سچنوف. خوش‌برخورد، مرتب و سحرخیز." } },
  { id: "r4", n: "Omid", age: 29, g: "m", area: "basmanny", metro: "Baumanskaya", price: 10000, traits: ["pet", "furnished", "internet"], lng: ["fa", "ar"], c1: "#d16f08", c2: "#ffb94d",
    role: { en: "Engineer", ru: "Инженер", fa: "مهندس" },
    bio: { en: "Graduate engineer. Love cooking for two, have one very polite cat.", ru: "Инженер. Люблю готовить на двоих, есть один очень вежливый кот.", fa: "مهندس. عاشق آشپزی، یک گربهٔ بسیار مؤدب دارم." } },
  { id: "r5", n: "Maria", age: 35, g: "f", area: "khamovniki", metro: "Sportivnaya", price: 14000, traits: ["quiet", "furnished", "nearMetro"], lng: ["ru", "en"], c1: "#6f5af0", c2: "#a891ff",
    role: { en: "Doctor", ru: "Врач", fa: "پزشک" },
    bio: { en: "Doctor with busy shifts. I appreciate calm evenings and quiet mornings.", ru: "Врач, смены заняты. Ценю спокойные вечера и тихие утра.", fa: "پزشک با شیفت‌های پرکار. به عصرهای آرام اهمیت می‌دهم." } },
  { id: "r6", n: "Alex", age: 33, g: "m", area: "tverskoy", metro: "Mayakovskaya", price: 16000, traits: ["private", "internet", "nearMetro"], lng: ["en"], c1: "#1976d2", c2: "#5fa8f7",
    role: { en: "Analyst", ru: "Аналитик", fa: "تحلیلگر" },
    bio: { en: "Outdoorsy, gym every morning. Would love a private room.", ru: "Любитель спорта, зал каждое утро. Хотелось бы отдельную комнату.", fa: "اهل بیرون‌روی و باشگاه هر صبح. اتاق خصوصی ترجیح می‌دهم." } },
  { id: "r7", n: "Narges", age: 22, g: "f", area: "kitaygorod", metro: "Kitay-Gorod", price: 7000, traits: ["student", "nearUni", "internet"], lng: ["fa"], c1: "#0f9d8f", c2: "#4fd0c4",
    role: { en: "Architecture student", ru: "Студентка-архитектор", fa: "دانشجوی معماری" },
    bio: { en: "Architecture student, mostly sketching at cafés. Quiet by nature.", ru: "Архитектор-студентка, в основном рисую в кафе. Тихая по натуре.", fa: "دانشجوی معماری، بیشتر در کافه‌ها طراحی می‌کنم. ذاتاً آرام." } },
  { id: "r8", n: "Igor", age: 26, g: "m", area: "basmanny", metro: "Baumanskaya", price: 7500, traits: ["student", "private", "nearMetro"], lng: ["ru"], c1: "#2f6d3a", c2: "#7fc98c",
    role: { en: "Physics student", ru: "Студент-физик", fa: "دانشجوی فیزیک" },
    bio: { en: "Quiet physics student. Asleep by midnight, always.", ru: "Тихий студент-физик. Сплю до полуночи.", fa: "دانشجوی فیزیک و آرام. سر ساعت می‌خوابم." } },
  { id: "r9", n: "Yoko", age: 28, g: "f", area: "tverskoy", metro: "Tverskaya", price: 11000, traits: ["quiet", "internet", "pet"], lng: ["zh", "en"], c1: "#b03a6b", c2: "#f07aa8",
    role: { en: "Language teacher", ru: "Преподавательница языков", fa: "مدرس زبان" },
    bio: { en: "I teach languages online. My parrot is small but chatty.", ru: "Преподаю языки онлайн. У меня маленький, но болтливый попугай.", fa: "زبان تدریس می‌کنم. طوطی کوچک ولی پرحرفی دارم." } },
  { id: "r10", n: "Karim", age: 30, g: "m", area: "basmanny", metro: "Kurskaya", price: 9000, traits: ["furnished", "nearMetro", "private"], lng: ["ar", "fa"], c1: "#7a3ea6", c2: "#b06ee0",
    role: { en: "Translator", ru: "Переводчик", fa: "مترجم" },
    bio: { en: "Translator, works from home most days — needs silence in the mornings.", ru: "Переводчик, работаю из дома — важна тишина по утрам.", fa: "مترجم، بیشتر روزها از خانه کار می‌کنم؛ سکوت صبح برایم مهم است." } },
  { id: "r11", n: "Anna", age: 23, g: "f", area: "khamovniki", metro: "Park Kultury", price: 8000, traits: ["student", "nearUni", "furnished"], lng: ["ru", "en"], c1: "#d95a7b", c2: "#f7a3ba",
    role: { en: "Vet student", ru: "Студентка-ветеринар", fa: "دانشجوی دامپزشکی" },
    bio: { en: "Veterinary student, always baking on weekends.", ru: "Ветеринар, по выходным всегда пеку.", fa: "دانشجوی دامپزشکی، آخر هفته‌ها شیرینی می‌پزم." } },
  { id: "r12", n: "Maxim", age: 32, g: "m", area: "tverskoy", metro: "Mayakovskaya", price: 15000, traits: ["private", "quiet", "pet"], lng: ["ru", "fa"], c1: "#31508a", c2: "#7797d4",
    role: { en: "Screenwriter", ru: "Сценарист", fa: "فیلم‌نامه‌نویس" },
    bio: { en: "Screenwriter. One calm flatmate is all I ask for.", ru: "Сценарист. Нужен один спокойный сосед.", fa: "فیلم‌نامه‌نویس. فقط یک هم‌خانه آرام می‌خواهم." } }
];
/* illustrative portraits for the demo dataset (matched by gender/age band).
   If a photo fails to load the gradient-initial composition shows instead. */
const RIMG = {
  r1: "https://randomuser.me/api/portraits/women/44.jpg",
  r2: "https://randomuser.me/api/portraits/men/32.jpg",
  r3: "https://randomuser.me/api/portraits/women/68.jpg",
  r4: "https://randomuser.me/api/portraits/men/75.jpg",
  r5: "https://randomuser.me/api/portraits/women/50.jpg",
  r6: "https://randomuser.me/api/portraits/men/41.jpg",
  r7: "https://randomuser.me/api/portraits/women/21.jpg",
  r8: "https://randomuser.me/api/portraits/men/22.jpg",
  r9: "https://randomuser.me/api/portraits/women/79.jpg",
  r10: "https://randomuser.me/api/portraits/men/61.jpg",
  r11: "https://randomuser.me/api/portraits/women/26.jpg",
  r12: "https://randomuser.me/api/portraits/men/52.jpg"
};
try { ROOMMATES.forEach((P) => { P.img = RIMG[P.id] || ""; }); } catch (_) {}
const LNM = {
  en: { en: "English", ru: "Russian", fa: "Persian", ar: "Arabic", zh: "Chinese" },
  ru: { en: "English", ru: "Русский", fa: "Персидский", ar: "Арабский", zh: "Китайский" },
  fa: { en: "انگلیسی", ru: "روسی", fa: "فارسی", ar: "عربی", zh: "چینی" }
};
const LIFE = ["quiet", "nearUni", "nearMetro", "furnished", "private", "internet", "student", "pet"];
const lifeKey = (k) => "life" + k.charAt(0).toUpperCase() + k.slice(1);
const hState = { q: "", b: 0, d: "all", metro: "", move: "any", date: "", mode: "choose", stage: "filter", gender: "any", count: 0, life: [], rmode: "fast", sort: "match" };
/* persist housing filters (product-ready: survives reload) */
function saveHF() {
  try {
    localStorage.setItem("helpfy_housing_f", JSON.stringify({
      q: hState.q, b: hState.b, d: hState.d, metro: hState.metro,
      move: hState.move, date: hState.date, gender: hState.gender, life: hState.life, rmode: hState.rmode, sort: hState.sort
    }));
  } catch (_) {}
}
function loadHF() {
  let f = null;
  try { f = JSON.parse(localStorage.getItem("helpfy_housing_f") || "null"); } catch (_) {}
  if (!f || typeof f !== "object") return;
  for (const k of ["q", "b", "d", "metro", "move", "date", "gender", "rmode", "sort"]) {
    if (f[k] !== undefined) hState[k] = f[k];
  }
  if (hState.rmode !== "fast" && hState.rmode !== "expert") hState.rmode = "fast";
  if (hState.sort !== "price" && hState.sort !== "new") hState.sort = "match";
  if (Array.isArray(f.life)) hState.life = f.life.filter((x) => LIFE.includes(x));
}
function syncHF() {
  const setChips = (sel, val) => document.querySelectorAll(sel).forEach((x) => x.classList.toggle("active", x.dataset.b === String(val) || x.dataset.d === String(val) || x.dataset.m === String(val) || x.dataset.g === String(val)));
  setChips("#h-budget .fchip", hState.b);
  setChips("#h-dstr .fchip", hState.d);
  setChips("#h-move .fchip", hState.move);
  setChips("#hd-gender .seg-btn", hState.gender);
  setChips("#hd-budget .fchip", hState.b);
  document.querySelectorAll("#h-life .fchip").forEach((x) => x.classList.toggle("active", hState.life.includes(x.dataset.life)));
  if (hSearchEl) hSearchEl.value = hState.q || "";
  if (hMetroEl) hMetroEl.value = hState.metro || "";
  if (hDateEl) { hDateEl.value = hState.date || ""; hDateEl.hidden = hState.move !== "date"; }
}
let hReqs = [];
let hFavs = [];
try { hReqs = JSON.parse(localStorage.getItem("helpfy_requests") || "[]"); } catch (_) {}
try { hFavs = JSON.parse(localStorage.getItem("helpfy_favs") || "[]"); } catch (_) {}
const hListEl = document.getElementById("h-list");
const hEmptyEl = document.getElementById("h-empty");
const hCountEl = document.getElementById("h-count");
const hSearchEl = document.getElementById("h-search");
const hMetroEl = document.getElementById("h-metro");
const hDateEl = document.getElementById("h-date");
const hMatchesEl = document.getElementById("h-matches");
const hFactorsEl = document.getElementById("h-factors");
const hFindEl = document.getElementById("h-find");
const hRoomEl = document.getElementById("h-room");
const hChoiceEl = document.getElementById("h-chooser");

function curRub() { return state.rub || liveRates.rub || 700; }
function langCode() { return document.documentElement.lang || "en"; }
function hMatch(id) { let s = 45; for (const c of id) s += c.charCodeAt(0) % 7; return Math.min(97, s); }

function budgetOk(price) {
  const b = hState.b;
  if (b === 0 || b === "0") return true;
  if (typeof b === "string" && b.startsWith("min")) return price >= Number(b.slice(3));
  return price <= Number(b);
}
function availFrom(L) {
  const now = new Date();
  return L.avail === "now"
    ? new Date(now.getFullYear(), now.getMonth(), 1)
    : new Date(now.getFullYear(), now.getMonth() + 1, 1);
}
function moveOk(L) {
  const m = hState.move;
  if (m === "any") return true;
  if (m === "this") return L.avail === "now";
  if (m === "next") return L.avail === "next";
  if (m === "date" && hState.date) return availFrom(L) <= new Date(hState.date + "T00:00:00");
  return true;
}

function semRankListings(list, q) {
  if (!window.Sem || !q) return list;
  const idx = window.Sem.createIndex(list, (L) =>
    [L.title, DSSN[L.district] || L.district, L.metro, L.tags.join(" "), L.mate.traits.join(" "), L.rooms + " rooms"].join(" "));
  return idx.search(q, { min: 0.14, rel: 0.45 }).map((h) => h.item);
}

function renderHousing() {
  const t = tNow();
  if (!hListEl) return;
  if (hSearchEl) hSearchEl.placeholder = t.hxSearchPh || t.hSearch || "";
  if (hMetroEl && t.hMetroPh) hMetroEl.placeholder = t.hMetroPh;
  const dl = document.getElementById("h-metro-list");
  if (dl && !dl.children.length) {
    dl.innerHTML = [...new Set(LISTINGS.map((L) => L.metro))].map((m) => `<option value="${m}">`).join("");
  }
  if (hChoiceEl) {
    const cHome = hChoiceEl.querySelector("[data-cnt='home']");
    if (cHome) cHome.textContent = t.hdC.replace("{n}", LISTINGS.length);
    const cRoom = hChoiceEl.querySelector("[data-cnt='room']");
    if (cRoom) cRoom.textContent = t.hdC.replace("{n}", ROOMMATES.length);
  }
  if (hChoiceEl) hChoiceEl.hidden = hState.mode !== "choose";
  if (hFindEl) hFindEl.hidden = hState.mode !== "home";
  if (hRoomEl) hRoomEl.hidden = hState.mode !== "roommate";
  const wEl = document.getElementById("h-room-welcome");
  if (wEl) {
    wEl.hidden = !(hState.mode === "roommate" && hState.stage === "welcome");
    if (!wEl.hidden) renderRwStack();
  }
  const hRoomFilter = document.getElementById("h-room-filter");
  const hDeckWrap = document.getElementById("h-deckwrap");
  if (hRoomFilter) hRoomFilter.hidden = hState.stage !== "filter" || hState.mode !== "roommate";
  if (hDeckWrap) hDeckWrap.hidden = hState.stage !== "results" || hState.mode !== "roommate";
  document.querySelectorAll("#screen-hamkhoonefy [data-step]").forEach((el) => {
    el.textContent = (t.hStep || "Step {a} of {b}").replace("{a}", el.dataset.step).replace("{b}", 3);
  });
  hxRenderHome();
  const roomGo = document.getElementById("h-room-go");
  if (roomGo) roomGo.textContent = (t.rmqN || "{n}").replace("{n}", deckPool().length);
  saveHF();
  renderLife();
  renderFactors();
  renderMatches();
  renderDeck();
  renderRoomPitch();
  renderProfileRows();
  renderRm();
  renderPrefs();
}

/* ---------- housing: fast live search surface ---------- */

const HX_TAGMAP = { nearMetro: "metro", furnished: "furnish", pet: "pet", student: "student", quiet: "quiet", private: "private", internet: "wi-fi", nearUni: "univers" };

function hxProfile() {
  try { return JSON.parse(localStorage.getItem("helpfy_home_profile_v1") || "null") || {}; } catch (_) { return {}; }
}
function hxSaveProfile(p) {
  try { localStorage.setItem("helpfy_home_profile_v1", JSON.stringify(p)); } catch (_) {}
}
function hxHit(L, k) {
  const hay = (L.tags.join(" ") + " " + L.mate.traits.join(" ")).toLowerCase();
  const needle = HX_TAGMAP[k] || k;
  return hay.indexOf(needle) >= 0 || L.mate.traits.indexOf(k) >= 0;
}
function hxScore(L) {
  let s = 60;
  const picked = hState.life;
  if (picked.length) {
    const hit = picked.filter((k) => hxHit(L, k)).length;
    s += Math.round((hit / picked.length) * 26);
  } else s += 8;
  if (budgetOk(L.price)) s += 5;
  if (hState.d !== "all" && L.district === hState.d) s += 3;
  if (hState.metro && L.metro.toLowerCase().includes(hState.metro.toLowerCase())) s += 3;
  s += L.id.charCodeAt(1) % 4;
  return Math.max(58, Math.min(98, s));
}
function hxBudgetLabel() {
  const t = tNow();
  if (hState.b === 0 || hState.b === "0") return t.fAny || "Any";
  if (String(hState.b).startsWith("min")) return t.hMin50 || "50k+";
  const n = Number(hState.b);
  if (n === 20000) return t.hUpTo20;
  if (n === 35000) return t.hUpTo35;
  if (n === 50000) return t.hUpTo50;
  return fmtNum(n) + " ₽";
}
function hxMoveLabel() {
  const t = tNow();
  if (hState.move === "this") return t.hThisMonth;
  if (hState.move === "next") return t.hNextMonth;
  if (hState.move === "date") return hState.date ? hState.date.slice(5) : t.hPickDate;
  return t.hAnyDate;
}
function hxRenderRail() {
  const t = tNow();
  const lb = document.getElementById("hx-lb");
  const la = document.getElementById("hx-la");
  const lw = document.getElementById("hx-lw");
  if (lb) lb.textContent = hxBudgetLabel();
  if (la) la.textContent = hState.d === "all" ? (t.hxAll || "All") : (DSSN[hState.d] || hState.d);
  if (lw) lw.textContent = hxMoveLabel();
  const rail = document.getElementById("hx-rail");
  if (rail) {
    const set = (k, on) => { const el = rail.querySelector('[data-hsheet="' + k + '"]'); if (el) el.classList.toggle("on", on); };
    set("budget", !(hState.b === 0 || hState.b === "0"));
    set("area", hState.d !== "all");
    set("when", hState.move !== "any");
    set("more", !!(hState.metro || hState.date));
  }
}
function hxRenderVibe() {
  const t = tNow();
  const wrap = document.getElementById("hx-vibe");
  if (!wrap) return;
  wrap.innerHTML = LIFE.map((k) =>
    `<button type="button" class="hx-vibe-chip${hState.life.includes(k) ? " on" : ""}" data-hxlife="${k}"><span class="hx-vibe-dot"></span>${lifeLab(k)}</button>`
  ).join("");
  const n = document.getElementById("hx-vibe-n");
  if (n) n.textContent = hState.life.length ? (t.hxVibeN || "{n}").replace("{n}", hState.life.length) : (t.hxVibeNone || "");
  const sort = document.getElementById("hx-sort");
  if (sort) sort.querySelectorAll("[data-hsort]").forEach((b) => b.classList.toggle("on", b.dataset.hsort === hState.sort));
}
/* ---------- sticker avatars: a soft blob with a face ---------- */
/* One muted tone per avatar, no props: a matte blob with big eyes and a
   small smile. People pick their own tone + shape in the profile sheet. */
const STK_TONES = [
  { k: "graphite", a: "#74797F", b: "#2B2E33" },
  { k: "sage",  a: "#6BC98B", b: "#2E8A56" },
  { k: "ocean", a: "#6AA8F2", b: "#2B64B8" },
  { k: "lilac", a: "#9C8DF2", b: "#5946BC" },
  { k: "rose",  a: "#F47A82", b: "#B23A46" },
  { k: "clay",  a: "#F2A263", b: "#B5652B" },
  { k: "sand",  a: "#EDC765", b: "#A8812A" },
  { k: "slate", a: "#55C8CD", b: "#1F7E85" },
  { k: "stone", a: "#9FA8B4", b: "#525B68" }
];
/* eight silhouettes: flame, circle, cloud, triangle, squircle, hexagon,
   diamond and dome — the profile sheet renders them all automatically */
const STK_SHAPES = [
  "M10 84C10 58 19 36 32 23c3-3 7-1 8 7 2 12 3 18 6 17 4-2 9-25 13-34 3-6 8-4 9 6 2 14 4 27 7 28 4 1 10-18 15-22 3-2 7 0 8 9 2 14 5 34 6 48 1 13-7 22-19 24-16 3-41 3-57 0-11-2-18-10-18-22Z",
  "M60 10a50 50 0 1 0 0 100 50 50 0 0 0 0-100Z",
  "M22 96C11 96 4 88 4 78c0-10 7-17 17-18 1-12 10-20 22-20 6-7 15-11 24-11 12 0 22 8 25 20 10 1 17 9 17 19 0 14-9 26-21 28Z",
  "M60 8Q67 8 70 15L104 90Q108 98 99 98H21Q12 98 16 90L50 15Q53 8 60 8Z",
  "M24 12h72c7 0 12 5 12 12v72c0 7-5 12-12 12H24c-7 0-12-5-12-12V24c0-7 5-12 12-12Z",
  "M60 8 104 34v52L60 112 16 86V34Z",
  "M60 8 108 60 60 112 12 60Z",
  "M12 86c0-38 21-72 48-72s48 34 48 72c0 14-10 22-22 22H34c-12 0-22-8-22-22Z"
];
let STK_N = 0;
function stkSeed(s) {
  let h = 2166136261;
  const str = String(s || "helpfy");
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function stkTone(key) {
  for (let i = 0; i < STK_TONES.length; i++) if (STK_TONES[i].k === key) return STK_TONES[i];
  return STK_TONES[0];
}
/* where the eyes sit on each silhouette: [left cx, right cx, cy, rx, ry]
   the pair sits just under the vertical middle of the mass, so the face reads
   as a face on every shape — not as two eggs near the chin. */
const STK_EYES = [
  [42, 78, 68, 9.8, 15.2],
  [44, 76, 62, 9.4, 15.4],
  [43.5, 76.5, 64, 9.2, 13.6],
  [44, 76, 66, 8.2, 13.8],
  [44, 76, 64, 9.6, 15.5],
  [44, 76, 63, 9.0, 14.5],
  [46, 74, 60, 8.0, 13.0],
  [44, 76, 66, 9.4, 14.6]
];
function stickerAvatar(name, cls, opts) {
  const o = opts || {};
  const h = stkSeed(name);
  const tone = o.mint ? STK_TONES[0] : stkTone(o.tone);
  const si = Number.isInteger(o.shape) ? ((o.shape % STK_SHAPES.length) + STK_SHAPES.length) % STK_SHAPES.length : h % STK_SHAPES.length;
  const d = STK_SHAPES[si];
  const e = STK_EYES[si] || STK_EYES[0];
  const c1 = e[0], c2 = e[1], cy = e[2], erx = e[3], ery = e[4];
  const rot = ((h >>> 11) % 5) - 2;
  const gn = "stk" + (++STK_N);
  const nn = (v) => Math.round(v * 100) / 100;
  const rrp = (x, y, w, hh, r) => `M${nn(x + r)} ${nn(y)}h${nn(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${nn(hh - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${nn(-(w - 2 * r))}a${r} ${r} 0 0 1 ${-r} ${-r}v${nn(-(hh - 2 * r))}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
  const eye = (cx, dir) => `<g class="stk-eye"><g class="stk-pupil">
      <ellipse cx="${cx}" cy="${cy}" rx="${erx}" ry="${ery}" transform="rotate(${dir * 7} ${cx} ${cy})" fill="#fff"/>
    </g></g>`;
  /* glasses are built from the eye geometry, so all four shapes get a pair that fits:
     a wide acetate rim, glass tint, a single soft reflection, a real bridge and
     arms that sweep back into the head (clipped by the silhouette, like real temples). */
  const mgx = 3.2, mgy = 0.8, band = 2.5;
  const lw = erx + mgx, lh = ery + mgy;
  const ax = nn(c1 - lw), bx = nn(c1 + lw), cx2 = nn(c2 - lw), dx = nn(c2 + lw);
  const ty = nn(cy - lh), gw = nn(lw * 2), gh = nn(lh * 2);
  const rad = nn(Math.min(7.5, lw * 0.46));
  const lens1 = rrp(ax, ty, gw, gh, rad);
  const lens2 = rrp(cx2, ty, gw, gh, rad);
  const rim1 = rrp(ax - band, ty - band, gw + band * 2, gh + band * 2, rad + band);
  const rim2 = rrp(cx2 - band, ty - band, gw + band * 2, gh + band * 2, rad + band);
  const mid = nn((bx + cx2) / 2);
  const glasses = `<g class="stk-glasses">
        <g filter="url(#${gn}sft)" opacity=".34">
          <path d="${rim1}${lens1}" fill="#0A120D" fill-rule="evenodd" transform="translate(0 2.4)"/>
          <path d="${rim2}${lens2}" fill="#0A120D" fill-rule="evenodd" transform="translate(0 2.4)"/>
        </g>
        <path d="${lens1}" fill="rgba(168,200,218,.13)"/>
        <path d="${lens2}" fill="rgba(168,200,218,.13)"/>
        <path d="${lens1}" fill="url(#${gn}gl)"/>
        <path d="${lens2}" fill="url(#${gn}gl)"/>
        <circle cx="${nn(ax + gw * 0.74)}" cy="${nn(ty + gh * 0.2)}" r=".85" fill="rgba(255,255,255,.5)"/>
        <circle cx="${nn(cx2 + gw * 0.74)}" cy="${nn(ty + gh * 0.2)}" r=".85" fill="rgba(255,255,255,.5)"/>
        <g clip-path="url(#${gn}lc)"><g class="stk-sheen"><g transform="rotate(-18 60 ${cy})">
          <rect x="-76" y="${nn(ty - 5)}" width="54" height="${nn(gh + 10)}" fill="url(#${gn}sh)"/>
        </g></g></g>
        <path d="M${nn(ax - band + .4)} ${nn(ty + 5.2)}c-7-2.6-14-1-20 4.4" stroke="#2C3238" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path d="M${nn(dx + band - .4)} ${nn(ty + 5.2)}c7-2.6 14-1 20 4.4" stroke="#2C3238" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path d="${rim1}${lens1}" fill="#2C3238" fill-rule="evenodd"/>
        <path d="${rim2}${lens2}" fill="#2C3238" fill-rule="evenodd"/>
        <path d="M${nn(bx - .4)} ${nn(ty + 6.6)}Q${mid} ${nn(ty + 1.8)} ${nn(cx2 + .4)} ${nn(ty + 6.6)}" stroke="#2C3238" stroke-width="2.6" stroke-linecap="round" fill="none"/>
        <path d="M${nn(bx - .2)} ${nn(ty + 5.4)}Q${mid} ${nn(ty + .9)} ${nn(cx2 + .2)} ${nn(ty + 5.4)}" stroke="rgba(255,255,255,.16)" stroke-width=".85" fill="none"/>
        <path d="${lens1}${lens2}" fill="none" stroke="rgba(255,255,255,.11)" stroke-width="1"/>
        <rect x="${nn(ax - band - 1.3)}" y="${nn(ty + 3.6)}" width="3.2" height="5.6" rx="1.5" fill="#454D57"/>
        <rect x="${nn(dx + band - 1.9)}" y="${nn(ty + 3.6)}" width="3.2" height="5.6" rx="1.5" fill="#454D57"/>
      </g>`;
  return `<span class="stk${cls ? " " + cls : ""}${o.mint ? " stk-mint" : ""}" style="--stk-rot:${rot}deg;--blink-d:-${((h >>> 5) % 7200) / 1000}s" aria-hidden="true"><svg viewBox="0 0 120 120" fill="none">
    <defs>
      <linearGradient id="${gn}f" x1="60" y1="8" x2="60" y2="112" gradientUnits="userSpaceOnUse">
        <stop stop-color="${tone.a}"/><stop offset="1" stop-color="${tone.b}"/>
      </linearGradient>
      <linearGradient id="${gn}gl" x1="0" y1="0" x2=".85" y2="1">
        <stop stop-color="#FFFFFF" stop-opacity=".38"/><stop offset=".3" stop-color="#FFFFFF" stop-opacity=".1"/>
        <stop offset=".58" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#C8E0EC" stop-opacity=".2"/>
      </linearGradient>
      <linearGradient id="${gn}sh" x1="-76" y1="0" x2="-22" y2="0" gradientUnits="userSpaceOnUse">
        <stop stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".6"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
      </linearGradient>
      <clipPath id="${gn}c"><path d="${d}"/></clipPath>
      <clipPath id="${gn}lc"><path d="${lens1}${lens2}"/></clipPath>
      <filter id="${gn}sft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2"/></filter>
    </defs>
    <path d="${d}" fill="url(#${gn}f)"/>
    <g clip-path="url(#${gn}c)">
      ${eye(c1, -1)}${eye(c2, 1)}
      ${glasses}
    </g>
  </svg></span>`;
}
/* the assistant wears the same sticker as the person — head only, same tone
   and same shape — so it updates whenever the profile sticker changes. */
function assistMascot(cls) {
  const p = (typeof hxProfile === "function" ? hxProfile() : {}) || {};
  const nm = (typeof hmUserName === "function" ? hmUserName() : "") || "salam";
  const hasShape = p.shape !== undefined && p.shape !== null && p.shape !== "";
  return stickerAvatar(nm, cls || "stk-float", {
    tone: p.tone || "graphite",
    shape: hasShape ? Number(p.shape) : 0
  });
}
/* the mascot is the chat avatar: it sits beside every reply it writes */
function chatAvatar(cls) {
  return `<span class="ans-av" id="assist-face">${assistMascot(cls || "stk-float")}</span>`;
}
function stkGaze(root, dx, dy) {
  if (!root) return;
  const el = (root.classList && root.classList.contains("stk")) ? root : root.querySelector(".stk");
  if (!el) return;
  const x = Math.max(-3.4, Math.min(3.4, Number(dx) || 0));
  const y = Math.max(-2.6, Math.min(3.2, Number(dy) || 0));
  el.style.setProperty("--gx", x.toFixed(2) + "px");
  el.style.setProperty("--gy", y.toFixed(2) + "px");
}
function stkLookAt(root, target) {
  if (!root || !target) return;
  const el = (root.classList && root.classList.contains("stk")) ? root : root.querySelector(".stk");
  if (!el) return;
  const a = el.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  if (!a.width || !b.width) return;
  const k = 0.05;
  stkGaze(el,
    (b.left + b.width / 2 - (a.left + a.width / 2)) * k,
    (b.top + b.height * 0.62 - (a.top + a.height / 2)) * k);
}
function stkNudge(root) {
  const el = (root && root.classList && root.classList.contains("stk")) ? root : (root && root.querySelector ? root.querySelector(".stk") : null);
  if (!el) return;
  const now = Date.now();
  if (now - (el._nudge || 0) < 240) return;
  el._nudge = now;
  el.classList.remove("is-typing");
  void el.offsetWidth;
  el.classList.add("is-typing");
}
function stkNod(root) {
  const el = (root && root.classList && root.classList.contains("stk")) ? root : (root && root.querySelector ? root.querySelector(".stk") : null);
  if (!el) return;
  el.classList.remove("is-nod");
  void el.offsetWidth;
  el.classList.add("is-nod");
  clearTimeout(el._nodT);
  el._nodT = setTimeout(() => el.classList.remove("is-nod"), 700);
}
function stkOpts(p) {
  const prof = p || {};
  const hasShape = prof.shape !== undefined && prof.shape !== null && prof.shape !== "" && !isNaN(Number(prof.shape));
  return {
    tone: prof.tone || "graphite",
    shape: hasShape ? Number(prof.shape) : stkSeed(prof.name || "salam") % STK_SHAPES.length
  };
}
function hmUserName() {
  const p = (typeof hxProfile === "function" ? hxProfile() : {}) || {};
  const pr = (typeof profGet === "function" ? profGet() : {}) || {};
  const au = (typeof auth !== "undefined" && auth && auth.user) ? auth.user : {};
  return String(p.name || pr.name || au.name || "").trim();
}
function renderHomeGreeting() {
  const nm = hmUserName();
  const av = document.getElementById("hm-hello-av");
  if (av) {
    const pp = (typeof hxProfile === "function" ? hxProfile() : {}) || {};
    av.innerHTML = stickerAvatar(nm || "salam", "stk-float", stkOpts({ tone: pp.tone, shape: pp.shape, name: nm || "salam" }));
  }
  const g = document.getElementById("hm-greet");
  if (g) g.textContent = ((typeof hmGreet === "function" ? hmGreet() : "") || "") + (nm ? ", " + nm : "");
  const ico = document.getElementById("assist-face");
  if (ico) ico.innerHTML = assistMascot("stk-float");
}
function hxRenderMe() {
  const t = tNow();
  const p = hxProfile();
  const prof = (typeof profGet === "function" ? profGet() : {}) || {};
  const nm = String(p.name || prof.name || "").trim();
  const av = document.getElementById("hx-me-av");
  if (av) {
    av.innerHTML = stickerAvatar(nm || "salam", "", stkOpts({ tone: p.tone, shape: p.shape, name: nm || "salam" }));
    av.classList.remove("img");
    av.classList.add("stk-hold");
  }
  const nmEl = document.getElementById("hx-me-name");
  if (nmEl) nmEl.textContent = nm || t.hxProfile || "Your profile";
  const sub = document.getElementById("hx-me-sub");
  if (sub) sub.textContent = hState.life.length ? (t.hxVibeN || "{n}").replace("{n}", hState.life.length) : (t.hxProfileS || "");
}
function hxCountUp(el, from, to, tpl) {
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || from === to) { el.textContent = tpl.replace("{n}", to); return; }
  const t0 = performance.now(), dur = 430;
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    const v = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
    el.textContent = tpl.replace("{n}", v);
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function hxCount(n) {
  const t = tNow();
  const tpl = n === 1 ? (t.hxHome1 || "1 home") : (t.hxHomes || "{n} homes");
  if (!hCountEl) return;
  const prev = hCountEl.dataset.n === undefined ? n : Number(hCountEl.dataset.n);
  hCountEl.dataset.n = n;
  if (String(tpl).indexOf("{n}") < 0) { hCountEl.textContent = tpl; return; }
  hxCountUp(hCountEl, prev, n, tpl);
}
function hxCard(L, s, i) {
  const t = tNow();
  const fav = hFavs.includes(L.id);
  const toman = Math.round(L.price * curRub());
  const rooms = L.rooms === 1 ? t.hRoom1 : (t.hRoomN || "{n} rooms").replace("{n}", L.rooms);
  const now = L.avail === "now";
  return `<article class="hx-card" data-hxcard="${L.id}" style="--i:${i};--c1:${L.c1};--c2:${L.c2};--p:${s}">
    <div class="hx-cover">
      <span class="hx-scene" aria-hidden="true">
        <span class="hx-sun"></span>
        <span class="hx-bldg b1"></span><span class="hx-bldg b2"></span><span class="hx-bldg b3"></span>
        <span class="hx-ground"></span>
      </span>
      <span class="hx-badge${now ? " now" : ""}"><i></i>${now ? t.hxNow : t.hxNext}</span>
      <button class="hx-heart${fav ? " on" : ""}" type="button" data-id="${L.id}" aria-label="${t.hSave || "Save"}">
        <svg viewBox="0 0 24 24" fill="${fav ? "currentColor" : "none"}" aria-hidden="true"><path d="M12 20.5C7 16.4 3 12.8 3 9.2 3 6.4 5.2 4 8 4c1.6 0 3 .8 4 2 .9-1.2 2.4-2 4-2 2.8 0 5 2.4 5 5.2 0 3.6-4 7.2-9 11.3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
      </button>
      <span class="hx-price"><b>${fmtNum(L.price)} ₽</b><i>${t.hPerMonth || "/ month"}</i></span>
      <button class="hx-hit" type="button" data-view="${L.id}" aria-label="${t.hxView || "View home"}"></button>
    </div>
    <div class="hx-body">
      <div class="hx-line">
        <div class="hx-id">
          <h3 class="hx-name">${L.title}</h3>
          <p class="hx-meta">${DSSN[L.district] || L.district} · ${rooms} · ${L.metro}</p>
        </div>
        <span class="hx-match" title="${t.hxMatch || "match"}"><b>${s}</b><i>%</i></span>
      </div>
      <div class="hx-tags">${L.tags.slice(0, 3).map((g) => `<span>${g}</span>`).join("")}</div>
      <div class="hx-foot">
        <span class="hx-toman">≈ ${fmtNum(toman)} ${t.tomanShort}</span>
        <button class="hx-view" type="button" data-view="${L.id}">${t.hxView || "View home"}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </div>
    </div>
  </article>`;
}
function hxRenderHome() {
  if (!hListEl) return;
  const q = hState.q.trim();
  const mq = hState.metro.trim().toLowerCase();
  let base = LISTINGS.filter((L) =>
    budgetOk(L.price) &&
    (hState.d === "all" || L.district === hState.d) &&
    (!mq || L.metro.toLowerCase().includes(mq)) &&
    moveOk(L)
  );
  if (q) base = semRankListings(base, q);
  let rows = base.map((L) => ({ L, s: hxScore(L) }));
  if (hState.sort === "price") rows.sort((a, b) => a.L.price - b.L.price);
  else if (hState.sort === "new") rows.sort((a, b) => (b.L.avail === "now") - (a.L.avail === "now") || b.L.price - a.L.price);
  else if (!q) rows.sort((a, b) => b.s - a.s);
  hListEl.innerHTML = rows.map((r, i) => hxCard(r.L, r.s, i)).join("");
  hEmptyEl.hidden = rows.length > 0;
  const hidden = document.getElementById("hx-hidden");
  if (hidden) {
    const wider = !rows.length && q ? semRankListings(LISTINGS, q).length : 0;
    hidden.hidden = !wider;
    hidden.textContent = wider ? (tNow().hxWider || "{n} more homes outside your filters").replace("{n}", wider) : "";
  }
  hxCount(rows.length);
  hxRenderRail();
  hxRenderVibe();
  hxRenderMe();
  const clear = document.getElementById("hx-clear");
  if (clear) clear.hidden = !hState.q;
}

function mateScore(L) {
  const M = L.mate;
  let s = 82;
  if (hState.gender === "any") s += 2; else if (M.g === hState.gender) s += 5;
  const ov = M.traits.filter((x) => hState.life.includes(x)).length;
  s += Math.min(6, ov * 2) + (hState.life.length ? 0 : 1);
  if (budgetOk(L.price)) s += 3;
  if (hState.d !== "all" && L.district === hState.d) s += 2;
  if (hState.count > 0 && L.rooms >= hState.count) s += 2;
  return Math.max(84, Math.min(97, s));
}
function lifeLab(k) { return tNow()[lifeKey(k)] || k; }

function renderLife() {
  const wrap = document.getElementById("h-life");
  if (!wrap) return;
  wrap.innerHTML = LIFE.map((k) => `<button class="fchip${hState.life.includes(k) ? " active" : ""}" data-life="${k}">${lifeLab(k)}</button>`).join("");
}
function renderFactors() {
  const t = tNow();
  const wrap = document.getElementById("h-factors");
  if (!wrap) return;
  wrap.innerHTML = [t.hF1, t.hF2, t.hF3, t.hF4, t.hF5, t.hF6].map((n) => `<div class="h-factor"><span class="hf-dot"></span><span>${n}</span></div>`).join("");
}
function renderMatches() {
  const t = tNow();
  if (!hMatchesEl) return;
  const rows = LISTINGS.map((L) => ({ L, s: mateScore(L) })).sort((a, b) => b.s - a.s);
  hMatchesEl.innerHTML = rows.map(({ L, s }) => {
    const M = L.mate;
    return `<article class="hmatch">
      <div class="hm-score"><b>${s}%</b><span>${t.hMatchW}</span></div>
      <div class="hm-who"><span class="hm-av" style="background:linear-gradient(135deg,${L.c1},${L.c2})">${M.n.charAt(0)}</span><div><b>${M.n} · ${M.role}</b><span>${DSSN[L.district] || L.district} · Moscow</span></div></div>
      <div class="htags">${M.traits.map((k) => `<span class="h-tag">${lifeLab(k)}</span>`).join("")}</div>
      <button class="h-req full" data-profile="${L.id}">${t.hViewProfile}</button>
    </article>`;
  }).join("");
  const fit = document.getElementById("h-fitpct");
  if (fit && rows[0]) fit.textContent = rows[0].s + "%";
}

hSearchEl.addEventListener("input", () => {
  hState.q = hSearchEl.value;
  const clear = document.getElementById("hx-clear");
  if (clear) clear.hidden = !hState.q;
  renderHousing();
});
document.querySelectorAll("#h-budget .fchip").forEach((c) =>
  c.addEventListener("click", () => {
    document.querySelectorAll("#h-budget .fchip").forEach((x) => x.classList.remove("active"));
    c.classList.add("active");
    hState.b = c.dataset.b === "0" ? 0 : c.dataset.b;
    renderHousing();
  })
);
document.querySelectorAll("#h-dstr .fchip").forEach((c) =>
  c.addEventListener("click", () => {
    document.querySelectorAll("#h-dstr .fchip").forEach((x) => x.classList.remove("active"));
    c.classList.add("active");
    hState.d = c.dataset.d;
    renderHousing();
  })
);
hListEl.addEventListener("click", (e) => {
  const view = e.target.closest("[data-view]");
  if (view) { openHomeSheet(view.dataset.view); return; }
  const btn = e.target.closest(".h-req, .h-fav");
  if (!btn) return;
  const id = btn.dataset.id;
  const L = LISTINGS.find((x) => x.id === id);
  if (btn.classList.contains("h-req")) {
    if (gateProf("req", id)) return;
    if (!hReqs.includes(id)) hReqs.push(id);
    try { localStorage.setItem("helpfy_requests", JSON.stringify(hReqs)); } catch (_) {}
    tg?.HapticFeedback?.notificationOccurred?.("success");
    toast(tNow().reqSent.replace("{n}", L ? L.mate.n : id), 2200);
  } else {
    hFavs = hFavs.includes(id) ? hFavs.filter((x) => x !== id) : [...hFavs, id];
    try { localStorage.setItem("helpfy_favs", JSON.stringify(hFavs)); } catch (_) {}
    tg?.HapticFeedback?.impactOccurred?.("light");
  }
  renderHousing();
});

/* ---- Housing sheet (home detail / roommate profile) ---- */
function openSheet(html) {
  const sh = document.getElementById("h-sheet");
  const body = document.getElementById("h-sheet-body");
  if (!sh || !body) return;
  body.innerHTML = html;
  sh.hidden = false;
  try { document.body.style.overflow = "hidden"; } catch (_) {}
  tg?.HapticFeedback?.impactOccurred?.("light");
  setTimeout(() => { try { body.querySelector("[data-x]")?.focus({ preventScroll: true }); } catch (_) {} }, 60);
}
function closeSheet() {
  const sh = document.getElementById("h-sheet");
  if (sh) sh.hidden = true;
  try { document.body.style.overflow = ""; } catch (_) {}
}
document.getElementById("h-sheet-back")?.addEventListener("click", closeSheet);

function sheetActions(L, reqd, fav) {
  const t = tNow();
  return `<div class="hactions">
    <button class="h-req ${reqd ? "on" : ""}" data-id="${L.id}">${reqd ? t.reqed : t.reqBtn}</button>
    <button class="h-fav ${fav ? "on" : ""}" data-id="${L.id}" aria-label="${t.hSave}"><svg viewBox="0 0 24 24" fill="${fav ? "currentColor" : "none"}"><path d="M12 20.5C7 16.4 3 12.8 3 9.2 3 6.4 5.2 4 8 4c1.6 0 3 .8 4 2 .9-1.2 2.4-2 4-2 2.8 0 5 2.4 5 5.2 0 3.6-4 7.2-9 11.3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>
  </div>
  <button class="h-req full ghost" data-chat="${L.mate.n}">${t.hContact}</button>`;
}
function openHomeSheet(id) {
  const t = tNow();
  const L = LISTINGS.find((x) => x.id === id);
  if (!L) return;
  const reqd = hReqs.includes(L.id);
  const fav = hFavs.includes(L.id);
  const toman = Math.round(L.price * curRub());
  const rooms = L.rooms === 1 ? t.hRoom1 : (t.hRoomN || "{n} rooms").replace("{n}", L.rooms);
  openSheet(`
    <div class="hcover big hx-detail-cover" style="--c1:${L.c1};--c2:${L.c2}">
      <span class="hx-scene" aria-hidden="true">
        <span class="hx-sun"></span>
        <span class="hx-bldg b1"></span><span class="hx-bldg b2"></span><span class="hx-bldg b3"></span>
        <span class="hx-ground"></span>
      </span>
      <button class="h-x" data-x aria-label="Close"><svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      <span class="hx-match"><b>${hxScore(L)}</b><i>%</i></span>
      <span class="hx-badge${L.avail === "now" ? " now" : ""}"><i></i>${L.avail === "now" ? t.hxNow : t.hxNext}</span>
    </div>
    <div class="hbody">
      <div class="htitle big">${L.title}</div>
      <div class="hmeta">${DSSN[L.district] || L.district}${L.metro && L.metro !== (DSSN[L.district] || L.district) ? " · " + L.metro : ""} · ${rooms}</div>
      <div class="hrow"><span class="hprice big">${fmtNum(L.price)} ₽<small>${t.hPerMonth} · ≈ ${fmtNum(toman)} ${t.tomanShort}</small></span></div>
      <div class="htags">${L.tags.map((g) => `<span class="h-tag">${g}</span>`).join("")}</div>
      <div class="hmate"><span class="hm-av" style="background:linear-gradient(135deg,${L.c1},${L.c2})">${L.mate.n.charAt(0)}</span><span>${L.mate.n} · ${L.mate.role}</span></div>
      ${sheetActions(L, reqd, fav)}
    </div>`);
}
function openProfileSheet(id) {
  const t = tNow();
  const L = LISTINGS.find((x) => x.id === id);
  if (!L) return;
  const M = L.mate;
  const s = mateScore(L);
  const ov = M.traits.filter((x) => hState.life.includes(x)).length;
  const rows = [
    [t.hF1, budgetOk(L.price)],
    [t.hF2, hState.d === "all" || L.district === hState.d],
    [t.hF3, moveOk(L)],
    [t.hF4, hState.count === 0 || L.rooms >= hState.count],
    [t.hF5, ov > 0, ov > 0 ? ` · ${ov}` : ""],
    [t.hF6, hState.gender === "any" || M.g === hState.gender]
  ];
  openSheet(`
    <div class="hcover big" style="background:linear-gradient(135deg,${L.c1},${L.c2})">
      <button class="h-x" data-x aria-label="Close"><svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      <span class="hm-score big"><b>${s}%</b><span>${t.hMatchW}</span></span>
    </div>
    <div class="hbody">
      <div class="hm-who"><span class="hm-av xl" style="background:linear-gradient(135deg,${L.c1},${L.c2})">${M.n.charAt(0)}</span><div><b>${M.n} · ${M.role}</b><span>${DSSN[L.district] || L.district} · Moscow</span></div></div>
      <div class="htags">${M.traits.map((k) => `<span class="h-tag">${lifeLab(k)}</span>`).join("")}</div>
      <div class="h-factors box">${rows.map(([n, ok, extra]) => `<div class="h-factor"><span class="hf-ok ${ok ? "yes" : ""}">${ok ? "✓" : "○"}</span><span>${n}${extra || ""}</span></div>`).join("")}</div>
      <button class="h-req full" data-chat="${M.n}">${t.hViewRoommate}</button>
    </div>`);
}
document.getElementById("h-sheet-body")?.addEventListener("click", (e) => {
  if (e.target.closest("[data-x]")) { closeSheet(); return; }
  const rm = e.target.closest("[data-rmreq]");
  if (rm) {
    if (gateProf("rmreq", rm.dataset.rmreq)) return;
    doRmReq(rm.dataset.rmreq);
    closeSheet();
    return;
  }
  const chat = e.target.closest("[data-chat]");
  if (chat) {
    if (gateProf("chat", chat.dataset.chat)) return;
    tg?.HapticFeedback?.notificationOccurred?.("success");
    toast(tNow().hChatT.replace("{n}", chat.dataset.chat), 2400);
    logEv("housing", "contact", "");
    closeSheet();
    return;
  }
  const pmp = e.target.closest("[data-pmplan]");
  if (pmp) {
    document.querySelectorAll("#h-sheet-body .pm-plan").forEach((x) => x.classList.toggle("on", x === pmp));
    return;
  }
  if (e.target.closest("[data-pmgo]")) { toast(tNow().pmNoBill, 2600); return; }
  if (e.target.closest("[data-pmtry]")) {
    try { localStorage.setItem("helpfy_premium", "1"); } catch (_) {}
    tg?.HapticFeedback?.notificationOccurred?.("success");
    toast(tNow().pmTryOn, 2200);
    closeSheet();
    renderHousing();
    return;
  }
  if (e.target.closest("[data-pmlater]")) { closeSheet(); return; }
  if (e.target.closest("[data-pmfeat]")) {
    const p = profGet();
    p.featured = !p.featured;
    try { localStorage.setItem("helpfy_profile", JSON.stringify(p)); } catch (_) {}
    renderHousing();
    renderAccChip();
    renderAccountContent();
    openPremium("feat");
    return;
  }
  const sup2 = e.target.closest("[data-rmsuper]");
  if (sup2) {
    if (doSuperId(sup2.dataset.rmsuper)) { closeSheet(); renderHousing(); }
    return;
  }
  const rpb2 = e.target.closest("[data-rpblock]");
  if (rpb2) { blockRoommate(rpb2.dataset.rpblock, tNow().rpHidden); return; }
  const rpr2 = e.target.closest("[data-rpreport]");
  if (rpr2) { blockRoommate(rpr2.dataset.rpreport, tNow().rpThanks); return; }
  const my = e.target.closest("[data-match-yes]");
  if (my) { tg?.HapticFeedback?.impactOccurred?.("light"); applyMatchHomes(my.dataset.matchYes); return; }
  if (e.target.closest("[data-match-no]")) { closeSheet(); return; }
  const btn = e.target.closest(".h-req[data-id], .h-fav[data-id]");
  if (!btn) return;
  const id = btn.dataset.id;
  const L = LISTINGS.find((x) => x.id === id);
  if (btn.classList.contains("h-req")) {
    if (gateProf("req", id)) return;
    if (!hReqs.includes(id)) hReqs.push(id);
    try { localStorage.setItem("helpfy_requests", JSON.stringify(hReqs)); } catch (_) {}
    tg?.HapticFeedback?.notificationOccurred?.("success");
    toast(tNow().reqSent.replace("{n}", L ? L.mate.n : id), 2200);
  } else {
    hFavs = hFavs.includes(id) ? hFavs.filter((x) => x !== id) : [...hFavs, id];
    try { localStorage.setItem("helpfy_favs", JSON.stringify(hFavs)); } catch (_) {}
    tg?.HapticFeedback?.impactOccurred?.("light");
  }
  renderHousing();
  if (L) openHomeSheet(id);
});

/* ---------- housing: filter + profile sheets ---------- */
let hxSheetType = null;
let hxSheetReturn = null;
let hxMeSel = [];
let hxMeTone = "graphite";
let hxMeShape = null;

function hxSheetOpt(label, active, attrs, count) {
  return `<button type="button" class="hx-opt${active ? " on" : ""}" ${attrs}>
    <span class="hx-opt-lab">${label}</span>
    ${count == null ? "" : `<span class="hx-opt-n">${count}</span>`}
    <span class="hx-opt-tick" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
  </button>`;
}
function hxOtherFilters(except) {
  const mq = hState.metro.trim().toLowerCase();
  return (L) =>
    (except === "b" || budgetOk(L.price)) &&
    (except === "d" || hState.d === "all" || L.district === hState.d) &&
    (except === "m" || !mq || L.metro.toLowerCase().includes(mq)) &&
    (except === "mv" || moveOk(L));
}
function hxSheetBody(type) {
  const t = tNow();
  if (type === "coop" || type === "support") {
    const ic = {
      co1: '<rect x="3.5" y="7.5" width="17" height="12" rx="3.2" stroke="currentColor" stroke-width="1.8"/><path d="M9 7.5V6.2A2.2 2.2 0 0 1 11.2 4h1.6A2.2 2.2 0 0 1 15 6.2v1.3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      co2: '<path d="M4 10.2v3.6l10.6 5V5.2L4 10.2Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M14.6 8.6a3.4 3.4 0 0 1 0 6.8M7 14.6v3.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      co3: '<path d="M4 20h4L18.5 9.5a2.12 2.12 0 0 0-3-3L5 17v3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m14 6 3 3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      co4: '<circle cx="9.2" cy="9" r="3" stroke="currentColor" stroke-width="1.8"/><path d="M3.6 19c0-3 2.5-5.2 5.6-5.2s5.6 2.2 5.6 5.2M16.5 8.2a2.4 2.4 0 1 1 0 4.8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      su1: '<path d="M4 6.6A2.6 2.6 0 0 1 6.6 4h10.8A2.6 2.6 0 0 1 20 6.6v7.2a2.6 2.6 0 0 1-2.6 2.6H10l-4.6 3.4V16.4h-.8A.6.6 0 0 1 4 15.8V6.6Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.4 10.2h7.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      su2: '<path d="M12 4.4 21 19.2H3L12 4.4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 10v4.1M12 16.7v.1" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
      su3: '<circle cx="8.6" cy="15.4" r="3.4" stroke="currentColor" stroke-width="1.8"/><path d="m11.2 12.8 6.6-6.6M15.4 5.6H19V9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
      su4: '<path d="M12 3.6 19 6v5.4c0 4.3-3 7-7 9-4-2-7-4.7-7-9V6l7-2.4Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m9.2 11.8 1.9 1.9 3.7-3.7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'
    };
    const rows = type === "coop"
      ? [["co1", t.hsCo1, t.hsCo1s], ["co2", t.hsCo2, t.hsCo2s], ["co3", t.hsCo3, t.hsCo3s], ["co4", t.hsCo4, t.hsCo4s]]
      : [["su1", t.hsSu1, t.hsSu1s], ["su2", t.hsSu2, t.hsSu2s], ["su3", t.hsSu3, t.hsSu3s], ["su4", t.hsSu4, t.hsSu4s]];
    const lead = type === "coop" ? t.hsCoopS : t.hsSupportS;
    const go = '<span class="hs-go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
    return `<p class="hs-lead">${lead}</p>
      <div class="hs-list">${rows.map(([id, lab, sub], i) =>
        `<button type="button" class="hs-row" ${type === "support" && i === 0 ? "data-hsfocus" : `data-hsask="${type}"`}>
          <span class="hs-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none">${ic[id]}</svg></span>
          <span class="hs-tx"><b>${lab}</b><i>${sub}</i></span>${go}
        </button>`).join("")}</div>`;
  }
  if (type === "budget") {
    const opts = [[0, t.fAny], [20000, t.hUpTo20], [35000, t.hUpTo35], [50000, t.hUpTo50], ["min50000", t.hMin50]];
    return `<div class="hx-opts">${opts.map(([v, lab]) => {
      const n = LISTINGS.filter(hxOtherFilters("b")).filter((L) => {
        if (v === 0) return true;
        if (typeof v === "string") return L.price >= 50000;
        return L.price <= v;
      }).length;
      return hxSheetOpt(lab, String(hState.b) === String(v), `data-hxb="${v}"`, n);
    }).join("")}</div><p class="hx-note">${t.hxSheetNote || ""}</p>`;
  }
  if (type === "area") {
    const opts = [["all", t.hxAll || "All"]].concat(HX_DISTRICTS.map((d) => [d, DSSN[d] || d]));
    return `<div class="hx-opts">${opts.map(([v, lab]) => {
      const n = LISTINGS.filter(hxOtherFilters("d")).filter((L) => v === "all" || L.district === v).length;
      return hxSheetOpt(lab, hState.d === v, `data-hxd="${v}"`, n);
    }).join("")}</div><p class="hx-note">${t.hxSheetNote || ""}</p>`;
  }
  if (type === "when") {
    const opts = [["any", t.hAnyDate], ["this", t.hThisMonth], ["next", t.hNextMonth]];
    return `<div class="hx-opts">${opts.map(([v, lab]) => {
      const n = LISTINGS.filter(hxOtherFilters("mv")).filter((L) => v === "any" || (v === "this" ? L.avail === "now" : L.avail === "next")).length;
      return hxSheetOpt(lab, hState.move === v, `data-hxm="${v}"`, n);
    }).join("")}</div>
      <label class="hx-field"><span>${t.hxDate || "Exact date"}</span><input id="hx-date-in" class="hx-in" type="date" value="${hState.date || ""}"></label>
      <p class="hx-note">${t.hxSheetNote || ""}</p>`;
  }
  if (type === "more") {
    return `<label class="hx-field"><span>${t.hxMetro || "Metro station"}</span><input id="hx-metro-in" class="hx-in" list="h-metro-list" autocomplete="off" value="${escHtml(hState.metro || "")}" placeholder="${t.hMetroPh || ""}"></label>
      <label class="hx-field"><span>${t.hxDate || "Exact date"}</span><input id="hx-date-in" class="hx-in" type="date" value="${hState.date || ""}"></label>
      <button type="button" class="hx-reset" data-hxreset>${t.hxReset || "Clear filters"}</button>
      <p class="hx-note">${t.hxSheetNote || ""}</p>`;
  }
  if (type === "me") {
    const p = hxProfile();
    const prof = (typeof profGet === "function" ? profGet() : {}) || {};
    const nm = p.name || prof.name || "";
    const tone = hxMeTone || "graphite";
    const shape = hxMeShape == null ? stkOpts({ name: nm }).shape : hxMeShape;
    return `<div class="hx-me-head">
        <span class="hx-me-big" id="hx-me-big">${stickerAvatar(nm || "salam", "stk-float", { tone, shape })}</span>
        <div class="hx-me-head-tx"><b>${nm || t.hxProfile || "Your profile"}</b><span>${t.hxFaceSub || ""}</span>
          <button type="button" class="hx-shuffle" data-hxshuffle aria-label="${t.hxSurprise || "Surprise me"}">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.2l1.7 4.6 4.6 1.7-4.6 1.7L12 15.8l-1.7-4.6L5.7 9.5l4.6-1.7L12 3.2Z" fill="currentColor"/><circle cx="18.7" cy="5.3" r="1.15" fill="currentColor" opacity=".55"/></svg>
            <span>${t.hxSurprise || "Surprise me"}</span>
          </button>
        </div>
      </div>
      <label class="hx-field"><span>${t.hxName || "Your name"}</span><input id="hx-name-in" class="hx-in" maxlength="24" autocomplete="off" value="${escHtml(nm)}" placeholder="${t.hxNamePh || ""}"></label>
      <div class="hx-vibe-h hx-vibe-h2"><b>${t.hxColor || "Colour"}</b></div>
      <div class="hx-sw-row" id="hx-me-tones">${STK_TONES.map((tn) =>
        `<button type="button" class="hx-sw${tn.k === tone ? " on" : ""}" data-hxtone="${tn.k}" style="--sw:${tn.b};--sw-l:${tn.a}" aria-label="${tn.k}" aria-pressed="${tn.k === tone}"></button>`
      ).join("")}</div>
      <div class="hx-vibe-h hx-vibe-h2"><b>${t.hxShape || "Shape"}</b></div>
      <div class="hx-shp-row" id="hx-me-shapes">${STK_SHAPES.map((d, i) =>
        `<button type="button" class="hx-shp${i === shape ? " on" : ""}" data-hxshape="${i}" style="--sw:${stkTone(tone).b}" aria-label="${t.hxShape || "Shape"} ${i + 1}" aria-pressed="${i === shape}"><svg viewBox="0 0 120 120" fill="none"><path d="${d}" fill="var(--sw)"/></svg></button>`
      ).join("")}</div>
      <div class="hx-vibe-h hx-vibe-h2"><b>${t.hxInterests || ""}</b><span>${t.hxInterestsS || ""}</span></div>
      <div class="hx-opts hx-opts-2" id="hx-me-vibe">${LIFE.map((k) =>
        `<button type="button" class="hx-opt hx-opt-chip${hxMeSel.includes(k) ? " on" : ""}" data-hxmelife="${k}"><span class="hx-opt-lab">${lifeLab(k)}</span><span class="hx-opt-tick" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>`
      ).join("")}</div>
      <button type="button" class="hx-save" data-hxmesave>${t.hxSave || "Save profile"}</button>
      <p class="hx-note">${t.hxProfileSub || ""}</p>`;
  }
  return "";
}
function hxSheetTitleOf(type) {
  const t = tNow();
  const titles = {
    budget: t.hxBudgetTitle || t.hBudget, area: t.hxAreaTitle || t.hArea,
    when: t.hxWhenTitle || t.hMove, more: t.hxMoreTitle || t.hxMore,
    me: t.hxProfileTitle || t.hxProfile,
    coop: t.coop || "Cooperation", support: t.supportCta || "Support"
  };
  return titles[type] || "";
}
function hxPick() {
  const big = document.getElementById("hx-me-big");
  if (!big) return;
  const wrap = document.getElementById("hx-sheet-wrap");
  if (wrap) {
    const tn = stkTone(hxMeTone);
    wrap.style.setProperty("--me-a", tn.a);
    wrap.style.setProperty("--me-b", tn.b);
  }
  const nm = (document.getElementById("hx-name-in")?.value || "").trim();
  big.innerHTML = stickerAvatar(nm || "salam", "stk-float", {
    tone: hxMeTone,
    shape: hxMeShape == null ? undefined : hxMeShape
  });
  const nmIn = document.getElementById("hx-name-in");
  if (nmIn) { stkLookAt(big, nmIn); stkNudge(big); }
  if (hxMeShape == null) {
    const s = stkOpts({ name: nm || "salam" }).shape;
    document.querySelectorAll("#hx-me-shapes [data-hxshape]").forEach((x) => {
      const on = Number(x.dataset.hxshape) === s;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", String(on));
    });
  }
}
function hxLand() {
  const big = document.getElementById("hx-me-big");
  if (!big) return;
  big.classList.remove("is-land");
  void big.offsetWidth;
  big.classList.add("is-land");
}
function hxFlash(el) {
  if (!el) return;
  el.classList.remove("is-pick");
  void el.offsetWidth;
  el.classList.add("is-pick");
  clearTimeout(el._pickT);
  el._pickT = setTimeout(() => el.classList.remove("is-pick"), 520);
}
function hxRefreshSheet() {
  if (!hxSheetType) return;
  const title = document.getElementById("hx-sheet-title");
  if (title) title.textContent = hxSheetTitleOf(hxSheetType);
  const body = document.getElementById("hx-sheet-body");
  if (body) body.innerHTML = hxSheetBody(hxSheetType);
}
function hxOpenSheet(type) {
  const wrap = document.getElementById("hx-sheet-wrap");
  if (!wrap) return;
  if (hxSheetType === type && !wrap.hidden) { hxCloseSheet(); return; }
  hxSheetType = type;
  hxSheetReturn = document.activeElement;
  const hxp = hxProfile();
  hxMeSel = hState.life.slice();
  hxMeTone = hxp.tone || "graphite";
  hxMeShape = (hxp.shape === undefined || hxp.shape === null || hxp.shape === "" || isNaN(Number(hxp.shape)))
    ? null : Number(hxp.shape);
  if (wrap._t) { clearTimeout(wrap._t); wrap._t = null; }
  wrap.dataset.hxsheet = type;
  hxRefreshSheet();
  wrap.hidden = false;
  document.body.classList.add("hx-lock");
  requestAnimationFrame(() => wrap.classList.add("on"));
  setTimeout(() => document.getElementById("hx-sheet")?.focus({ preventScroll: true }), 60);
  tg?.HapticFeedback?.impactOccurred?.("light");
}
function hxCloseSheet() {
  const wrap = document.getElementById("hx-sheet-wrap");
  if (!wrap || wrap.hidden) return;
  wrap.classList.remove("on");
  if (wrap._t) clearTimeout(wrap._t);
  wrap._t = setTimeout(() => { wrap.hidden = true; delete wrap.dataset.hxsheet; wrap._t = null; }, 340);
  document.body.classList.remove("hx-lock");
  hxSheetType = null;
  try { hxSheetReturn?.focus({ preventScroll: true }); } catch (_) {}
}
function hxResetFilters() {
  hState.q = ""; hState.b = 0; hState.d = "all"; hState.metro = ""; hState.move = "any"; hState.date = "";
  if (hSearchEl) hSearchEl.value = "";
  syncHF();
  renderHousing();
}
document.querySelector(".hx-railwrap")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-hsheet]");
  if (b) hxOpenSheet(b.dataset.hsheet);
});
document.getElementById("hx-me")?.addEventListener("click", () => hxOpenSheet("me"));
document.getElementById("hm-hello-av")?.addEventListener("click", () => hxOpenSheet("me"));
document.getElementById("hm-hello-go")?.addEventListener("click", () => hxOpenSheet("me"));
/* cooperation + support sheets route into the assistant */
function hsFocusAsk() {
  const box = document.getElementById("screen-home")?.querySelector(".assist");
  box?.scrollIntoView({ behavior: "smooth", block: "center" });
  setTimeout(() => { try { document.getElementById("ask-input")?.focus({ preventScroll: true }); } catch (_) {} }, 420);
}
function hsAskFrom(btn) {
  const kind = btn.dataset.hsask;
  const label = (btn.querySelector(".hs-tx b")?.textContent || "").trim();
  const t = tNow();
  const lead = kind === "support" ? (t.supportCta || "Support") : (t.coop || "Cooperation");
  hxCloseSheet();
  const box = document.getElementById("screen-home")?.querySelector(".assist");
  box?.scrollIntoView({ behavior: "smooth", block: "center" });
  if (askInput) askInput.value = label ? `${lead}: ${label}` : lead;
  setTimeout(() => { try { trySearch(); } catch (_) {} }, 400);
}
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-hsfocus]")) {
    hxCloseSheet();
    setTimeout(hsFocusAsk, 60);
    return;
  }
  const b = e.target.closest("[data-hsask]");
  if (b) hsAskFrom(b);
});
document.getElementById("hx-vibe")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-hxlife]");
  if (!b) return;
  const k = b.dataset.hxlife;
  hState.life = hState.life.includes(k) ? hState.life.filter((x) => x !== k) : [...hState.life, k];
  tg?.HapticFeedback?.selectionChanged?.();
  renderHousing();
});
document.getElementById("hx-sort")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-hsort]");
  if (!b || b.dataset.hsort === hState.sort) return;
  hState.sort = b.dataset.hsort;
  renderHousing();
});
document.getElementById("hx-clear")?.addEventListener("click", () => {
  hState.q = "";
  if (hSearchEl) hSearchEl.value = "";
  renderHousing();
  hSearchEl?.focus({ preventScroll: true });
});
document.getElementById("h-empty")?.addEventListener("click", (e) => {
  if (e.target.closest("[data-hxreset]")) { hxResetFilters(); toast(tNow().hxReset || "Clear filters", 1600); }
});
document.getElementById("hx-sheet-bg")?.addEventListener("click", hxCloseSheet);
document.getElementById("hx-sheet-x")?.addEventListener("click", hxCloseSheet);
document.getElementById("hx-sheet-body")?.addEventListener("click", (e) => {
  const t = tNow();
  const b = e.target.closest("[data-hxb],[data-hxd],[data-hxm],[data-hxmelife],[data-hxtone],[data-hxshape],[data-hxshuffle],[data-hxreset],[data-hxmesave]");
  if (!b) return;
  if (b.dataset.hxtone !== undefined) {
    hxMeTone = b.dataset.hxtone;
    const row = document.getElementById("hx-me-tones");
    if (row) row.querySelectorAll("[data-hxtone]").forEach((x) => {
      const on = x.dataset.hxtone === hxMeTone;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", String(on));
    });
    const sw = stkTone(hxMeTone).b;
    document.querySelectorAll("#hx-me-shapes [data-hxshape]").forEach((x) => x.style.setProperty("--sw", sw));
    hxPick();
    hxLand();
    hxFlash(b);
    tg?.HapticFeedback?.selectionChanged?.();
    return;
  }
  if (b.dataset.hxshape !== undefined) {
    hxMeShape = Number(b.dataset.hxshape);
    const row = document.getElementById("hx-me-shapes");
    if (row) row.querySelectorAll("[data-hxshape]").forEach((x) => {
      const on = Number(x.dataset.hxshape) === hxMeShape;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", String(on));
    });
    hxPick();
    hxLand();
    hxFlash(b);
    tg?.HapticFeedback?.selectionChanged?.();
    return;
  }
  if (b.hasAttribute("data-hxshuffle")) {
    const tones = STK_TONES.map((x) => x.k).filter((k) => k !== hxMeTone);
    const shapes = STK_SHAPES.map((_, i) => i).filter((i) => i !== hxMeShape);
    hxMeTone = tones[Math.floor(Math.random() * tones.length)] || "graphite";
    hxMeShape = shapes[Math.floor(Math.random() * shapes.length)];
    if (hxMeShape === undefined) hxMeShape = Math.floor(Math.random() * STK_SHAPES.length);
    const sw = stkTone(hxMeTone).b;
    document.querySelectorAll("#hx-me-tones [data-hxtone]").forEach((x) => {
      const on = x.dataset.hxtone === hxMeTone;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", String(on));
      if (on) hxFlash(x);
    });
    document.querySelectorAll("#hx-me-shapes [data-hxshape]").forEach((x) => {
      const on = Number(x.dataset.hxshape) === hxMeShape;
      x.classList.toggle("on", on);
      x.setAttribute("aria-pressed", String(on));
      x.style.setProperty("--sw", sw);
      if (on) hxFlash(x);
    });
    hxPick();
    hxLand();
    hxFlash(b);
    tg?.HapticFeedback?.impactOccurred?.("medium");
    return;
  }
  if (b.dataset.hxb !== undefined) {
    hState.b = b.dataset.hxb === "min50000" ? "min50000" : Number(b.dataset.hxb);
    syncHF(); renderHousing(); hxRefreshSheet(); return;
  }
  if (b.dataset.hxd !== undefined) {
    hState.d = b.dataset.hxd;
    syncHF(); renderHousing(); hxRefreshSheet(); return;
  }
  if (b.dataset.hxm !== undefined) {
    hState.move = b.dataset.hxm;
    syncHF(); renderHousing(); hxRefreshSheet(); return;
  }
  if (b.dataset.hxmelife !== undefined) {
    const k = b.dataset.hxmelife;
    hxMeSel = hxMeSel.includes(k) ? hxMeSel.filter((x) => x !== k) : [...hxMeSel, k];
    b.classList.toggle("on", hxMeSel.includes(k));
    tg?.HapticFeedback?.selectionChanged?.();
    return;
  }
  if (b.hasAttribute("data-hxreset")) {
    hxResetFilters();
    hxRefreshSheet();
    return;
  }
  if (b.hasAttribute("data-hxmesave")) {
    const nm = (document.getElementById("hx-name-in")?.value || "").trim();
    const prev = hxProfile();
    const next = { ...prev, name: nm, interests: hxMeSel.slice(), tone: hxMeTone };
    if (hxMeShape == null) delete next.shape; else next.shape = hxMeShape;
    hxSaveProfile(next);
    hState.life = hxMeSel.slice();
    saveHF();
    renderHousing();
    hxRenderMe();
    renderHomeGreeting();
    if (typeof renderAccountContent === "function") renderAccountContent();
    hxCloseSheet();
    toast(t.hxSaved || "Saved", 2200);
    tg?.HapticFeedback?.notificationOccurred?.("success");
  }
});
document.getElementById("hx-sheet-body")?.addEventListener("input", (e) => {
  if (e.target.id === "hx-name-in") {
    hxPick();
    const head = document.querySelector(".hx-me-head-tx b");
    if (head) head.textContent = e.target.value.trim() || tNow().hxProfile || "Your profile";
  }
  if (e.target.id === "hx-metro-in") { hState.metro = e.target.value; renderHousing(); }
  if (e.target.id === "hx-date-in") {
    hState.date = e.target.value;
    if (hState.date) hState.move = "date";
    renderHousing();
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") hxCloseSheet(); });
document.addEventListener("click", (e) => {
  const hb = e.target.closest(".hx-heart[data-id]");
  if (!hb) return;
  const id = hb.dataset.id;
  hFavs = hFavs.includes(id) ? hFavs.filter((x) => x !== id) : [...hFavs, id];
  try { localStorage.setItem("helpfy_favs", JSON.stringify(hFavs)); } catch (_) {}
  tg?.HapticFeedback?.impactOccurred?.("light");
  renderHousing();
});


/* ---- Housing chooser / back / filters / roommate prefs ---- */
document.getElementById("h-chooser")?.addEventListener("click", (e) => {
  const b = e.target.closest(".h-big");
  if (!b) return;
  hState.mode = b.dataset.hmode;
  hState.stage = b.dataset.hmode === "roommate" ? (profComplete() ? "filter" : "welcome") : "results";
  tg?.HapticFeedback?.impactOccurred?.("light");
  renderHousing();
  if (hState.mode === "roommate" && profComplete()) {
    setTimeout(scrollPrefsIntoView, 80);
  } else {
    const target = hState.mode === "roommate" ? hRoomEl : hFindEl;
    setTimeout(() => target?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }
});
document.querySelectorAll("[data-hback]").forEach((el) =>
  el.addEventListener("click", () => {
    hState.mode = "choose";
    hState.stage = "filter";
    renderHousing();
    document.getElementById("h-chooser")?.scrollIntoView({ behavior: "smooth", block: "start" });
  })
);
document.querySelectorAll("[data-hfilter]").forEach((el) =>
  el.addEventListener("click", () => {
    hState.stage = "filter";
    renderHousing();
    if (el.dataset.hfilter === "home") {
      setTimeout(() => document.getElementById("h-find-filter")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    } else if (hState.mode === "roommate" && profComplete()) {
      setTimeout(scrollPrefsIntoView, 80);
    } else {
      setTimeout(() => document.getElementById("h-room-filter")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    }
  })
);
document.getElementById("h-find-go")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  hState.stage = "results";
  renderHousing();
  setTimeout(() => document.getElementById("h-find-list")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
});
document.getElementById("h-room-go")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  dPos = 0;
  hState.stage = "results";
  renderHousing();
  setTimeout(() => document.getElementById("h-deckwrap")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
});
hMetroEl?.addEventListener("input", () => { hState.metro = hMetroEl.value; renderHousing(); });
document.querySelectorAll("#h-move .fchip").forEach((c) =>
  c.addEventListener("click", () => {
    document.querySelectorAll("#h-move .fchip").forEach((x) => x.classList.remove("active"));
    c.classList.add("active");
    hState.move = c.dataset.m;
    if (hDateEl) hDateEl.hidden = hState.move !== "date";
    if (hState.move === "date") hDateEl?.focus();
    renderHousing();
  })
);
hDateEl?.addEventListener("change", () => { hState.date = hDateEl.value; renderHousing(); });
document.getElementById("hd-gender")?.addEventListener("click", (e) => {
  const b = e.target.closest(".seg-btn");
  if (!b) return;
  hState.gender = b.dataset.g;
  document.querySelectorAll("#hd-gender .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
  dPos = 0;
  renderHousing();
});
document.getElementById("hd-budget")?.addEventListener("click", (e) => {
  const c = e.target.closest(".fchip");
  if (!c) return;
  document.querySelectorAll("#hd-budget .fchip").forEach((x) => x.classList.remove("active"));
  c.classList.add("active");
  hState.b = c.dataset.b === "0" ? 0 : c.dataset.b;
  dPos = 0;
  renderHousing();
});
document.getElementById("h-life")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-life]");
  if (!b) return;
  const k = b.dataset.life;
  hState.life = hState.life.includes(k) ? hState.life.filter((x) => x !== k) : [...hState.life, k];
  b.classList.toggle("active");
  dPos = 0;
  renderHousing();
});
document.getElementById("h-why-cta")?.addEventListener("click", () => {
  document.getElementById("h-matches")?.scrollIntoView({ behavior: "smooth", block: "start" });
});

/* ---- Roommate pitch: top-match teasers + match-alert subscribe ---- */
function rmSubbed() {
  try { return localStorage.getItem("helpfy_sub_room") === "1"; } catch (_) { return false; }
}
function renderRoomPitch() {
  const wrap = document.getElementById("rm-teasers");
  if (!wrap || typeof ROOMMATES === "undefined") return;
  const t = tNow(), l = langCode(), sub = rmSubbed();
  const top = [...deckPool()].sort((a, b) => deckMatch(b) - deckMatch(a)).slice(0, 3);
  wrap.innerHTML = top.map((P, i) => {
    const locked = !sub && i > 0;
    return `<button type="button" class="rm-tease${locked ? " locked" : ""}" data-rmt="${P.id}">
      <span class="rm-tcover" style="background:linear-gradient(150deg,${P.c1},${P.c2})">
        <span class="rm-tinitial">${P.n.charAt(0)}</span>
        <span class="rm-tmt"><b>${deckMatch(P)}%</b><i>${t.hMatchW}</i></span>
        ${locked ? `<span class="rm-tlock"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="3" stroke="currentColor" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2"/></svg>${t.rmLocked}</span>` : ""}
      </span>
      <span class="rm-tname">${P.n} · ${P.role[l] || P.role.en}</span>
      <span class="rm-tmeta">${DSSN[P.area] || P.area} · ${fmtNum(P.price)} ₽</span>
    </button>`;
  }).join("");
  const live = document.getElementById("rm-live-n");
  if (live) live.textContent = (t.rmLive || "{n}").replace("{n}", ROOMMATES.length);
  const btn = document.getElementById("rm-sub-btn");
  if (btn) {
    btn.textContent = sub ? t.rmSubOn : t.rmSubBtn;
    btn.classList.toggle("on", sub);
    btn.disabled = sub;
  }
}
document.getElementById("rm-teasers")?.addEventListener("click", (e) => {
  const c = e.target.closest("[data-rmt]");
  if (!c) return;
  if (c.classList.contains("locked")) {
    tg?.HapticFeedback?.impactOccurred?.("light");
    document.getElementById("rm-subcard")?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  tg?.HapticFeedback?.impactOccurred?.("light");
  dPos = 0;
  hState.stage = "results";
  renderHousing();
  setTimeout(() => document.getElementById("h-deckwrap")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
});
document.getElementById("rm-sub-btn")?.addEventListener("click", () => {
  if (rmSubbed()) return;
  try {
    localStorage.setItem("helpfy_sub_room", "1");
    localStorage.setItem("helpfy_sub_room_ts", String(Date.now()));
  } catch (_) {}
  tg?.HapticFeedback?.notificationOccurred?.("success");
  toast(tNow().rmSubDone, 2400);
  renderHousing();
});

/* ---- My profile: one identity for home + roommate (photo, prefs) ---- */
function profGet() {
  try { return JSON.parse(localStorage.getItem("helpfy_profile") || "null") || {}; } catch (_) { return {}; }
}
function profComplete() {
  const p = profGet();
  return !!(p && p.name && String(p.name).trim());
}
function profPct() {
  const p = profGet() || {};
  let s = 0;
  if (p.name && String(p.name).trim()) s += 40;
  if (p.photo) s += 25;
  if (p.age) s += 10;
  if (p.contact && String(p.contact).trim()) s += 15;
  if (p.life && p.life.length) s += 10;
  return s;
}
function photoToDataURL(file) {
  return new Promise((res) => {
    try {
      const img = new Image();
      img.onload = () => {
        try {
          const S = 192, r = Math.min(1, S / Math.max(img.width || S, img.height || S));
          const c = document.createElement("canvas");
          c.width = Math.max(1, Math.round(img.width * r));
          c.height = Math.max(1, Math.round(img.height * r));
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          try { URL.revokeObjectURL(img.src); } catch (_) {}
          res(c.toDataURL("image/jpeg", 0.82));
        } catch (_) { res(null); }
      };
      img.onerror = () => res(null);
      img.src = URL.createObjectURL(file);
    } catch (_) { res(null); }
  });
}
let profDraft = null;
let pendingProf = null;
function gateProf(kind, id) {
  if (profComplete()) return false;
  pendingProf = { kind, id };
  openMyProfile(true);
  return true;
}
function doHReq(id) {
  const L = LISTINGS.find((x) => x.id === id);
  if (L && !hReqs.includes(id)) hReqs.push(id);
  try { localStorage.setItem("helpfy_requests", JSON.stringify(hReqs)); } catch (_) {}
  tg?.HapticFeedback?.notificationOccurred?.("success");
  toast(tNow().reqSent.replace("{n}", L ? L.mate.n : id), 2200);
  renderHousing();
}
function doLikeTop() {
  const top = document.getElementById("hd-deck")?.querySelector(".hd-card.top");
  if (top) deckFly(top, "like");
}
let popFx = null;
function doLikeId(id) {
  const P = ROOMMATES.find((x) => x.id === id);
  if (P && !deckReqs.includes(id)) {
    if (!bumpLike()) return;
    deckReqs.push(id);
    try { localStorage.setItem("helpfy_deck_reqs", JSON.stringify(deckReqs)); } catch (_) {}
    popFx = { id, kind: "like" };
    requestAnimationFrame(() => { popFx = null; });
  }
  tg?.HapticFeedback?.notificationOccurred?.("success");
  toast(tNow().reqSent.replace("{n}", P ? P.n : id), 2200);
  renderHousing();
}
function doRmReq(id) {
  const P = ROOMMATES.find((x) => x.id === id);
  if (P && !deckReqs.includes(id)) {
    if (!bumpLike()) return;
    deckReqs.push(id);
    try { localStorage.setItem("helpfy_deck_reqs", JSON.stringify(deckReqs)); } catch (_) {}
    logEv("housing", "request", id);
  }
  tg?.HapticFeedback?.notificationOccurred?.("success");
  toast(tNow().reqSent.replace("{n}", P ? P.n : id), 2200);
}
function doChat(name) {
  tg?.HapticFeedback?.notificationOccurred?.("success");
  toast(tNow().hChatT.replace("{n}", name), 2400);
}
function resumeProf() {
  const p = pendingProf;
  pendingProf = null;
  if (!p) return;
  if (p.kind === "req") doHReq(p.id);
  else if (p.kind === "liketop") doLikeTop();
  else if (p.kind === "likeid") doLikeId(p.id);
  else if (p.kind === "rmreq") doRmReq(p.id);
  else if (p.kind === "chat") doChat(p.id);
}
function openMyProfile(notice) {
  const t = tNow();
  const cur = profGet();
  const curHx = (typeof hxProfile === "function" ? hxProfile() : {}) || {};
  const curShape = (curHx.shape === undefined || curHx.shape === null || curHx.shape === "" || isNaN(Number(curHx.shape)))
    ? (cur.shape === undefined || cur.shape === null || cur.shape === "" || isNaN(Number(cur.shape)) ? null : Number(cur.shape))
    : Number(curHx.shape);
  profDraft = {
    name: cur.name || "", age: cur.age || "", gender: cur.gender || "any",
    contact: cur.contact || "", budget: cur.budget || 0,
    life: [...(cur.life || [])], photo: cur.photo || "",
    tone: curHx.tone || cur.tone || "graphite", shape: curShape
  };
  const d = profDraft;
  const avHtml = () => d.photo
    ? `<img src="${d.photo}" alt="">`
    : stickerAvatar(d.name.trim() || "salam", "stk-float", { tone: d.tone, shape: d.shape == null ? undefined : d.shape });
  const chip = (val, lab, on, attr) => `<button type="button" class="fchip${on ? " active" : ""}" ${attr}="${val}">${lab}</button>`;
  openSheet(`
    <div class="hcover big prof-cover">
      <button class="h-x" data-x aria-label="Close"><svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      <span class="pf-bigav${d.photo ? "" : " pf-bigav--stk"}" id="pf-bigav">${d.photo ? `<img src="${d.photo}" alt="">` : avHtml()}</span>
    </div>
    <div class="hbody pf-body">
      ${notice ? `<p class="pf-notice">${t.pfNeed}</p>` : ""}
      <div class="htitle big">${t.pfTitle}</div>
      <div class="hmeta">${t.pfSub}</div>
      <button type="button" class="pf-photo" id="pf-photo"><span class="pf-plus">+</span><span>${d.photo ? t.pfChange : t.pfPhoto}</span></button>
      <input type="file" id="pf-file" accept="image/*" hidden>
      <label class="pf-field"><span>${t.pfNamePh}</span><input id="pf-name" maxlength="30" value="${escHtml(d.name)}" autocomplete="off"></label>
      <span class="h-flab">${t.hxColor || "Colour"}</span>
      <div class="hx-sw-row" id="pf-tones">${STK_TONES.map((tn) =>
        `<button type="button" class="hx-sw${tn.k === d.tone ? " on" : ""}" data-pftone="${tn.k}" style="--sw:${tn.b};--sw-l:${tn.a}" aria-label="${tn.k}"></button>`
      ).join("")}</div>
      <span class="h-flab">${t.hxShape || "Shape"}</span>
      <div class="hx-shp-row" id="pf-shapes">${STK_SHAPES.map((dd, i) => {
        const curShp = d.shape == null ? stkOpts({ name: d.name }).shape : d.shape;
        return `<button type="button" class="hx-shp${i === curShp ? " on" : ""}" data-pfshape="${i}" style="--sw:${stkTone(d.tone).b}" aria-label="${i + 1}"><svg viewBox="0 0 120 120" fill="none"><path d="${dd}" fill="var(--sw)"/></svg></button>`;
      }).join("")}</div>
      <div class="pf-row2">
        <label class="pf-field"><span>${t.pfAgePh}</span><input id="pf-age" inputmode="numeric" maxlength="3" value="${escHtml(d.age)}" autocomplete="off"></label>
        <div class="pf-gender"><span class="h-flab">${t.pfIAm}</span>
          <div class="seg" id="pf-gender">
            <button type="button" class="seg-btn${d.gender === "f" ? " active" : ""}" data-pg="f">${t.hFemale}</button>
            <button type="button" class="seg-btn${d.gender === "m" ? " active" : ""}" data-pg="m">${t.hMale}</button>
            <button type="button" class="seg-btn${d.gender === "any" ? " active" : ""}" data-pg="any">${t.hNoPref}</button>
          </div>
        </div>
      </div>
      <label class="pf-field"><span>${t.pfContactPh}</span><input id="pf-contact" maxlength="40" value="${escHtml(d.contact)}" autocomplete="off"></label>
      <span class="h-flab">${t.pfBudget}</span>
      <div class="chip-row" id="pf-budget">
        ${chip("0", t.fAny, String(d.budget) === "0", "data-pb")}
        ${chip("10000", t.hdUp10, String(d.budget) === "10000", "data-pb")}
        ${chip("15000", t.hdUp15, String(d.budget) === "15000", "data-pb")}
        ${chip("20000", t.hdUp20, String(d.budget) === "20000", "data-pb")}
      </div>
      <span class="h-flab">${t.pfLife}</span>
      <div class="chip-row multi" id="pf-life">
        ${LIFE.map((k) => chip(k, lifeLab(k), d.life.includes(k), "data-plife")).join("")}
      </div>
      <button type="button" class="h-req full pf-save" id="pf-save">${t.pfSave}</button>
    </div>`);
  const body = document.getElementById("h-sheet-body");
  if (!body) return;
  body.querySelector("#pf-bigav")?.classList.toggle("feat", !!profGet().featured);
  const paintAv = () => {
    const av = body.querySelector("#pf-bigav");
    if (av) {
      av.classList.toggle("pf-bigav--stk", !d.photo);
      av.innerHTML = avHtml();
      const n = body.querySelector("#pf-name");
      if (n) stkLookAt(av, n);
    }
    const ph = body.querySelector("#pf-photo span:last-child");
    if (ph) ph.textContent = d.photo ? t.pfChange : t.pfPhoto;
  };
  body.querySelector("#pf-photo")?.addEventListener("click", () => body.querySelector("#pf-file")?.click());
  body.querySelector("#pf-file")?.addEventListener("change", async (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const url = await photoToDataURL(f);
    if (url) { d.photo = url; paintAv(); }
  });
  body.querySelector("#pf-name")?.addEventListener("input", (e) => {
    d.name = e.target.value;
    paintAv();
    const av = body.querySelector("#pf-bigav");
    if (av) stkNudge(av);
    if (d.shape == null) {
      const s = stkOpts({ name: d.name }).shape;
      body.querySelectorAll("#pf-shapes .hx-shp").forEach((x) => x.classList.toggle("on", Number(x.dataset.pfshape) === s));
    }
  });
  body.querySelector("#pf-age")?.addEventListener("input", (e) => { d.age = e.target.value.replace(/\D/g, "").slice(0, 3); e.target.value = d.age; });
  body.querySelector("#pf-contact")?.addEventListener("input", (e) => { d.contact = e.target.value; });
  body.querySelector("#pf-gender")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pg]");
    if (!b) return;
    d.gender = b.dataset.pg;
    body.querySelectorAll("#pf-gender .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
  });
  body.querySelector("#pf-budget")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pb]");
    if (!b) return;
    d.budget = b.dataset.pb === "0" ? 0 : b.dataset.pb;
    body.querySelectorAll("#pf-budget .fchip").forEach((x) => x.classList.toggle("active", x === b));
  });
  body.querySelector("#pf-life")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-plife]");
    if (!b) return;
    const k = b.dataset.plife;
    d.life = d.life.includes(k) ? d.life.filter((x) => x !== k) : [...d.life, k];
    b.classList.toggle("active");
  });
  body.querySelector("#pf-tones")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pftone]");
    if (!b) return;
    d.tone = b.dataset.pftone;
    body.querySelectorAll("#pf-tones .hx-sw").forEach((x) => x.classList.toggle("on", x === b));
    const sw = stkTone(d.tone).b;
    body.querySelectorAll("#pf-shapes [data-pfshape]").forEach((x) => x.style.setProperty("--sw", sw));
    paintAv();
    tg?.HapticFeedback?.selectionChanged?.();
  });
  body.querySelector("#pf-shapes")?.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pfshape]");
    if (!b) return;
    d.shape = Number(b.dataset.pfshape);
    body.querySelectorAll("#pf-shapes .hx-shp").forEach((x) => x.classList.toggle("on", x === b));
    paintAv();
    tg?.HapticFeedback?.selectionChanged?.();
  });
  body.querySelector("#pf-save")?.addEventListener("click", () => {
    const name = String(d.name || "").trim();
    if (!name) {
      body.querySelector("#pf-name")?.focus();
      toast(t.pfNeed, 2000);
      return;
    }
    try {
      localStorage.setItem("helpfy_profile", JSON.stringify({
        name, age: d.age, gender: d.gender, contact: String(d.contact || "").trim(),
        budget: d.budget, life: d.life, photo: d.photo, tone: d.tone,
        shape: d.shape == null ? undefined : d.shape, ts: Date.now()
      }));
    } catch (_) {}
    try {
      const hp = (typeof hxProfile === "function" ? hxProfile() : {}) || {};
      const nx = { ...hp, tone: d.tone };
      if (d.shape == null) delete nx.shape; else nx.shape = d.shape;
      hxSaveProfile(nx);
    } catch (_) {}
    tg?.HapticFeedback?.notificationOccurred?.("success");
    toast(t.pfSaved, 2200);
    closeSheet();
    renderHousing();
    hxRenderMe();
    renderHomeGreeting();
    renderAccChip();
    renderAccountContent();
    resumeProf();
  });
}
function renderProfileRows() {
  const t = tNow();
  document.querySelectorAll("[data-profrow]").forEach((el) => {
    const p = profGet(), done = profComplete();
    el.innerHTML = `<button type="button" class="prof-card" data-profopen>
      ${p.photo ? `<span class="prof-av${p.featured ? " feat" : ""}"><img src="${p.photo}" alt=""></span>` : `<span class="prof-av${p.featured ? " feat" : ""}">${escHtml(((p.name || "?").trim().charAt(0) || "?").toUpperCase())}</span>`}
      <span class="prof-tx"><b>${done ? escHtml(p.name.trim()) : t.pfCreate}</b><small>${done ? (t.pfComp || "{n}%").replace("{n}", profPct()) : t.pfSub}</small></span>
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
    </button>`;
  });
}
/* ---- Roommate welcome + stepped wizard + trust ---- */
let rmStep = 0;
let rmPrefill = false;
function rmDraft() { try { return JSON.parse(localStorage.getItem("helpfy_rmdraft") || "null") || {}; } catch (_) { return {}; } }
function saveRmDraft(patch) { try { localStorage.setItem("helpfy_rmdraft", JSON.stringify({ ...rmDraft(), ...(patch || {}) })); } catch (_) {} }
function clearRmDraft() { try { localStorage.removeItem("helpfy_rmdraft"); } catch (_) {} rmPrefill = false; }
function renderRwStack() {
  const el = document.getElementById("rw-stack");
  if (!el || typeof ROOMMATES === "undefined") return;
  const top = [...deckPool()].sort((a, b) => deckMatch(b) - deckMatch(a)).slice(0, 3);
  el.innerHTML = top.map((P, i) => `<span class="rw-mini" style="background:linear-gradient(150deg,${P.c1},${P.c2});--i:${i}">${P.img ? `<img src="${P.img}" alt="" loading="lazy" onerror="this.remove()">` : ""}<b>${P.n.charAt(0)}</b><small>${P.n} · ${deckMatch(P)}%</small></span>`).join("");
}
document.getElementById("rw-go")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  hState.stage = "filter";
  renderHousing();
  setTimeout(() => document.getElementById("h-room-filter")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
});
document.getElementById("rw-no")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  hState.mode = "home";
  hState.stage = "filter";
  renderHousing();
  setTimeout(() => document.getElementById("h-find-filter")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
});
document.getElementById("rw-have")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  try { openAuthModal(); } catch (_) {}
});
function commitRm() {
  const t = tNow();
  const name = (document.getElementById("rm-name")?.value || "").trim();
  if (!name) { document.getElementById("rm-name")?.focus(); toast(t.pfNeed, 2000); return; }
  const age = (document.getElementById("rm-age")?.value || "").replace(/\D/g, "").slice(0, 3);
  const g = document.querySelector("#rm-gender .seg-btn.active")?.dataset.rg || "any";
  const cur = profGet();
  try {
    localStorage.setItem("helpfy_profile", JSON.stringify({
      name, age, gender: g, contact: cur.contact || "", budget: cur.budget || 0,
      life: cur.life || [], photo: rmPhoto || cur.photo || "", ts: Date.now()
    }));
    localStorage.setItem("helpfy_sub_room", "1");
  } catch (_) {}
  rmPhoto = "";
  rmStep = 0;
  clearRmDraft();
  tg?.HapticFeedback?.notificationOccurred?.("success");
  toast(t.pfSaved, 2200);
  renderHousing();
  renderAccChip();
  renderAccountContent();
  if (rmAfterSave) { rmAfterSave = false; rmGoResults(); }
}
document.getElementById("rm-form")?.addEventListener("click", (e) => {
  const go = e.target.closest("[data-wzgo]");
  if (go) {
    const nx = Number(go.dataset.wzgo);
    if (nx === 1) {
      const nm = (document.getElementById("rm-name")?.value || "").trim();
      if (!nm) { document.getElementById("rm-name")?.focus(); toast(tNow().pfNeed, 2000); return; }
    }
    rmStep = nx;
    saveRmDraft({ step: nx, name: document.getElementById("rm-name")?.value || "", age: document.getElementById("rm-age")?.value || "", gender: document.querySelector("#rm-gender .seg-btn.active")?.dataset.rg || "any" });
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderRm();
    return;
  }
  const bk = e.target.closest("[data-wzback]");
  if (bk) { rmStep = Number(bk.dataset.wzback); saveRmDraft({ step: rmStep }); renderRm(); return; }
  const sk = e.target.closest("[data-wzskip]");
  if (sk) { rmStep = Number(sk.dataset.wzskip); saveRmDraft({ step: rmStep }); tg?.HapticFeedback?.impactOccurred?.("light"); renderRm(); }
});
document.getElementById("rm-name")?.addEventListener("input", (e) => saveRmDraft({ name: e.target.value }));
document.getElementById("rm-age")?.addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 3); saveRmDraft({ age: e.target.value }); });
document.getElementById("wz-looks")?.addEventListener("click", () => commitRm());
function blockedIds() { try { return JSON.parse(localStorage.getItem("helpfy_blocked") || "[]"); } catch (_) { return []; } }
function isBlocked(id) { return blockedIds().includes(id); }
function blockRoommate(id, msg) {
  const b = blockedIds();
  if (!b.includes(id)) b.push(id);
  try { localStorage.setItem("helpfy_blocked", JSON.stringify(b)); } catch (_) {}
  try { closeSheet(); } catch (_) {}
  toast(msg, 2200);
  renderHousing();
}
function matchWhy(P) {
  const t = tNow();
  const rows = [];
  const bOk = hState.b === 0 || budgetOk(P.price);
  rows.push({ ok: bOk, s: bOk ? t.whyBudgetOk : t.whyBudgetNo });
  const ov = P.traits.filter((k) => (hState.life || []).includes(k));
  rows.push({ ok: ov.length > 0, s: ov.length ? (t.whyShare || "{n}").replace("{n}", ov.length) : t.whyDiff });
  const gOk = hState.gender === "any" || P.g === hState.gender;
  rows.push({ ok: gOk, s: gOk ? (hState.gender === "any" ? t.whyPrefAny : t.whyPref) : t.whyPrefNo });
  return rows;
}

/* ---- Roommate premium (honest preview), undo, super-like, like cap ---- */
const LIKE_CAP = 10;
function likeeduDay() { const d = new Date(); return "helpfy_likes_" + d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function likesToday() { try { return Number(localStorage.getItem(likeeduDay()) || 0); } catch (_) { return 0; } }
function pmOn() { try { return localStorage.getItem("helpfy_premium") === "1"; } catch (_) { return false; } }
function bumpLike() {
  if (pmOn()) return true;
  if (likesToday() >= LIKE_CAP) {
    toast(tNow().pmCap, 2600);
    openPremium("cap");
    return false;
  }
  try { localStorage.setItem(likeeduDay(), String(likesToday() + 1)); } catch (_) {}
  return true;
}
function superIds() { try { return JSON.parse(localStorage.getItem("helpfy_deck_super") || "[]"); } catch (_) { return []; } }
function doSuperId(id) {
  const P = ROOMMATES.find((x) => x.id === id);
  if (!P || deckReqs.includes(id)) return false;
  if (!bumpLike()) return false;
  deckReqs.push(id);
  const ss = superIds();
  if (!ss.includes(id)) ss.push(id);
  try {
    localStorage.setItem("helpfy_deck_reqs", JSON.stringify(deckReqs));
    localStorage.setItem("helpfy_deck_super", JSON.stringify(ss));
  } catch (_) {}
  tg?.HapticFeedback?.notificationOccurred?.("success");
  toast(tNow().dSuper.replace("{n}", P.n), 2400);
  popFx = { id, kind: "super" };
  requestAnimationFrame(() => { popFx = null; });
  return true;
}
let lastPass = null;
let skipReqToast = false;
function whyLine(P) {
  const rows = matchWhy(P);
  const r = rows.find((x) => x.ok) || rows[0];
  return `<div class="hf-why"><span class="hf-ok ${r.ok ? "yes" : ""}">${r.ok ? "✓" : "○"}</span><span>${r.s}</span></div>`;
}
function whyRows(P) {
  return matchWhy(P).map((r) => `<div class="h-factor"><span class="hf-ok ${r.ok ? "yes" : ""}">${r.ok ? "✓" : "○"}</span><span>${r.s}</span></div>`).join("");
}
function openPremium(src) {
  const t = tNow();
  const trio = ROOMMATES.slice(0, 3);
  openSheet(`
    <div class="pm-hero">
      <button class="h-x" data-x aria-label="Close"><svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      <div class="pm-fan">${trio.map((P, i) => `<span class="pm-mini" style="background:linear-gradient(150deg,${P.c1},${P.c2});--i:${i}"><b>${P.n.charAt(0)}</b></span>`).join("")}</div>
      <span class="pm-flag">${t.pmPrev}</span>
    </div>
    <div class="hbody pm-body">
      <div class="htitle big">${t.pmTitle}</div>
      <div class="hmeta">${t.pmSub}</div>
      <div class="pm-bens">
        <div class="pm-ben"><span class="pm-bico">↺</span><span><b>${t.pmB1t}</b><small>${t.pmB1s}</small></span></div>
        <div class="pm-ben"><span class="pm-bico">♥</span><span><b>${t.pmB2t}</b><small>${t.pmB2s}</small></span></div>
        <div class="pm-ben"><span class="pm-bico">★</span><span><b>${t.pmB3t}</b><small>${t.pmB3s}</small></span></div>
      </div>
      <div class="pm-plans">
        <button type="button" class="pm-plan on" data-pmplan="m"><span><b>${t.pmMName}</b><small>${t.pmPH} · ${t.pmMPer}</small></span></button>
        <button type="button" class="pm-plan" data-pmplan="y"><span><b>${t.pmYName}</b><small>${t.pmPH} · ${t.pmYPer}</small></span></button>
      </div>
      <p class="pm-terms">${t.pmTerms}</p>
      <button type="button" class="h-req full pm-go" data-pmgo>${t.pmGo}</button>
      <button type="button" class="w-link" data-pmtry>${t.pmTry}</button>
      <button type="button" class="w-link dim" data-pmlater>${t.pmLater}</button>
      <button type="button" class="w-link" data-pmfeat>${(profGet().featured ? t.pmFeatOn : t.pmFeat)}</button>
    </div>`);
}
document.getElementById("hd-undo")?.addEventListener("click", () => {
  if (!pmOn()) { tg?.HapticFeedback?.impactOccurred?.("light"); openPremium("undo"); return; }
  if (!lastPass) return;
  if (lastPass.kind === "feed") feedPassed.delete(lastPass.id);
  else { dPos = Math.max(0, dPos - 1); deckBusy = false; }
  lastPass = null;
  tg?.HapticFeedback?.notificationOccurred?.("success");
  toast(tNow().udDone, 1800);
  renderHousing();
});
document.getElementById("hd-super")?.addEventListener("click", () => {
  const topEl = deckEl?.querySelector(".hd-card.top");
  const id = topEl?.dataset.id;
  if (!id) return;
  skipReqToast = true;
  if (doSuperId(id)) deckFly(topEl, "like");
  else skipReqToast = false;
});

/* ---- Roommate register-first + fast/expert modes ---- */
let rmPhoto = "";
let rmAfterSave = false;
function rmGoResults() {
  dPos = 0;
  hState.stage = "results";
  renderHousing();
  setTimeout(() => document.getElementById("h-deckwrap")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
}
/* ---- Guided roommate preferences: who → where → budget → lifestyle → reveal ---- */
let prStep = 0;
let prShown = 0;
function scrollPrefsIntoView() {
  const el = document.getElementById("rm-prefs");
  if (!el || el.hidden) return;
  const r = el.getBoundingClientRect();
  const fits = r.height + 78 <= innerHeight;
  let dy = 0;
  if (fits) {
    if (Math.abs(r.top - 70) > 4) dy = r.top - 70;
  } else if (r.top < 70) {
    dy = r.top - 70;
  } else if (r.bottom > innerHeight) {
    dy = r.bottom - innerHeight;
  }
  if (dy) window.scrollBy({ top: dy, behavior: "smooth" });
}
function renderPrefs() {
  const wrap = document.getElementById("rm-prefs");
  if (!wrap) return;
  const show = hState.mode === "roommate" && hState.stage === "filter" && profComplete();
  wrap.hidden = !show;
  if (!show) return;
  const t = tNow();
  const l = langCode();
  const fit = (P) =>
    !isBlocked(P.id) &&
    (hState.gender === "any" || P.g === hState.gender) &&
    (hState.b === 0 || budgetOk(P.price)) &&
    (!hState.life.length || P.traits.some((k) => hState.life.includes(k)));
  const areaCount = (k) => ROOMMATES.filter((P) => fit(P) && (k === "all" || P.area === k)).length;
  const areaEl = document.getElementById("pr-area");
  const areaSig = l + "|" + Object.keys(DSSN).join(",") + "|" + hState.gender + "/" + hState.b + "/" + (hState.life || []).join(",");
  if (areaEl && areaEl.dataset.sig !== areaSig) {
    areaEl.dataset.sig = areaSig;
    const rows = [`<button type="button" class="pr-area" data-area="all"><span class="pr-pin"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.7"/><path d="M8.5 12h7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></span><span class="pr-area-t"><b>${t.prAnyArea || "Any area"}</b><i>${t.prAnyAreaS || "Show me everyone"}</i></span><span class="pr-ck"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>`];
    Object.keys(DSSN).forEach((k) => {
      const c = areaCount(k);
      const n = (c === 1 ? (t.rmq1 || "{n} roommate") : (t.rmqN || "{n} roommates")).replace("{n}", c);
      rows.push(`<button type="button" class="pr-area" data-area="${k}"><span class="pr-pin"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s-6.5-5.4-6.5-10.4A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.6C18.5 15.6 12 21 12 21Z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="10.5" r="2.2" stroke="currentColor" stroke-width="1.7"/></svg></span><span class="pr-area-t"><b>${DSSN[k]}</b><i>${n}</i></span><span class="pr-ck"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>`);
    });
    areaEl.innerHTML = rows.join("");
  }
  const lifeEl = document.getElementById("pr-life");
  const lifeSig = l + "|" + LIFE.join(",");
  if (lifeEl && lifeEl.dataset.sig !== lifeSig) {
    lifeEl.dataset.sig = lifeSig;
    lifeEl.innerHTML = LIFE.map((k) => `<button type="button" class="fchip${hState.life.includes(k) ? " active" : ""}" data-life="${k}">${lifeLab(k)}</button>`).join("");
  }
  wrap.querySelectorAll("#pr-gender .pr-card").forEach((x) => x.classList.toggle("on", x.dataset.g === hState.gender));
  wrap.querySelectorAll("#pr-area .pr-area").forEach((x) => x.classList.toggle("on", x.dataset.area === hState.d));
  wrap.querySelectorAll("#pr-budget .fchip").forEach((x) => x.classList.toggle("active", x.dataset.b === String(hState.b)));
  wrap.querySelectorAll("#pr-move .fchip").forEach((x) => x.classList.toggle("active", x.dataset.m === String(hState.move)));
  wrap.querySelectorAll("#pr-life .fchip").forEach((x) => x.classList.toggle("active", hState.life.includes(x.dataset.life)));
  document.querySelectorAll("#pr-prog i").forEach((el, i) => el.classList.toggle("on", i <= Math.min(3, prStep)));
  const changed = prStep !== prShown;
  wrap.querySelectorAll(".pr-step").forEach((el) => {
    const on = Number(el.dataset.pr) === prStep;
    el.hidden = !on;
    el.classList.toggle("pr-anim", on && changed);
  });
  prShown = prStep;
  const pool = deckPool();
  const cnt = document.getElementById("pr-count");
  if (cnt) cnt.textContent = pool.length;
  const readyS = document.getElementById("pr-ready-s");
  if (readyS) readyS.textContent = pool.length === 1 ? (t.prReadyS1 || t.prReadyS) : t.prReadyS;
  const stack = document.getElementById("pr-stack");
  if (stack) {
    stack.innerHTML = pool.slice(0, 3).map((P, i) => `<span class="rw-mini" style="background:linear-gradient(150deg,${P.c1},${P.c2});--i:${i}">${P.img ? `<img src="${P.img}" alt="" loading="lazy" onerror="this.remove()">` : ""}<b>${P.n.charAt(0)}</b><small>${P.n} · ${deckMatch(P)}%</small></span>`).join("");
    if (!pool.length) stack.innerHTML = `<p class="pr-none">${t.hdEmpty}</p>`;
  }
  const tags = document.getElementById("pr-tags");
  if (tags) {
    const gLab = { f: t.hFemale, m: t.hMale, any: t.hNoPref }[hState.gender] || t.hNoPref;
    const bits = [gLab, hState.d === "all" ? (t.prAnyArea || "Any area") : (DSSN[hState.d] || hState.d)];
    bits.push(hState.b === 0 ? t.fAny : fmtNum(Number(hState.b)) + " ₽");
    if (hState.move && hState.move !== "any") bits.push({ this: t.hThisMonth, next: t.hNextMonth }[hState.move] || "");
    hState.life.forEach((k) => bits.push(lifeLab(k)));
    tags.innerHTML = bits.map((x) => `<span class="pr-tag">${escHtml(String(x))}</span>`).join("");
  }
  const cta = wrap.querySelector("[data-prshow]");
  const alt = wrap.querySelector("[data-prreset]");
  if (cta) cta.hidden = !pool.length;
  if (alt) alt.hidden = !!pool.length;
}
document.getElementById("rm-prefs")?.addEventListener("click", (e) => {
  const t = tNow();
  const g = e.target.closest("[data-g]");
  if (g) {
    hState.gender = g.dataset.g; dPos = 0; prStep = 1;
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderHousing();
    scrollPrefsIntoView();
    return;
  }
  const a = e.target.closest("[data-area]");
  if (a) {
    hState.d = a.dataset.area; dPos = 0; prStep = 2;
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderHousing();
    scrollPrefsIntoView();
    return;
  }
  const b = e.target.closest("#pr-budget [data-b]");
  if (b) {
    hState.b = b.dataset.b === "0" ? 0 : b.dataset.b;
    dPos = 0;
    renderHousing();
    return;
  }
  const mv = e.target.closest("#pr-move [data-m]");
  if (mv) {
    hState.move = mv.dataset.m;
    document.querySelectorAll("#h-move .fchip").forEach((x) => x.classList.toggle("active", x.dataset.m === String(hState.move)));
    saveHF();
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderHousing();
    return;
  }
  const lf = e.target.closest("#pr-life [data-life]");
  if (lf) {
    const k = lf.dataset.life;
    hState.life = hState.life.includes(k) ? hState.life.filter((x) => x !== k) : [...hState.life, k];
    dPos = 0;
    renderHousing();
    return;
  }
  const nx = e.target.closest("[data-prnext]");
  if (nx) {
    prStep = Number(nx.dataset.prnext);
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderHousing();
    scrollPrefsIntoView();
    return;
  }
  const bk = e.target.closest("[data-prback]");
  if (bk) {
    prStep = Number(bk.dataset.prback);
    renderHousing();
    scrollPrefsIntoView();
    return;
  }
  const rs = e.target.closest("[data-prreset]");
  if (rs) {
    hState.gender = "any"; hState.d = "all"; hState.b = 0; hState.life = []; dPos = 0; prStep = 0;
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderHousing();
    scrollPrefsIntoView();
    return;
  }
  const sh = e.target.closest("[data-prshow]");
  if (sh) {
    if (!deckPool().length) return;
    tg?.HapticFeedback?.notificationOccurred?.("success");
    dPos = 0;
    hState.stage = "results";
    renderHousing();
    setTimeout(() => document.getElementById("h-deckwrap")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }
});

function renderRm() {
  const t = tNow();
  const done = profComplete(), p = profGet();
  const form = document.getElementById("rm-form"), doneEl = document.getElementById("rm-done");
  if (form) form.hidden = done;
  if (doneEl) {
    doneEl.hidden = !done;
    if (done) {
      const av = document.getElementById("rm-done-av");
      if (av) {
        av.innerHTML = p.photo ? `<img src="${p.photo}" alt="">` : escHtml(((p.name || "?").trim().charAt(0) || "?").toUpperCase());
        av.classList.toggle("feat", !!p.featured);
      }
      const nm = document.getElementById("rm-done-name");
      if (nm) nm.textContent = (p.name || "").trim();
      const sb = document.getElementById("rm-done-sub");
      if (sb) sb.textContent = (t.pfComp || "{n}%").replace("{n}", profPct());
    }
  }
  const img = document.getElementById("rm-photo-img");
  if (img) {
    const src = rmPhoto || p.photo || "";
    if (src) { img.src = src; img.hidden = false; }
    else img.hidden = true;
  }
  document.querySelectorAll("#rm-gender .seg-btn").forEach((x) => x.classList.toggle("active", x.dataset.rg === (p.gender || "any")));
  const gDraft = (typeof rmDraft === "function" ? (rmDraft() || {}).gender : "") || "";
  if (gDraft) document.querySelectorAll("#rm-gender .seg-btn").forEach((x) => x.classList.toggle("active", x.dataset.rg === gDraft));
  const mode = hState.rmode === "expert" ? "expert" : "fast";
  document.querySelectorAll("[data-rmode]").forEach((x) => x.classList.toggle("active", x.dataset.rmode === mode));
  const fast = document.getElementById("rm-fast"), exp = document.getElementById("rm-expert");
  if (fast) fast.hidden = mode !== "fast";
  if (exp) exp.hidden = mode !== "expert";
  document.querySelectorAll("#rm-fbudget .fchip").forEach((x) => x.classList.toggle("active", x.dataset.b === String(hState.b)));
  const see = document.getElementById("rm-see");
  if (see) see.textContent = deckPool().length + " · " + t.rgSee;
  document.querySelectorAll("#wz-budget .fchip").forEach((x) => x.classList.toggle("active", x.dataset.b === String(hState.b)));
  const wzLife = document.getElementById("wz-life");
  if (wzLife) wzLife.innerHTML = LIFE.map((k) => `<button type="button" class="fchip${hState.life.includes(k) ? " active" : ""}" data-wl="${k}">${lifeLab(k)}</button>`).join("");
  if (!rmPrefill) {
    rmPrefill = true;
    const src = { ...(profGet() || {}), ...rmDraft() };
    const nm = document.getElementById("rm-name"), ag = document.getElementById("rm-age");
    if (nm && !nm.value && src.name) nm.value = src.name;
    if (ag && !ag.value && src.age) ag.value = src.age;
    if (src.gender) document.querySelectorAll("#rm-gender .seg-btn").forEach((x) => x.classList.toggle("active", x.dataset.rg === src.gender));
    if (typeof src.step === "number") rmStep = Math.min(5, Math.max(0, src.step));
    if (src.photo && !rmPhoto) rmPhoto = src.photo;
  }
  document.querySelectorAll("#rw-prog i").forEach((el, i) => el.classList.toggle("on", i <= rmStep));
  document.querySelectorAll("#rm-form .rw-step").forEach((el) => { el.hidden = Number(el.dataset.wz) !== rmStep; });
  if (rmStep === 5) {
    const pv = document.getElementById("wz-prev");
    if (pv) {
      const nm = (document.getElementById("rm-name")?.value || "").trim() || "?";
      const ag = (document.getElementById("rm-age")?.value || "").replace(/\D/g, "");
      const g = document.querySelector("#rm-gender .seg-btn.active");
      const ph = rmPhoto || (profGet().photo || "");
      pv.innerHTML = `<span class="wz-av${profGet().featured ? " feat" : ""}">${ph ? `<img src="${ph}" alt="">` : escHtml(nm.charAt(0).toUpperCase())}</span><span class="wz-tx"><b>${escHtml(nm)}${ag ? ", " + ag : ""}</b><small>${g ? g.textContent : ""}</small></span>`;
    }
  }
}
document.getElementById("rm-photo")?.addEventListener("click", () => document.getElementById("rm-file")?.click());
document.getElementById("rm-file")?.addEventListener("change", async (e) => {
  const f = e.target.files && e.target.files[0];
  if (!f) return;
  const url = await photoToDataURL(f);
  if (url) { rmPhoto = url; saveRmDraft({ photo: url }); renderRm(); }
});
document.getElementById("rm-gender")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-rg]");
  if (!b) return;
  document.querySelectorAll("#rm-gender .seg-btn").forEach((x) => x.classList.toggle("active", x === b));
  saveRmDraft({ gender: b.dataset.rg });
});
document.querySelectorAll("[data-rmode]").forEach((b) => b.addEventListener("click", () => {
  hState.rmode = b.dataset.rmode;
  try { saveHF(); } catch (_) {}
  tg?.HapticFeedback?.impactOccurred?.("light");
  renderHousing();
}));
document.getElementById("rm-fbudget")?.addEventListener("click", (e) => {
  const c = e.target.closest("[data-b]");
  if (!c) return;
  document.querySelectorAll("#rm-fbudget .fchip").forEach((x) => x.classList.toggle("active", x === c));
  hState.b = c.dataset.b === "0" ? 0 : c.dataset.b;
  dPos = 0;
  renderHousing();
});
document.getElementById("rm-save")?.addEventListener("click", () => {
  const t = tNow();
  const name = (document.getElementById("rm-name")?.value || "").trim();
  if (!name) {
    document.getElementById("rm-name")?.focus();
    toast(t.pfNeed, 2000);
    return;
  }
  const age = (document.getElementById("rm-age")?.value || "").replace(/\D/g, "").slice(0, 3);
  const g = document.querySelector("#rm-gender .seg-btn.active")?.dataset.rg || "any";
  const cur = profGet();
  try {
    localStorage.setItem("helpfy_profile", JSON.stringify({
      name, age, gender: g, contact: cur.contact || "", budget: cur.budget || 0,
      life: cur.life || [], photo: rmPhoto || cur.photo || "", ts: Date.now()
    }));
    localStorage.setItem("helpfy_sub_room", "1");
  } catch (_) {}
  rmPhoto = "";
  tg?.HapticFeedback?.notificationOccurred?.("success");
  toast(t.pfSaved, 2200);
  renderHousing();
  renderAccChip();
  renderAccountContent();
  if (rmAfterSave) { rmAfterSave = false; rmGoResults(); }
});
document.getElementById("rm-edit")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  openMyProfile(false);
});
document.getElementById("wz-budget")?.addEventListener("click", (e) => {
  const c = e.target.closest("[data-b]");
  if (!c) return;
  document.querySelectorAll("#wz-budget .fchip").forEach((x) => x.classList.toggle("active", x === c));
  hState.b = c.dataset.b === "0" ? 0 : c.dataset.b;
  dPos = 0;
  renderHousing();
});
document.getElementById("wz-life")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-wl]");
  if (!b) return;
  const k = b.dataset.wl;
  hState.life = hState.life.includes(k) ? hState.life.filter((x) => x !== k) : [...hState.life, k];
  dPos = 0;
  renderHousing();
});
document.getElementById("rm-see")?.addEventListener("click", () => {
  if (!profComplete()) {
    rmAfterSave = true;
    toast(tNow().pfNeed, 2000);
    const reg = document.getElementById("rm-reg");
    reg?.scrollIntoView({ behavior: "smooth", block: "center" });
    reg?.classList.remove("flash");
    void reg?.offsetWidth;
    reg?.classList.add("flash");
    return;
  }
  tg?.HapticFeedback?.impactOccurred?.("light");
  rmGoResults();
});

/* ---- Roommate deck modes: swipe stack vs scroll feed ---- */
function deckMode() {
  try { return localStorage.getItem("helpfy_deck_mode") === "swipe" ? "swipe" : "scroll"; } catch (_) { return "scroll"; }
}
function setDeckMode(m) {
  try { localStorage.setItem("helpfy_deck_mode", m === "scroll" ? "scroll" : "swipe"); } catch (_) {}
}
const feedPassed = new Set();
let feedSig = "";
let feedSigIds = "";
function reduceMotion() {
  try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; }
}
function syncPagerDots(f, d) {
  const n = f.children.length;
  if (!n || d.children.length !== n) return;
  const box = f.getBoundingClientRect(), mid = box.left + box.width / 2;
  let best = 0, bd = Infinity;
  for (let i = 0; i < n; i++) {
    const r = f.children[i].getBoundingClientRect(), dist = Math.abs(r.left + r.width / 2 - mid);
    if (dist < bd) { bd = dist; best = i; }
  }
  [...d.children].forEach((el, i) => el.classList.toggle("on", i === best));
}
/* Cinematic carousel motion: side cards shrink toward 94% (scale prop composes with :active transform) */
function paintCarousel(f, dots) {
  if (!f) return;
  if (!reduceMotion() && f.scrollWidth > f.clientWidth + 4) {
    const box = f.getBoundingClientRect(), mid = box.left + box.width / 2;
    const kids = f.children;
    for (let i = 0; i < kids.length; i++) {
      const k = kids[i];
      if (!(k instanceof Element)) continue;
      const r = k.getBoundingClientRect();
      const dd = Math.min(1, Math.abs(r.left + r.width / 2 - mid) / (box.width / 2));
      k.style.scale = (1 - 0.06 * dd).toFixed(3);
    }
  }
  if (dots && !dots.hidden) syncPagerDots(f, dots);
}
function syncFeedDot() {
  const f = document.getElementById("hd-feed"), d = document.getElementById("hd-dots");
  if (!f || !d || d.hidden) return;
  syncPagerDots(f, d);
}
(function bindFeedPager() {
  const f = document.getElementById("hd-feed");
  const d = document.getElementById("hd-dots");
  let raf = 0;
  f?.addEventListener("scroll", () => {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; paintCarousel(f, d); });
  }, { passive: true });
  d?.addEventListener("click", (e) => {
    const i = [...e.currentTarget.children].indexOf(e.target);
    if (i < 0) return;
    tg?.HapticFeedback?.impactOccurred?.("light");
    f?.children[i]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  });
})();
(function initSvcCarousel() {
  const g = document.querySelector(".svc-grid");
  const dots = document.getElementById("svc-dots");
  if (!g) return;
  if (dots) dots.innerHTML = [...g.children].map((_, i) => `<i${i === 0 ? ' class="on"' : ""}></i>`).join("");
  if (!reduceMotion()) {
    g.classList.add("rise-in");
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting) { g.classList.add("inview"); io.disconnect(); }
    }), { threshold: 0.12 });
    io.observe(g);
  }
  let raf = 0;
  g.addEventListener("scroll", () => {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; paintCarousel(g, dots); });
  }, { passive: true });
  dots?.addEventListener("click", (e) => {
    const i = [...e.currentTarget.children].indexOf(e.target);
    if (i < 0 || !g.children[i]) return;
    tg?.HapticFeedback?.impactOccurred?.("light");
    g.children[i].scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  });
  requestAnimationFrame(() => paintCarousel(g, dots));
})();
function mateLoc(P, l) {
  const area = DSSN[P.area] || P.area;
  const role = P.role[l] || P.role.en;
  return P.metro && P.metro !== area ? `${role} · ${area} · ${P.metro}` : `${role} · ${area}`;
}
function feedCard(P) {
  const t = tNow(), l = langCode();
  const liked = deckReqs.includes(P.id);
  return `<article class="hf-card" data-id="${P.id}">
    <div class="hf-cover" style="background:linear-gradient(150deg,${P.c1},${P.c2})">
      ${P.img ? `<span class="hf-blur" style="background-image:url('${P.img}')"></span><img class="hf-photo full" src="${P.img}" alt="" loading="lazy" onerror="this.remove()"><span class="hf-scrim"></span>` : ""}
      <button type="button" class="hf-nav prev" data-fprev="${P.id}" aria-label="Previous"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button type="button" class="hd-ovf" data-ovf="${P.id}" aria-label="More"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg></button>
      <div class="ovf-menu" hidden><button type="button" data-rpblock="${P.id}">${t.rpBlock}</button><button type="button" data-rpreport="${P.id}">${t.rpReport}</button></div>
      <span class="hf-init">${P.n.charAt(0)}</span>
      <button type="button" class="hf-nav next" data-fnext="${P.id}" aria-label="Next"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <span class="hm-score"><b>${deckMatch(P)}%</b><span>${t.hMatchW}</span></span>
      ${liked ? `<span class="hd-ribbon">${superIds().includes(P.id) ? "★ " : ""}${t.hdRibbon}</span>` : ""}
    </div>
    <div class="hf-body">
      <div class="hf-name">${P.n}<b>${P.age}</b></div>
      <div class="hf-sub">${mateLoc(P, l)}</div>
      <p class="hf-bio">${P.bio[l] || P.bio.en}</p>
      <div class="htags">${P.traits.slice(0, 3).map((k) => `<span class="h-tag">${lifeLab(k)}</span>`).join("")}</div>
      ${whyLine(P)}
      <div class="hf-pricerow"><b>${fmtNum(P.price)} ₽<i>${t.hPerMonth}</i></b></div>
      <div class="hf-actions">
        <button type="button" class="hf-pass" data-fpass="${P.id}">${t.pfPass}</button>
        <button type="button" class="hf-super${popFx && popFx.id === P.id && popFx.kind === "super" ? " pop" : ""}" data-rfsuper="${P.id}" aria-label="Super like"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button>
        <button type="button" class="hf-like${liked ? " on" : ""}${popFx && popFx.id === P.id && popFx.kind === "like" ? " pop" : ""}" data-flike="${P.id}"${liked ? " disabled" : ""}>${liked ? t.reqed : `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20.5C7 16.4 3 12.8 3 9.2 3 6.4 5.2 4 8 4c1.6 0 3 .8 4 2 .9-1.2 2.4-2 4-2 2.8 0 5 2.4 5 5.2 0 3.6-4 7.2-9 11.3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span>${t.pfLike}</span>`}</button>
      </div>
    </div>
  </article>`;
}
document.getElementById("hd-mode")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-dm]");
  if (!b) return;
  setDeckMode(b.dataset.dm);
  tg?.HapticFeedback?.impactOccurred?.("light");
  renderHousing();
});
document.getElementById("screen-hamkhoonefy")?.addEventListener("click", (e) => {
  if (e.target.closest("[data-profopen]")) {
    tg?.HapticFeedback?.impactOccurred?.("light");
    openMyProfile(false);
    return;
  }
  const fl = e.target.closest("[data-flike]");
  if (fl && !fl.disabled) {
    if (gateProf("likeid", fl.dataset.flike)) return;
    doLikeId(fl.dataset.flike);
    return;
  }
  const fp = e.target.closest("[data-fpass]");
  if (fp) {
    feedPassed.add(fp.dataset.fpass);
    lastPass = { kind: "feed", id: fp.dataset.fpass };
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderHousing();
    return;
  }
  const fs = e.target.closest("[data-rfsuper]");
  if (fs) {
    if (doSuperId(fs.dataset.rfsuper)) renderHousing();
    return;
  }
  const fo = e.target.closest("[data-ovf]");
  if (fo) {
    const card = fo.closest(".hf-card");
    const menu = card?.querySelector(".ovf-menu");
    const wasHidden = menu?.hidden;
    document.querySelectorAll("#hd-feed .ovf-menu").forEach((m) => { m.hidden = true; });
    if (menu && wasHidden) menu.hidden = false;
    return;
  }
  const fb = e.target.closest("[data-rpblock]");
  if (fb) { blockRoommate(fb.dataset.rpblock, tNow().rpHidden); return; }
  const fr = e.target.closest("[data-rpreport]");
  if (fr) { blockRoommate(fr.dataset.rpreport, tNow().rpThanks); return; }
  const fn = e.target.closest("[data-fprev], [data-fnext]");
  if (fn) {
    const card = fn.closest(".hf-card");
    const sib = fn.hasAttribute("data-fprev") ? card?.previousElementSibling : card?.nextElementSibling;
    const go = sib && sib.classList && sib.classList.contains("hf-card") ? sib : card;
    tg?.HapticFeedback?.impactOccurred?.("light");
    go?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }
});

/* ---- Roommate swipe deck: choose your own roommate ---- */
let deckReqs = [];
try { deckReqs = JSON.parse(localStorage.getItem("helpfy_deck_reqs") || "[]"); } catch (_) {}
let dPos = 0;
let deckBusy = false;
function deckPool() {
  return ROOMMATES.filter((P) =>
    !isBlocked(P.id) &&
    (hState.gender === "any" || P.g === hState.gender) &&
    (hState.d === "all" || P.area === hState.d) &&
    (hState.b === 0 || budgetOk(P.price)) &&
    (!hState.life.length || P.traits.some((k) => hState.life.includes(k)))
  );
}
function deckMatch(P) {
  let s = 58;
  if (hState.gender === "any") s += 4; else if (P.g === hState.gender) s += 8;
  const ov = P.traits.filter((k) => hState.life.includes(k)).length;
  s += Math.min(20, ov * 5);
  if (hState.b === 0 || budgetOk(P.price)) s += 6;
  if (hState.d !== "all" && P.area === hState.d) s += 5;
  return Math.max(55, Math.min(97, s));
}
/* roommate photo-minimal cards: full-bleed scene, pin caption, heart */
function deckCard(P, first, reqd) {
  const t = tNow();
  const l = langCode();
  const area = DSSN[P.area] || P.area;
  const heart = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20.5C7 16.4 3 12.8 3 9.2 3 6.4 5.2 4 8 4c1.6 0 3 .8 4 2 .9-1.2 2.4-2 4-2 2.8 0 5 2.4 5 5.2 0 3.6-4 7.2-9 11.3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;
  return `<article class="hd-card${first ? " top" : ""}" data-id="${P.id}">
    <div class="hd-cover ph" style="background:radial-gradient(120% 90% at 78% 6%,rgba(255,255,255,.5),transparent 55%),radial-gradient(110% 70% at 50% 112%,rgba(0,0,0,.34),transparent 60%),linear-gradient(168deg,${P.c1},${P.c2})">
      <span class="hd-wm" aria-hidden="true">${P.n.charAt(0)}</span>
      ${P.img ? `<span class="hd-blur" style="background-image:url('${P.img}')"></span><img class="hd-photo full" src="${P.img}" alt="" loading="lazy" onerror="this.remove()"><span class="hd-scrim"></span>` : ""}
      <span class="hd-mt"><b>${deckMatch(P)}%</b><i>${t.hMatchW}</i></span>
      <button class="hd-ovf" data-ovf="${P.id}" aria-label="More"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg></button>
      <div class="ovf-menu" hidden><button type="button" data-rpblock="${P.id}">${t.rpBlock}</button><button type="button" data-rpreport="${P.id}">${t.rpReport}</button></div>
      <button class="hd-heart${reqd ? " on" : ""}" data-heart="${P.id}" aria-label="Like">${heart}</button>
      <span class="hd-st hd-like-s">${t.hdLike}</span>
      <span class="hd-st hd-pass-s">${t.hdPass}</span>
      ${reqd ? `<span class="hd-ribbon">${superIds().includes(P.id) ? "★ " : ""}${t.hdRibbon}</span>` : ""}
      <div class="hd-who">
        <div class="hd-name">${P.n}<b>${P.age}</b></div>
        <div class="hd-cap"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21s-6.5-5.4-6.5-10.4A6.5 6.5 0 0 1 12 4a6.5 6.5 0 0 1 6.5 6.6C18.5 15.6 12 21 12 21Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="10.5" r="2.3" stroke="currentColor" stroke-width="2"/></svg><span>${P.role[l] || P.role.en} · ${DSSN[P.area] || P.area}</span></div>
      </div>
    </div>
    <div class="hd-cap2">
      <div class="hd-caprow"><b>${fmtNum(P.price)} ₽<i>${t.hPerMonth}</i></b>${P.metro !== area ? `<span>${P.metro}</span>` : ""}</div>
      <div class="htags mini">${P.traits.slice(0, 2).map((k) => `<span class="h-tag">${lifeLab(k)}</span>`).join("")}</div>
      ${whyLine(P)}
    </div>
  </article>`;
}
function renderDeck() {
  const dk = document.getElementById("hd-deck");
  const emptyEl = document.getElementById("hd-empty");
  const emptyT = document.getElementById("hd-empty-t");
  const emptyS = document.getElementById("hd-empty-s");
  const replay = document.getElementById("hd-replay");
  const ctrl = document.getElementById("hd-ctrl");
  const restEl = document.getElementById("hd-rest");
  if (!dk) return;
  const t = tNow();
  const pool = deckPool();
  if (dPos > pool.length) dPos = pool.length;
  const left = pool.length - dPos;
  deckBusy = false;
  dk.innerHTML = left > 0 ? pool.slice(dPos, dPos + 3).map((P, i) => deckCard(P, i === 0, deckReqs.includes(P.id))).join("") : "";
  if (emptyEl) emptyEl.hidden = left > 0;
  const mode = deckMode();
  const deckWrap = document.getElementById("h-deckwrap");
  const feedEl = document.getElementById("hd-feed");
  const hint = deckWrap ? deckWrap.querySelector(".hd-hint") : null;
  document.querySelectorAll("#hd-mode [data-dm]").forEach((b) => b.classList.toggle("active", b.dataset.dm === mode));
  const unl = document.getElementById("hd-undo");
  if (unl) {
    unl.classList.toggle("locked", !pmOn());
    const lk = unl.querySelector(".hd-lock");
    if (lk) lk.hidden = pmOn();
  }
  const inFeed = mode === "scroll";
  if (dk) dk.hidden = inFeed;
  if (feedEl) feedEl.hidden = !inFeed;
  if (ctrl) ctrl.hidden = inFeed ? true : left === 0;
  if (hint) hint.hidden = inFeed;
  const sig = hState.gender + "|" + hState.b + "|" + (hState.life || []).join(",");
  if (sig !== feedSig) { feedSig = sig; feedPassed.clear(); }
  const dots = document.getElementById("hd-dots");
  if (inFeed && feedEl) {
    const vis = pool.filter((P) => !feedPassed.has(P.id) && !isBlocked(P.id));
    const ids = vis.map((P) => P.id).join(",");
    const keep = ids === feedSigIds;
    const sx = feedEl.scrollLeft;
    feedSigIds = ids;
    feedEl.innerHTML = vis.map(feedCard).join("");
    if (keep && sx) feedEl.scrollLeft = sx;
    if (dots) {
      dots.hidden = vis.length < 2;
      dots.innerHTML = vis.map((_, i) => `<i${i === 0 ? ' class="on"' : ""}></i>`).join("");
      requestAnimationFrame(() => paintCarousel(feedEl, dots));
    }
    if (pool.length && !vis.length) {
      if (emptyT) emptyT.textContent = t.hdSeenT;
      if (emptyS) { emptyS.hidden = false; emptyS.textContent = (t.hdReqN || "{n}").replace("{n}", deckReqs.length); }
      if (emptyEl) emptyEl.hidden = false;
    }
  } else if (dots) dots.hidden = true;
  if (ctrl) ctrl.hidden = inFeed ? true : left === 0;
  if (restEl) restEl.textContent = (t.hdLeft || "{n}").replace("{n}", Math.max(0, left));
  if (left <= 0) {
    if (!pool.length) {
      if (emptyT) emptyT.textContent = t.hdEmpty;
      if (emptyS) { emptyS.hidden = false; emptyS.textContent = t.hdWiden || ""; }
      if (replay) replay.hidden = true;
    } else {
      if (emptyT) emptyT.textContent = t.hdSeenT;
      if (emptyS) { emptyS.hidden = false; emptyS.textContent = (t.hdReqN || "{n}").replace("{n}", deckReqs.length); }
      if (replay) replay.hidden = false;
    }
  }
}
function deckFly(el, dir) {
  if (!el || deckBusy) return;
  deckBusy = true;
  tg?.HapticFeedback?.impactOccurred?.(dir === "like" ? "medium" : "light");
  el.classList.remove("dragging");
  void el.offsetWidth;
  el.classList.add("fly", dir === "like" ? "fly-r" : "fly-l");
  const st = dir === "like" ? el.querySelector(".hd-like-s") : el.querySelector(".hd-pass-s");
  if (st) st.classList.add("show");
  setTimeout(() => advanceDeck(dir), 300);
}
function advanceDeck(dir) {
  const pool = deckPool();
  const P = pool[dPos];
  if (P && dir === "like") {
    if (deckReqs.includes(P.id)) {
      if (!skipReqToast) toast(tNow().reqed, 2000);
      skipReqToast = false;
    } else {
      if (!bumpLike()) { deckBusy = false; renderDeck(); return; }
      deckReqs.push(P.id);
      try { localStorage.setItem("helpfy_deck_reqs", JSON.stringify(deckReqs)); } catch (_) {}
      tg?.HapticFeedback?.notificationOccurred?.("success");
      toast(tNow().reqSent.replace("{n}", P.n), 2200);
      dPos++;
      renderDeck();
      maybeMatchSheet(P);
      return;
    }
  }
  if (dir === "pass") lastPass = { kind: "deck" };
  dPos++;
  deckBusy = false;
  renderDeck();
}
/* after a roommate yes: offer homes that fit you both (only if any exist) */
function compatHomes(P) {
  return LISTINGS.filter((L) => L.price <= P.price * 2);
}
function maybeMatchSheet(P) {
  const t = tNow();
  const n = compatHomes(P).length;
  toast(t.reqSent.replace("{n}", P.n), 2200);
  if (!n) return;
  openSheet(`
    <div class="hcover big" style="background:linear-gradient(135deg,${P.c1},${P.c2})">
      <button class="h-x" data-x aria-label="Close"><svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      <span class="hd-av xl">${P.n.charAt(0)}</span>
      <span class="hd-mt big"><b>${deckMatch(P)}%</b><i>${t.hMatchW}</i></span>
    </div>
    <div class="hbody">
      <div class="hd-name">${t.mTitle}</div>
      <div class="hd-meta">${t.mSub.replace("{n}", n)}</div>
      <div class="hactions">
        <button class="h-req" data-match-yes="${P.id}">${t.mYes}</button>
        <button class="h-req ghost" data-match-no>${t.mNo}</button>
      </div>
    </div>`);
}
function applyMatchHomes(pid) {
  const P = ROOMMATES.find((x) => x.id === pid);
  closeSheet();
  if (P) {
    const need = P.price * 2;
    const pick = ["20000", "35000", "50000"].find((v) => Number(v) >= need);
    hState.b = pick === undefined ? 0 : pick;
    document.querySelectorAll("#h-budget .fchip").forEach((x) => x.classList.toggle("active", x.dataset.b === String(hState.b)));
  }
  hState.mode = "home";
  hState.stage = "results";
  renderHousing();
  setTimeout(() => document.getElementById("h-find-list")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
}
const deckEl = document.getElementById("hd-deck");
let dDrag = null;
let deckTapOk = true;
deckEl?.addEventListener("pointerdown", (e) => {
  if (deckBusy) return;
  const top = deckEl.querySelector(".hd-card.top");
  if (!top) return;
  dDrag = { el: top, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
  top.classList.add("dragging");
  try { top.setPointerCapture(e.pointerId); } catch (_) {}
});
deckEl?.addEventListener("pointermove", (e) => {
  if (!dDrag) return;
  dDrag.dx = e.clientX - dDrag.x;
  dDrag.dy = e.clientY - dDrag.y;
  dDrag.el.style.transform = `translate(${dDrag.dx}px, ${dDrag.dy * 0.35}px) rotate(${dDrag.dx / 16}deg)`;
  dDrag.el.querySelector(".hd-like-s")?.classList.toggle("show", dDrag.dx > 28);
  dDrag.el.querySelector(".hd-pass-s")?.classList.toggle("show", dDrag.dx < -28);
});
const deckEnd = () => {
  if (!dDrag) return;
  const { el, dx, dy } = dDrag;
  dDrag = null;
  deckTapOk = Math.abs(dx) < 10 && Math.abs(dy) < 10;
  if (dx > 90) deckFly(el, "like");
  else if (dx < -90) deckFly(el, "pass");
  else {
    el.classList.remove("dragging");
    el.style.transform = "";
    el.querySelector(".hd-like-s")?.classList.remove("show");
    el.querySelector(".hd-pass-s")?.classList.remove("show");
  }
};
deckEl?.addEventListener("pointerup", deckEnd);
deckEl?.addEventListener("pointercancel", deckEnd);
deckEl?.addEventListener("click", (e) => {
  if (!deckTapOk) { deckTapOk = true; return; }
  const ovf = e.target.closest("[data-ovf]");
  if (ovf) {
    const card = ovf.closest(".hd-card");
    const menu = card?.querySelector(".ovf-menu");
    const wasHidden = menu?.hidden;
    deckEl?.querySelectorAll(".ovf-menu").forEach((m) => { m.hidden = true; });
    if (menu && wasHidden) menu.hidden = false;
    return;
  }
  const rpb = e.target.closest("[data-rpblock]");
  if (rpb) { blockRoommate(rpb.dataset.rpblock, tNow().rpHidden); return; }
  const rpr = e.target.closest("[data-rpreport]");
  if (rpr) { blockRoommate(rpr.dataset.rpreport, tNow().rpThanks); return; }
  if (e.target.closest("[data-heart]")) {
    if (gateProf("liketop")) return;
    deckFly(deckEl?.querySelector(".hd-card.top"), "like");
    return;
  }
  const card = e.target.closest(".hd-card");
  if (card) { tg?.HapticFeedback?.impactOccurred?.("light"); openMateSheet(card.dataset.id); }
});
document.getElementById("hd-pass")?.addEventListener("click", () => deckFly(deckEl?.querySelector(".hd-card.top"), "pass"));
document.getElementById("hd-like")?.addEventListener("click", () => { if (gateProf("liketop")) return; deckFly(deckEl?.querySelector(".hd-card.top"), "like"); });
document.getElementById("hd-reset")?.addEventListener("click", () => {
  hState.stage = "filter";
  renderHousing();
  setTimeout(() => document.getElementById("h-room-filter")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
});
document.getElementById("hd-replay")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  dPos = 0;
  feedPassed.clear();
  renderHousing();
  setTimeout(() => document.getElementById("hd-deck")?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
});
function openMateSheet(id) {
  const t = tNow();
  const P = ROOMMATES.find((x) => x.id === id);
  if (!P || isBlocked(id)) return;
  const l = langCode();
  const reqd = deckReqs.includes(P.id);
  const area = DSSN[P.area] || P.area;
  const metroBit = P.metro && P.metro !== area ? ` · ${P.metro}` : "";
  const lngs = (P.lng || []).map((c) => (LNM[l] || LNM.en)[c] || c).join(", ");
  openSheet(`
    <div class="hcover big mate-hero" style="background:linear-gradient(135deg,${P.c1},${P.c2})">
      ${P.img ? `<span class="mate-blur" style="background-image:url('${P.img}')"></span><img class="mate-photo full" src="${P.img}" alt="" loading="lazy" onerror="this.remove()"><span class="hd-scrim"></span>` : ""}
      <button class="h-x" data-x aria-label="Close"><svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
      <span class="hd-av xl">${P.n.charAt(0)}</span>
      <span class="hd-mt big"><b>${deckMatch(P)}%</b><i>${t.hMatchW}</i></span>
    </div>
    <div class="hbody">
      <div class="hd-name">${P.n}<b>${P.age}</b></div>
      <div class="hd-meta">${P.role[l] || P.role.en} · ${area} · Moscow${metroBit}</div>
      <div class="hd-meta2">${t.hdBudget}: ${fmtNum(P.price)} ₽ <small>/mo</small></div>
      <div class="htags">${P.traits.map((k) => `<span class="h-tag">${lifeLab(k)}</span>`).join("")}</div>
      <p class="hd-bio">${P.bio[l] || P.bio.en}</p>
      <div class="h-factors box">${whyRows(P)}</div>
      <div class="hd-foot"><span class="hd-lng">${lngs}</span></div>
      <div class="hactions">
        <button class="h-req ${reqd ? "on" : ""}" data-rmreq="${P.id}">${reqd ? t.reqed : t.reqBtn}</button>
        <button class="h-sup" data-rmsuper="${P.id}" aria-label="Super like"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2L12 3Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></button>
        <button class="h-req ghost" data-chat="${P.n}">${t.hContact}</button>
      </div>
      <div class="rp-row"><button type="button" data-rpreport="${P.id}">${t.rpReport}</button><span>·</span><button type="button" data-rpblock="${P.id}">${t.rpBlock}</button></div>
    </div>`);
}
/* ---- Visa wizard ---- */
const VDATA = {
  student: {
    t: { en: "Student visa", ru: "Студенческая", fa: "دانشجویی" },
    s: { en: "University track · ~7–10 days", ru: "Для учёбы · ≈7–10 дней", fa: "مسیر دانشگاهی · حدود ۷–۱۰ روز" },
    g: "#4f8df0",
    steps: { en: ["Invitation letter", "Documents check", "Appointment", "Timeline"], ru: ["Приглашение", "Документы", "Запись", "Сроки"], fa: ["دعوت‌نامه", "چک‌لیست مدارک", "نوبت", "زمان‌بندی"] },
    docs: { en: ["Passport (6+ months)", "Invitation letter (we file)", "Fee receipt", "Application form"], ru: ["Паспорт (6+ мес.)", "Приглашение (подаём мы)", "Квитанция оплаты", "Анкета"], fa: ["گذرنامه (۶ ماه+)", "دعوت‌نامه (ما انجام می‌دهیم)", "رسید هزینه", "فرم درخواست"] }
  },
  tourist: {
    t: { en: "Tourist visa", ru: "Туристическая", fa: "توریستی" },
    s: { en: "Vacation track · up to 30 days", ru: "Для поездок · до 30 дней", fa: "مسیر گردشگری · تا ۳۰ روز" },
    g: "#1fb35c",
    steps: { en: ["Tour package", "Documents check", "Appointment", "Timeline"], ru: ["Тур-пакет", "Документы", "Запись", "Сроки"], fa: ["بسته تور", "چک‌لیست مدارک", "نوبت", "زمان‌بندی"] },
    docs: { en: ["Passport (6+ months)", "Tourist voucher", "Insurance policy", "Application form"], ru: ["Паспорт (6+ мес.)", "Туристический ваучер", "Страховка", "Анкета"], fa: ["گذرنامه (۶ ماه+)", "ووچر توریستی", "بیمه‌نامه", "فرم درخواست"] }
  },
  work: {
    t: { en: "Work visa", ru: "Рабочая", fa: "کاری" },
    s: { en: "Employment track · residence", ru: "Для работы · вид на жительство", fa: "مسیر کاری · اقامت" },
    g: "#7048e8",
    steps: { en: ["Work permit draft", "Documents check", "Appointment", "Residence"], ru: ["Разрешение на работу", "Документы", "Запись", "ВНЖ"], fa: ["مجوز کار", "چک‌لیست مدارک", "نوبت", "اقامت"] },
    docs: { en: ["Passport (6+ months)", "Work permit draft", "Employer support letter", "Medical certificate"], ru: ["Паспорт (6+ мес.)", "Проект разрешения", "Письмо работодателя", "Мед. справка"], fa: ["گذرنامه (۶ ماه+)", "پیش‌نویس مجوز کار", "نامه کارفرما", "گواهی پزشکی"] }
  }
};
let vState = { track: null, step: 0, docs: [false, false, false, false], submitted: false };
try {
  const savedV = JSON.parse(localStorage.getItem("helpfy_visa") || "null");
  if (savedV && VDATA[savedV.track]) vState = savedV;
} catch (_) {}
const vTracksEl = document.getElementById("v-tracks");
const vPanelEl = document.getElementById("v-panel");
const vTrackNameEl = document.getElementById("v-track-name");
const vProgEl = document.getElementById("v-prog-bar");
const vStepsEl = document.getElementById("v-steps");
const vDocsEl = document.getElementById("v-docs");
const vSubmitBtn = document.getElementById("v-submit");
const vStatusEl = document.getElementById("v-status");

function saveVisa() {
  try { localStorage.setItem("helpfy_visa", JSON.stringify(vState)); } catch (_) {}
}
function renderVTracks() {
  if (!vTracksEl) return;
  const t = tNow();
  const code = langCode();
  vTracksEl.innerHTML = Object.keys(VDATA).map((k) => {
    const D = VDATA[k];
    return `<button class="vtrack ${vState.track === k ? "active" : ""}" data-t="${k}">
      <span class="v-dot" style="background:${D.g}"></span><b>${D.t[code] || D.t.en}</b><span>${D.s[code] || D.s.en}</span>
    </button>`;
  }).join("");
}
function renderVPanel() {
  if (!vPanelEl) return;
  const D = vState.track ? VDATA[vState.track] : null;
  if (!D || (!quiz.done && !vState.submitted)) { vPanelEl.hidden = true; return; }
  vPanelEl.hidden = false;
  const t = tNow();
  const code = langCode();
  vTrackNameEl.textContent = D.t[code] || D.t.en;
  const docs = D.docs[code] || D.docs.en;
  const checked = vState.docs.filter(Boolean).length;
  if (vState.submitted) {
    vDocsEl.innerHTML = `
      <div class="vtl-mini">
        <div class="vtl-row done"><span>●</span><b>${t.appTl1}</b></div>
        <div class="vtl-row cur"><span>●</span><b>${t.vProc}</b></div>
        <div class="vtl-row"><span>○</span><b>${t.hmVReady}</b></div>
      </div>
      <p class="v-note">${t.vNotify}</p>
      <button class="h-view" id="v-showdocs">${t.vViewDocs}</button>
      <div class="v-docs" id="v-docs-list" hidden>${docs.map((d) => `<div class="vdoc done"><span>${d}</span></div>`).join("")}</div>`;
    const sh = document.getElementById("v-showdocs");
    sh?.addEventListener("click", () => {
      const l = document.getElementById("v-docs-list");
      if (l) l.hidden = !l.hidden;
    });
  } else {
    vDocsEl.innerHTML = docs.map((d, i) => `
      <div class="adoc ${vState.docs[i] ? "done" : missV(i) ? "waived" : ""}">
        <div class="adoc-top">
          <label class="vdoc ${vState.docs[i] ? "done" : ""}"><input type="checkbox" data-di="${i}" ${vState.docs[i] ? "checked" : ""}/><span>${d}</span></label>
        </div>
        ${docFoot("v" + i, missV(i))}
      </div>`).join("");
  }
  vSubmitBtn.hidden = vState.submitted;
  vSubmitBtn.disabled = !(docs.every((_, i) => vState.docs[i] || missV(i)));
  renderHomeVisa();
}
/* ---- Visa quiz: card, tap, card, tap, result ---- */
let quiz = { step: "start", track: null, uni: null, invited: null, passport: null, applied: null, log: [], done: false };
try {
  const q = JSON.parse(localStorage.getItem("helpfy_quiz") || "null");
  if (q && typeof q === "object") quiz = Object.assign(quiz, q);
} catch (_) {}
function saveQuiz() { try { localStorage.setItem("helpfy_quiz", JSON.stringify(quiz)); } catch (_) {} }
const Q_ICONS = {
  study: '<path d="M12 4L2.5 9 12 14l9.5-5L12 4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M6.5 11.5V16c0 1.5 2.5 3 5.5 3s5.5-1.5 5.5-3v-4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  travel: '<path d="M10 3.5L3 11l7.5-.5M10 3.5L13 11l8.5-.5M10 3.5V2M4 20h16M6.5 20L9 14m6.5 6L15 14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  work: '<rect x="3" y="7" width="18" height="13" rx="2.5" stroke="currentColor" stroke-width="1.8"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
};
function quizDots(n, total) {
  let s = "";
  for (let i = 0; i < total; i++) s += `<span class="${i < n ? "on" : ""}"></span>`;
  return `<div class="qdots" aria-hidden="true">${s}</div>`;
}
function quizNext() {
  if (quiz.track === "student" && !quiz.uni) return "uni";
  if (quiz.track === "student" && quiz.uni && !quiz.invited) return "inv";
  if (!quiz.passport) return "pass";
  if (!quiz.applied) return "apply";
  return "done";
}
function renderQuiz() {
  const wrap = document.getElementById("visa-quiz");
  if (!wrap) return;
  const t = tNow();
  const dots = (n, total) => quizDots(n, total);
  if (!quiz.done) {
    const s = quiz.step;
    if (s === "start") {
      wrap.innerHTML = `
        <div class="qstart">
          <span class="qflag">RU</span>
          <h1>${t.vqStartT}</h1>
          <p>${t.vqStartS}</p>
          <button class="btn btn-dark w-cta" data-q="go">${t.vqStart}</button>
        </div>
        <h2 class="h-sec" style="margin-top:20px">${t.vqWhy}</h2>
        <div class="h-modes col1" id="q-start-tracks">
          <button class="h-mode qbig" data-q="study"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${Q_ICONS.study}</svg><span class="h-mode-txt"><b>${t.vqStudy}</b><span>${t.vqStudyS}</span></span></button>
          <button class="h-mode qbig" data-q="travel"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${Q_ICONS.travel}</svg><span class="h-mode-txt"><b>${t.vqTravel}</b><span>${t.vqTravelS}</span></span></button>
          <button class="h-mode qbig" data-q="work"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${Q_ICONS.work}</svg><span class="h-mode-txt"><b>${t.vqWork}</b><span>${t.vqWorkS}</span></span></button>
        </div>`;
    } else if (s === "why") {
      wrap.innerHTML = `
        ${dots(0, 3)}
        <h2 class="h-sec" style="margin-top:10px">${t.vqWhy}</h2>
        <div class="h-modes col1" id="q-why">
          <button class="h-mode qbig" data-q="study"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${Q_ICONS.study}</svg><span class="h-mode-txt"><b>${t.vqStudy}</b><span>${t.vqStudyS}</span></span></button>
          <button class="h-mode qbig" data-q="travel"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${Q_ICONS.travel}</svg><span class="h-mode-txt"><b>${t.vqTravel}</b><span>${t.vqTravelS}</span></span></button>
          <button class="h-mode qbig" data-q="work"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${Q_ICONS.work}</svg><span class="h-mode-txt"><b>${t.vqWork}</b><span>${t.vqWorkS}</span></span></button>
        </div>`;
    } else if (s === "uni") {
      wrap.innerHTML = `
        ${dots(1, 3)}
        <h2 class="h-sec" style="margin-top:10px">${t.vqUni}</h2>
        <div class="qyn">
          <button class="qyn-yes" data-q="uni-yes"><b>✓ ${t.vqYes}</b><span>${t.vqYesHave}</span></button>
          <button class="qyn-no" data-q="uni-no"><b>${t.vqNo}</b><span>${t.vqNoHelp}</span></button>
        </div>`;
    } else if (s === "unipick") {
      const rows = UNIS.map((U) => ({ U, sc: uniScore(U) })).sort((a, b) => b.sc - a.sc);
      wrap.innerHTML = `
        ${dots(1, 3)}
        <h2 class="h-sec" style="margin-top:10px">${t.vqPickUni}</h2>
        <div class="wlist">${rows.map(({ U, sc }) => `
          <button class="wcity" data-qpick="${U.id}">
            <span class="wcity-b" style="background:linear-gradient(135deg,${U.c1},${U.c2})">${U.name.charAt(0)}</span>
            <span class="wprog-t"><b>${U.name}</b><span>${cityLab(U.city)} · ${sc}%</span></span>
            <span class="w-arrow">›</span>
          </button>`).join("")}</div>`;
    } else if (s === "inv") {
      wrap.innerHTML = `
        ${dots(2, 4)}
        <h2 class="h-sec" style="margin-top:10px">${t.vqInv}</h2>
        <div class="qyn">
          <button class="qyn-yes" data-q="inv-yes"><b>✓ ${t.vqYes}</b><span>${t.vqYesHaveIt}</span></button>
          <button class="qyn-no" data-q="inv-no"><b>${t.vqNo}</b><span>${t.vqNoNeed}</span></button>
        </div>`;
    } else if (s === "passport") {
      wrap.innerHTML = `
        ${dots(quiz.track === "student" ? 3 : 1, quiz.track === "student" ? 5 : 3)}
        <h2 class="h-sec" style="margin-top:10px">${t.vqPass}</h2>
        <div class="qyn">
          <button class="qyn-yes" data-q="pass-yes"><b>✓ ${t.vqYes}</b><span>${t.vqYesPass}</span></button>
          <button class="qyn-no" data-q="pass-no"><b>${t.vqNo}</b><span>${t.vqNoPass}</span></button>
        </div>`;
    } else if (s === "applied") {
      wrap.innerHTML = `
        ${dots(quiz.track === "student" ? 4 : 2, quiz.track === "student" ? 5 : 3)}
        <h2 class="h-sec" style="margin-top:10px">${t.vqApplied}</h2>
        <div class="qyn">
          <button class="qyn-yes" data-q="app-yes"><b>✓ ${t.vqYes}</b><span>${t.vqYesApp}</span></button>
          <button class="qyn-no" data-q="app-no"><b>${t.vqNo}</b><span>${t.vqNoApp}</span></button>
        </div>`;
    }
    return;
  }
  const nx = quizNext();
  const D = quiz.track ? VDATA[quiz.track] : null;
  const tname = D ? (D.t[langCode()] || D.t.en) : "";
  const remaining = ["uni", "inv", "pass", "apply"].filter((k) =>
    k === "uni" ? quiz.track === "student" && !quiz.uni :
    k === "inv" ? quiz.track === "student" && quiz.uni && !quiz.invited :
    k === "pass" ? !quiz.passport : !quiz.applied).length;
  const status = nx === "done" ? t.vqDone : remaining <= 1 ? t.vqAlmost : t.vqStart2;
  const nxT = { uni: t.vqNextUni, inv: t.vqNextInv, pass: t.vqNextPass, apply: t.vqNextApply, done: t.vqNextDone }[nx];
  wrap.innerHTML = `
    <div class="qres">
      <span class="w-eyebrow">${t.vqNext}</span>
      <h1>${tname}</h1>
      <p>${status}</p>
      <div class="qnext">
        <span class="w-eyebrow">${t.vqGoNext}</span>
        <b>${nxT}</b>
        <span>${t.vqGuide}</span>
      </div>
      <button class="btn btn-dark w-cta" data-q="continue">${t.vqContinue}</button>
      <button class="w-link" data-q="retake">${t.vqRetake}</button>
    </div>`;
}
function quizTo(step) {
  quiz.step = step;
  quiz.log.push(step);
  saveQuiz();
  renderQuiz();
  document.getElementById("visa-quiz")?.scrollIntoView({ behavior: "smooth", block: "start" });
}
function quizFinish() {
  quiz.done = true;
  saveQuiz();
  renderQuiz();
  renderVPanel();
}
document.getElementById("visa-quiz")?.addEventListener("click", (e) => {
  const w = e.target.closest("#q-why [data-q], #q-start-tracks [data-q]");
  if (w) {
    const k = w.dataset.q;
    quiz.track = k === "study" ? "student" : k === "travel" ? "tourist" : "work";
    vState = { track: quiz.track, step: 0, docs: [false, false, false, false], submitted: false };
    saveVisa();
    tg?.HapticFeedback?.impactOccurred?.("medium");
    w.classList.add("tapped");
    setTimeout(() => quizTo(quiz.track === "student" ? "uni" : "passport"), 200);
    return;
  }
  const yn = e.target.closest(".qyn [data-q]");
  if (yn) {
    const k = yn.dataset.q;
    tg?.HapticFeedback?.impactOccurred?.("medium");
    yn.classList.add("tapped");
    setTimeout(() => {
      if (k === "uni-yes") { quiz.uni = "yes"; quizTo("inv"); }
      else if (k === "uni-no") quizTo("unipick");
      else if (k === "inv-yes") { quiz.invited = true; if (aState.uni) { aState.invited = true; saveAdm(); } quizTo("passport"); }
      else if (k === "inv-no") { quiz.invited = false; quizTo("passport"); }
      else if (k === "pass-yes") { quiz.passport = true; quizTo("applied"); }
      else if (k === "pass-no") { quiz.passport = false; quizTo("applied"); }
      else if (k === "app-yes") { quiz.applied = true; vState.submitted = true; saveVisa(); quizFinish(); }
      else if (k === "app-no") { quiz.applied = false; quizFinish(); }
    }, 200);
    return;
  }
  const pk = e.target.closest("[data-qpick]");
  if (pk) {
    const U = UNIS.find((x) => x.id === pk.dataset.qpick);
    if (!U) return;
    aState = { uni: U.id, docs: [false, false, false, false, false, false], submitted: false, accepted: false, invited: false, dismissed: false };
    saveAdm();
    quiz.uni = U.id;
    quiz.invited = false;
    tg?.HapticFeedback?.notificationOccurred?.("success");
    pk.classList.add("tapped");
    setTimeout(() => quizTo("passport"), 200);
    return;
  }
  const b = e.target.closest("[data-q]");
  if (b) {
    const k = b.dataset.q;
    tg?.HapticFeedback?.impactOccurred?.("light");
    b.classList.add("tapped");
    setTimeout(() => {
      if (k === "go") quizTo("why");
      else if (k === "retake") {
        quiz = { step: "start", track: null, uni: null, invited: null, passport: null, applied: null, log: [], done: false };
        saveQuiz();
        renderQuiz();
      } else if (k === "continue") quizContinue();
    }, 200);
  }
});
function quizContinue() {
  const nx = quizNext();

  if (nx === "uni") { quizTo("unipick"); }
  else if (nx === "inv") {
    if (quiz.uni) quizTo("inv");
    else quizTo("unipick");
  }
  else if (nx === "done") go("housing");
  else {
    renderVPanel();
    setTimeout(() => document.getElementById("v-panel")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  }
}
/* ---- Visafy gate: visa assistance vs tourism ---- */
let vMode = null;
try { vMode = localStorage.getItem("helpfy_vmode") || null; } catch (_) {}
let vAuto = true;
const VTOUR = [
  { k: "moscow", c1: "#7db9ec", c2: "#2f6fed", d: { en: "The capital — museums, metro palaces, city life.", ru: "Столица — музеи, дворцы метро, городская жизнь.", fa: "پایتخت — موزه‌ها، کاخ‌های مترو، زندگی شهری." } },
  { k: "spb", c1: "#8f7ae0", c2: "#5b46c9", d: { en: "Cultural capital — canals, white nights, the Hermitage.", ru: "Культурная столица — каналы, белые ночи, Эрмитаж.", fa: "پایتخت فرهنگی — کانال‌ها، شب‌های سفید، ارمیتاژ." } },
  { k: "kazan", c1: "#1fb35c", c2: "#0e7a3d", d: { en: "Kremlin on the Volga — Tatar heritage and old town.", ru: "Кремль на Волге — татарское наследие и старый город.", fa: "کرملین روی ولگا — میراث تاتار و شهر قدیم." } },
  { k: "novosibirsk", c1: "#e67b2f", c2: "#b35412", d: { en: "Siberia's hub — academic city, nature nearby.", ru: "Центр Сибири — академгородок и природа рядом.", fa: "هاب سیبری — شهر دانشگاهی و طبیعت نزدیک." } }
];
function renderVGate() {
  const gate = document.getElementById("v-gate"), work = document.getElementById("v-work");
  if (!gate || !work) return;
  if (vAuto && !vMode && (quiz.done || (quiz.step && quiz.step !== "start") || vState.submitted || vState.track)) vMode = "assist";
  gate.hidden = !!vMode;
  work.hidden = !vMode;
  const t = tNow();
  const lab = document.getElementById("v-modelab");
  if (lab) lab.textContent = vMode === "tour" ? t.vTourT : t.vAssistT;
  const assist = document.getElementById("v-assist"), tour = document.getElementById("v-tour");
  if (assist) assist.hidden = vMode !== "assist";
  if (tour) { tour.hidden = vMode !== "tour"; if (vMode === "tour") renderVTour(); }
  try { renderSvcLive(); } catch (_) {}
}
function renderVTour() {
  const el = document.getElementById("v-dests");
  if (!el) return;
  const l = langCode();
  el.innerHTML = VTOUR.map((D) => `
    <button type="button" class="v-dest" data-vdest="${D.k}">
      <span class="v-dest-ph" style="background:linear-gradient(150deg,${D.c1},${D.c2})"><b>${cityLab(D.k).charAt(0)}</b></span>
      <span class="v-dest-tx"><b>${cityLab(D.k)}</b><i>${D.d[l] || D.d.en}</i></span>
      <span class="v-go"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
    </button>`).join("");
}
function startTouristVisa() {
  quiz.track = "tourist";
  vState = { track: "tourist", step: 0, docs: [false, false, false, false], submitted: false };
  saveVisa();
  vMode = "assist";
  try { localStorage.setItem("helpfy_vmode", vMode); } catch (_) {}
  tg?.HapticFeedback?.impactOccurred?.("medium");
  renderVGate();
  quizTo("passport");
}
document.getElementById("v-gate")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-vmode]");
  if (!b) return;
  vMode = b.dataset.vmode === "tour" ? "tour" : "assist";
  vAuto = false;
  try { localStorage.setItem("helpfy_vmode", vMode); } catch (_) {}
  tg?.HapticFeedback?.impactOccurred?.("medium");
  b.classList.add("tapped");
  setTimeout(() => {
    renderVGate();
    document.getElementById("v-work")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, 160);
});
document.getElementById("v-switch")?.addEventListener("click", () => {
  vMode = null;
  vAuto = false;
  try { localStorage.removeItem("helpfy_vmode"); } catch (_) {}
  renderVGate();
  setTimeout(() => document.getElementById("v-gate")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
});
document.getElementById("v-tour")?.addEventListener("click", (e) => {
  if (e.target.closest("#v-tour-go") || e.target.closest("[data-vdest]")) startTouristVisa();
});
vDocsEl.addEventListener("click", (e) => { docFootClick(e, "v"); });
vDocsEl.addEventListener("change", (e) => {
  if (docFileChange(e, "v")) return;
  const cb = e.target.closest("input[data-di]");
  if (!cb) return;
  const i = Number(cb.dataset.di);
  vState.docs[i] = cb.checked;
  if (cb.checked && vState.missing) vState.missing[i] = false;
  saveVisa();
  renderVPanel();
  if (cb.checked) vDocsEl.querySelector(`input[data-di="${i}"]`)?.closest(".vdoc")?.classList.add("settle");
});
vSubmitBtn.addEventListener("click", () => {
  vState.submitted = true;
  saveVisa();
  tg?.HapticFeedback?.notificationOccurred?.("success");
  toast(tNow().visApplied, 2600);
  logEv("visa", "submit", vState.track || "");
  renderVPanel();
});
document.getElementById("v-reset").addEventListener("click", () => {
  vState = { track: vState.track, step: 0, docs: [false, false, false, false], submitted: false };
  saveVisa();
  renderVPanel();
});

/* ---- Courses ---- */
const COURSES = [
  { id: "c1", fam: "lang", code: "RU · A1", title: "Russian A1 — Starter", weeks: 8, mode: "Online", price: 12500, rating: "4.8", g1: "#d16f08", g2: "#ffb94d", tag: "Popular" },
  { id: "c2", fam: "lang", code: "RU · A2", title: "Russian A2 — Elementary", weeks: 8, mode: "Online", price: 12500, rating: "4.7", g1: "#e8720a", g2: "#ffcf6e", tag: "Group" },
  { id: "c3", fam: "lang", code: "RU · B1", title: "Russian B1 — Intermediate", weeks: 10, mode: "Moscow", price: 15000, rating: "4.9", g1: "#c04a7d", g2: "#e8759d", tag: "Native" },
  { id: "c4", fam: "lang", code: "EN · B2", title: "English B1–B2", weeks: 8, mode: "Online", price: 11500, rating: "4.6", g1: "#1976d2", g2: "#5fa8f7", tag: "IELTS track" },
  { id: "c5", fam: "pro", code: "MED · DNT", title: "Dentistry Theory", weeks: 12, mode: "Moscow", price: 28500, rating: "5.0", g1: "#12a886", g2: "#4ec8a8", tag: "Doctors" },
  { id: "c6", fam: "pro", code: "AI · MED", title: "AI in Medicine", weeks: 10, mode: "Hybrid", price: 34000, rating: "4.9", g1: "#6f5af0", g2: "#a891ff", tag: "Hands-on" },
  { id: "c7", code: "AI \u00b7 PHY", title: "AI in Physics", weeks: 10, mode: "Hybrid", price: 34000, rating: "4.8", g1: "#0f766e", g2: "#34d399", tag: "New", fam: "pro" },
  { id: "c8", fam: "pro", code: "AI ENG", title: "AI Engineering", weeks: 20, mode: "Hybrid", price: 0, rating: "5.0", g1: "#7c3aed", g2: "#c4b5fd", tag: "Pilot" },
  { id: "c9", fam: "pro", code: "MED CLN", title: "Clinical Triage", weeks: 2, mode: "Online", price: 0, rating: "5.0", g1: "#b45309", g2: "#fbbf24", tag: "Pilot" }
];
const EDU_LESSONS = {
  c1: [
    { t: { en: "First letters", ru: "Первые буквы", fa: "حروف اول" },
      b: { en: "Russian uses Cyrillic: 33 letters. А sounds like 'a' in 'car', О like 'o' in 'more'.",
           ru: "В русском алфавите 33 буквы. А звучит как 'а', О — как 'о'.",
           fa: "الفبای روسی سیریلیک با ۳۳ حرف است. А مثل «آ» و О مثل «اُ» خوانده می‌شود." },
      q: { en: "Which letter sounds like 'a'?", ru: "Какая буква звучит как 'а'?", fa: "کدام حرف مثل «آ» است؟" },
      o: [{ en: "А", ru: "А", fa: "А" }, { en: "О", ru: "О", fa: "О" }, { en: "Д", ru: "Д", fa: "Д" }], a: 0 },
    { t: { en: "Say hello", ru: "Приветствия", fa: "سلام کردن" },
      b: { en: "Здравствуйте is formal, Привет is for friends, Спасибо means thank you.",
           ru: "«Здравствуйте» — вежливо, «Привет» — друзьям, «Спасибо» — благодарность.",
           fa: "«Здравствуйте» رسمی، «Привет» دوستانه و «Спасибо» یعنی متشکرم." },
      q: { en: "How do friends greet?", ru: "Как здороваются друзья?", fa: "دوستان چطور سلام می‌کنند؟" },
      o: [{ en: "Привет", ru: "Привет", fa: "Привет" }, { en: "Здравствуйте", ru: "Здравствуйте", fa: "Здравствуйте" }, { en: "До свидания", ru: "До свидания", fa: "До свидания" }], a: 0 },
    { t: { en: "Count to five", ru: "Счёт до пяти", fa: "شمارش تا پنج" },
      b: { en: "Один, два, три, четыре, пять — that is one, two, three, four, five.",
           ru: "Один, два, три, четыре, пять — первые пять чисел.",
           fa: "اعداد یک تا پنج: один، два، три، четыре، пять." },
      q: { en: "Which word means 'two'?", ru: "Какое слово значит 'два'?", fa: "کدام یعنی «دو»؟" },
      o: [{ en: "Два", ru: "Два", fa: "Два" }, { en: "Три", ru: "Три", fa: "Три" }, { en: "Один", ru: "Один", fa: "Один" }], a: 0 }
  ],
  c2: [
    { t: { en: "Dictionary form", ru: "Словарная форма", fa: "شکل واژه‌نامه‌ای" },
      b: { en: "Nouns change endings by case. The dictionary form is the nominative: книга (book).",
           ru: "Существительные меняются по падежам. Словарная форма — именительный падеж: книга.",
           fa: "اسم‌ها با حالت صرف می‌شوند. شکل واژه‌نامه‌ای حالت فاعلی است: книга (کتاب)." },
      q: { en: "книга is in which case?", ru: "В каком падеже слово «книга»?", fa: "«книга» در کدام حالت است؟" },
      o: [{ en: "Nominative", ru: "Именительный", fa: "فاعلی" }, { en: "Accusative", ru: "Винительный", fa: "مفعولی" }, { en: "Dative", ru: "Дательный", fa: "متممی" }], a: 0 },
    { t: { en: "Go on foot or ride", ru: "Идти и ехать", fa: "پیاده یا سواره" },
      b: { en: "Идти means going on foot, ехать means going by transport.",
           ru: "Идти — пешком, ехать — на транспорте.",
           fa: "Идти یعنی پیاده رفتن و ехать یعنی با وسیله رفتن." },
      q: { en: "To the metro by bus: иду or еду?", ru: "До метро на автобусе: иду или еду?", fa: "تا مترو با اتوبوس: иду یا еду؟" },
      o: [{ en: "Еду", ru: "Еду", fa: "Еду" }, { en: "Иду", ru: "Иду", fa: "Иду" }, { en: "Плыву", ru: "Плыву", fa: "Плыву" }], a: 0 },
    { t: { en: "Talking past", ru: "Прошедшее время", fa: "گذشته گفتن" },
      b: { en: "Past tense adds -л: читал (he read), читала (she read). Gender shows on the verb.",
           ru: "Прошедшее время образуется с -л: читал, читала. Род виден по глаголу.",
           fa: "گذشته با ـلـ ساخته می‌شود: читал (مذکر خواند) و читала (مونث خواند)." },
      q: { en: "She read: читал or читала?", ru: "Она… читал или читала?", fa: "او (مونث) خواند؟" },
      o: [{ en: "Читала", ru: "Читала", fa: "Читала" }, { en: "Читал", ru: "Читал", fa: "Читал" }, { en: "Читает", ru: "Читает", fa: "Читает" }], a: 0 }
  ],
  c3: [
    { t: { en: "Two faces of verbs", ru: "Виды глагола", fa: "دو چهره فعل" },
      b: { en: "Читать is ongoing, прочитать is completed. Aspect changes the meaning, not the tense.",
           ru: "Читать — процесс, прочитать — результат. Вид меняет смысл, а не время.",
           fa: "Читать یعنی خواندنِ جاری و прочитать یعنی خواندنِ تمام‌شده." },
      q: { en: "Прочитал — finished or ongoing?", ru: "«Прочитал» — завершено или нет?", fa: "«Прочитал» تمام‌شده است یا نه؟" },
      o: [{ en: "Finished", ru: "Завершено", fa: "تمام‌شده" }, { en: "Ongoing", ru: "Процесс", fa: "جاری" }, { en: "Future", ru: "Будущее", fa: "آینده" }], a: 0 },
    { t: { en: "Liking things", ru: "Мне нравится", fa: "دوست داشتن" },
      b: { en: "Russians say 'to me it pleases': мне нравится музыка — I like music.",
           ru: "По-русски говорят 'мне нравится': мне нравится музыка.",
           fa: "روس‌ها می‌گویند «به من می‌چسبد»: мне нравится музыка یعنی از موسیقی خوشم می‌آید." },
      q: { en: "мне нравится means…?", ru: "«Мне нравится» значит…?", fa: "«мне нравится» یعنی…؟" },
      o: [{ en: "I like it", ru: "Мне это нравится", fa: "خوشم می‌آید" }, { en: "I need it", ru: "Мне это нужно", fa: "لازمش دارم" }, { en: "I see it", ru: "Я это вижу", fa: "می‌بینمش" }], a: 0 },
    { t: { en: "Come and go", ru: "Прийти и уйти", fa: "آمدن و رفتن" },
      b: { en: "При- means arrival (прийти — to come), у- means departure (уйти — to leave).",
           ru: "При- — приближение (прийти), у- — удаление (уйти).",
           fa: "При- یعنی رسیدن (прийти = آمدن) و у- یعنی دور شدن (уйти = رفتن)." },
      q: { en: "Уйти means…?", ru: "«Уйти» значит…?", fa: "«уйти» یعنی…؟" },
      o: [{ en: "To leave", ru: "Уходить", fa: "رفتن" }, { en: "To come", ru: "Приходить", fa: "آمدن" }, { en: "To stay", ru: "Оставаться", fa: "ماندن" }], a: 0 }
  ],
  c4: [
    { t: { en: "Have you ever…?", ru: "Present Perfect", fa: "حال کامل" },
      b: { en: "Have + past participle for life experience: I have visited Moscow. Ever and never are its friends.",
           ru: "Have + третья форма глагола — опыт жизни: I have visited Moscow.",
           fa: "have به‌علاوه شکل سوم فعل برای تجربه زندگی: I have visited Moscow." },
      q: { en: "Pick the correct sentence.", ru: "Выберите правильное предложение.", fa: "جمله درست را بزنید." },
      o: [{ en: "I have been there", ru: "I have been there", fa: "I have been there" }, { en: "I am been there", ru: "I am been there", fa: "I am been there" }, { en: "I have be there", ru: "I have be there", fa: "I have be there" }], a: 0 },
    { t: { en: "What if…?", ru: "Условные предложения", fa: "جمله‌های شرطی" },
      b: { en: "First conditional: If + present, will + verb. If it rains, we will stay home.",
           ru: "Первый тип: If + настоящее время, will + глагол. If it rains, we will stay home.",
           fa: "شرطی نوع اول: If به‌علاوه حال ساده و will به‌علاوه فعل." },
      q: { en: "If she ___, we will wait.", ru: "If she ___, we will wait.", fa: "If she ___, we will wait." },
      o: [{ en: "comes", ru: "comes", fa: "comes" }, { en: "will come", ru: "will come", fa: "will come" }, { en: "would come", ru: "would come", fa: "would come" }], a: 0 },
    { t: { en: "Phrasal verbs", ru: "Фразовые глаголы", fa: "افعال عبارتی" },
      b: { en: "Give up means quit. Meaning lives in the pair, not the parts.",
           ru: "Give up — бросить. Смысл — в паре слов, а не в каждом.",
           fa: "Give up یعنی دست کشیدن. معنا در ترکیب است نه در اجزا." },
      q: { en: "Turn ___ the light, please.", ru: "Turn ___ the light, please.", fa: "Turn ___ the light, please." },
      o: [{ en: "on", ru: "on", fa: "on" }, { en: "up", ru: "up", fa: "up" }, { en: "out", ru: "out", fa: "out" }], a: 0 }
  ],
  c5: [
    { t: { en: "Inside a tooth", ru: "Строение зуба", fa: "ساختار دندان" },
      b: { en: "Enamel is the hard shell, dentin the middle layer, pulp the living core with nerves.",
           ru: "Эмаль — твёрдая оболочка, дентин — средний слой, пульпа — живая сердцевина с нервами.",
           fa: "مینا پوسته سخت، عاج لایه میانی و پالپ مغز زنده با عصب است." },
      q: { en: "Which layer holds the nerve?", ru: "Где находится нерв?", fa: "عصب کجاست؟" },
      o: [{ en: "Pulp", ru: "Пульпа", fa: "پالپ" }, { en: "Enamel", ru: "Эмаль", fa: "مینا" }, { en: "Dentin", ru: "Дентин", fa: "عاج" }], a: 0 },
    { t: { en: "Caries stages", ru: "Стадии кариеса", fa: "مراحل پوسیدگی" },
      b: { en: "A white spot becomes a cavity, then reaches the pulp — pulpitis. Earlier is easier.",
           ru: "Белое пятно становится полостью, затем доходит до пульпы — пульпит. Чем раньше, тем легче.",
           fa: "لکه سفید به حفره و بعد به پالپ می‌رسد — پالپیت. هرچه زودتر، راحت‌تر." },
      q: { en: "What comes after a cavity?", ru: "Что следует за полостью?", fa: "بعد از حفره چه می‌آید؟" },
      o: [{ en: "Pulpitis", ru: "Пульпит", fa: "پالپیت" }, { en: "Enamel", ru: "Эмаль", fa: "مینا" }, { en: "Filling", ru: "Пломба", fa: "پرکردگی" }], a: 0 },
    { t: { en: "Painless work", ru: "Без боли", fa: "بدون درد" },
      b: { en: "Lidocaine blocks the nerve signal. The tooth sleeps while the dentist works.",
           ru: "Лидокаин блокирует нервный сигнал. Зуб «спит», пока работает врач.",
           fa: "لیدوکائین سیگنال عصب را قطع می‌کند. دندان می‌خوابد تا پزشک کار کند." },
      q: { en: "What does lidocaine do?", ru: "Что делает лидокаин?", fa: "لیدوکائین چه می‌کند؟" },
      o: [{ en: "Blocks pain", ru: "Блокирует боль", fa: "درد را قطع می‌کند" }, { en: "Whitens teeth", ru: "Отбеливает зубы", fa: "دندان را سفید می‌کند" }, { en: "Removes tartar", ru: "Убирает налёт", fa: "جرم را می‌برد" }], a: 0 }
  ],
  c6: [
    { t: { en: "Eyes for X-rays", ru: "Взгляд на снимки", fa: "چشم برای عکس‌ها" },
      b: { en: "Convolutional networks learn patterns in X-rays and flag what a tired eye could miss.",
           ru: "Свёрточные сети находят паттерны на снимках и подсвечивают то, что глаз может пропустить.",
           fa: "شبکه‌های کانولوشنی الگوهای عکس رادیولوژی را یاد می‌گیرند و موارد مشکوک را نشان می‌دهند." },
      q: { en: "What does the network flag?", ru: "Что подсвечивает сеть?", fa: "شبکه چه چیزی را نشان می‌دهد؟" },
      o: [{ en: "Suspicious patterns", ru: "Подозрительные паттерны", fa: "الگوهای مشکوک" }, { en: "Patient names", ru: "Имена пациентов", fa: "نام بیماران" }, { en: "Appointment times", ru: "Время приёма", fa: "ساعت نوبت" }], a: 0 },
    { t: { en: "Reading doctors' notes", ru: "Язык врачей", fa: "زبان پزشکان" },
      b: { en: "Clinical NLP turns free-text notes into codes and summaries. Messy language in, structure out.",
           ru: "Клинический NLP превращает свободные записи в коды и выжимки.",
           fa: "پردازش زبان بالینی یادداشت‌های آزاد را به کد و خلاصه تبدیل می‌کند." },
      q: { en: "NLP output is…?", ru: "На выходе NLP…?", fa: "خروجی پردازش زبان…؟" },
      o: [{ en: "Codes and summaries", ru: "Коды и выжимки", fa: "کد و خلاصه" }, { en: "New X-rays", ru: "Новые снимки", fa: "عکس‌های تازه" }, { en: "Drug pills", ru: "Таблетки", fa: "قرص" }], a: 0 },
    { t: { en: "Prove it works", ru: "Докажите пользу", fa: "اثبات فایده" },
      b: { en: "Sensitivity catches the sick, specificity spares the healthy. Ethics boards watch both.",
           ru: "Чувствительность находит больных, специфичность щадит здоровых.",
           fa: "حساسیت بیماران را می‌گیرد و ویژگی افراد سالم را معاف می‌کند." },
      q: { en: "High sensitivity means…?", ru: "Высокая чувствительность — это…?", fa: "حساسیت بالا یعنی…؟" },
      o: [{ en: "Few missed cases", ru: "Мало пропусков", fa: "موارد ازدست‌رفته کم" }, { en: "Faster computers", ru: "Быстрые компьютеры", fa: "کامپیوتر سریع" }, { en: "Cheaper scans", ru: "Дешёвые снимки", fa: "عکس ارزان" }], a: 0 }
  ],
  c7: [
    { t: { en: "Fast fake universes", ru: "Быстрые вселенные", fa: "جهان‌های سریع" },
      b: { en: "Full simulations take hours. Surrogate models approximate them in seconds, well enough to explore.",
           ru: "Полные симуляции идут часами. Суррогатные модели считают секунды.",
           fa: "شبیه‌سازی کامل ساعت‌ها طول می‌کشد. مدل‌های جایگزین در چند ثانیه تقریب می‌زنند." },
      q: { en: "Why surrogates?", ru: "Зачем суррогаты?", fa: "چرا مدل جایگزین؟" },
      o: [{ en: "Speed", ru: "Скорость", fa: "سرعت" }, { en: "Color", ru: "Цвет", fa: "رنگ" }, { en: "Sound", ru: "Звук", fa: "صدا" }], a: 0 },
    { t: { en: "Equations that learn", ru: "Уравнения учатся", fa: "معادله‌های یادگیرنده" },
      b: { en: "Physics-informed networks solve differential equations by respecting the laws inside the loss.",
           ru: "Физико-информированные сети решают уравнения, уважая законы внутри функции потерь.",
           fa: "شبکه‌های آگاه از فیزیک معادلات دیفرانسیل را با احترام به قوانین حل می‌کنند." },
      q: { en: "What guides a PINN?", ru: "Что ведёт PINN?", fa: "چه چیزی PINN را هدایت می‌کند؟" },
      o: [{ en: "Physical laws", ru: "Законы физики", fa: "قوانین فیزیک" }, { en: "Random noise", ru: "Случайный шум", fa: "نویز تصادفی" }, { en: "Market prices", ru: "Цены рынка", fa: "قیمت بازار" }], a: 0 },
    { t: { en: "Needles in collisions", ru: "Иглы в столкновениях", fa: "سوزن در برخوردها" },
      b: { en: "The LHC makes billions of collisions. Classifiers keep the one-in-a-million interesting event.",
           ru: "БАК даёт миллиарды столкновений. Классификаторы оставляют одно интересное из миллиона.",
           fa: "برخورددهنده میلیاردها برخورد می‌سازد. دسته‌بندها رویداد جالب را نگه می‌دارند." },
      q: { en: "What is filtered?", ru: "Что отфильтровывают?", fa: "چه چیزی غربال می‌شود؟" },
      o: [{ en: "Rare events", ru: "Редкие события", fa: "رویدادهای نادر" }, { en: "Cables", ru: "Кабели", fa: "کابل‌ها" }, { en: "Lunches", ru: "Обеды", fa: "ناهارها" }], a: 0 }
  ]
};
try { EDU_LESSONS.c1.push({"t":{"en":"What's your name?","ru":"Как вас зовут?","fa":"اسمتان چیست؟"},"b":{"en":"Меня зовут Анна — my name is Anna. Ask with: Как вас зовут? Answer with Меня зовут + your name.","ru":"«Меня зовут Анна» — меня зовут Анна. Вопрос: «Как вас зовут?» Отвечайте: «Меня зовут» плюс имя.","fa":"«Меня зовут Анна» یعنی اسم من آناست. برای پرسیدن: «Как вас зовут؟» جواب: «Меня зовут» به‌علاوه اسم."},"q":{"en":"How do you say 'my name is Anna'?","ru":"Как сказать «меня зовут Анна»?","fa":"«اسم من آناست» به روسی؟"},"o":[{"en":"Я имею Анна","ru":"Я имею Анна","fa":"Я имею Анна"},{"en":"Меня зовут Анна","ru":"Меня зовут Анна","fa":"Меня зовут Анна"},{"en":"Меня есть Анна","ru":"Меня есть Анна","fa":"Меня есть Анна"}],"a":1},{"t":{"en":"Please and thanks","ru":"Пожалуйста и спасибо","fa":"لطفا و متشکرم"},"b":{"en":"Пожалуйста means please — and also 'here you go'. Спасибо means thank you. Politeness opens doors everywhere.","ru":"«Пожалуйста» — это пожалуйста и «вот, возьмите». «Спасибо» — это спасибо. Вежливость открывает двери.","fa":"«Пожалуйста» یعنی لطفا و «بفرمایید». «Спасибо» یعنی متشکرم. ادب همه‌جا در باز می‌کند."},"q":{"en":"Which word means 'please'?","ru":"Какое слово значит «пожалуйста»?","fa":"کدام یعنی «لطفا»؟"},"o":[{"en":"Спасибо","ru":"Спасибо","fa":"Спасибо"},{"en":"Здравствуйте","ru":"Здравствуйте","fa":"Здравствуйте"},{"en":"Пожалуйста","ru":"Пожалуйста","fa":"Пожалуйста"}],"a":2},{"t":{"en":"What is this?","ru":"Что это?","fa":"این چیست؟"},"b":{"en":"Что это? means 'what is this?' Это книга — this is a book. Answer with a noun.","ru":"«Что это?» — вопрос о предмете. «Это книга» — это книга. Отвечаем существительным.","fa":"«Что это؟» یعنی این چیست؟ «Это книга» یعنی این کتاب است. با اسم جواب بدهید."},"q":{"en":"You point at an apple. What do you ask?","ru":"Вы показываете на яблоко. Что спросить?","fa":"به یک سیب اشاره می‌کنید. چه بپرسید؟"},"o":[{"en":"Что это?","ru":"Что это?","fa":"Что это?"},{"en":"Кто это?","ru":"Кто это?","fa":"Кто это?"},{"en":"Где это?","ru":"Где это?","fa":"Где это?"}],"a":0}); } catch (_) {}
try { EDU_LESSONS.c2.push({"t":{"en":"Adjectives agree","ru":"Прилагательные согласуются","fa":"صفت‌ها هماهنگ می‌شوند"},"b":{"en":"Adjectives match the noun: новый дом is masculine, новая книга is feminine, новое окно is neuter.","ru":"Прилагательные согласуются с существительным: новый дом, новая книга, новое окно.","fa":"صفت با اسم هماهنگ می‌شود: новый дом مذکر، новая книга مونث، новое окно خنثی."},"q":{"en":"Pick the feminine form.","ru":"Выберите женский род.","fa":"شکل مونث را بزنید."},"o":[{"en":"новый","ru":"новый","fa":"новый"},{"en":"новое","ru":"новое","fa":"новое"},{"en":"новая","ru":"новая","fa":"новая"}],"a":2},{"t":{"en":"What time is it?","ru":"Который час?","fa":"ساعت چند است؟"},"b":{"en":"Час is one o'clock. Два, три, четыре часа — then пять часов. The noun changes with the number.","ru":"Час — один час. Два, три, четыре часа — а дальше пять часов. Существительное зависит от числа.","fa":"Час یعنی ساعت یک. Два، три، четыре часа و بعد пять часов. اسم با عدد عوض می‌شود."},"q":{"en":"How do you say 'five o'clock'?","ru":"Как сказать «пять часов»?","fa":"«پنج ساعت» به روسی؟"},"o":[{"en":"пять часа","ru":"пять часа","fa":"пять часа"},{"en":"пять часов","ru":"пять часов","fa":"пять часов"},{"en":"пять час","ru":"пять час","fa":"пять час"}],"a":1},{"t":{"en":"Walking in the past","ru":"Ходил и ездил","fa":"پیاده و سواره در گذشته"},"b":{"en":"Ходить and ездить describe repeated trips: я ходил в школу means I used to walk to school; я ездил в Казань means I travelled to Kazan.","ru":"Ходить и ездить — повторяющиеся поездки: я ходил в школу, я ездил в Казань.","fa":"Ходить و ездить برای سفرهای تکراری‌اند: я ходил в школу یعنی پیاده می‌رفتم، я ездил в Казань یعنی سفر می‌کردم."},"q":{"en":"Every day to work on foot, in the past…?","ru":"Каждый день на работу пешком, в прошлом…?","fa":"هر روز پیاده سر کار، در گذشته…؟"},"o":[{"en":"я иду","ru":"я иду","fa":"я иду"},{"en":"я пойду","ru":"я пойду","fa":"я пойду"},{"en":"я ходил","ru":"я ходил","fa":"я ходил"}],"a":2}); } catch (_) {}
try { EDU_LESSONS.c3.push({"t":{"en":"Seeing the accusative","ru":"Винительный падеж","fa":"حالت مفعولی"},"b":{"en":"Вижу книгу means I see a book. Feminine nouns take -у or -ю in the accusative: книгу, маму, Москву.","ru":"«Вижу книгу» — винительный падеж. Женский род получает -у или -ю: книгу, маму, Москву.","fa":"«Вижу книгу» یعنی کتاب را می‌بینم — حالت مفعولی. اسم مونث ـу یا ـю می‌گیرد: книгу، маму، Москву."},"q":{"en":"Pick 'I see mama'.","ru":"Выберите «вижу маму».","fa":"«مامان را می‌بینم»؟"},"o":[{"en":"вижу мама","ru":"вижу мама","fa":"вижу мама"},{"en":"вижу маму","ru":"вижу маму","fa":"вижу маму"},{"en":"вижу маме","ru":"вижу маме","fa":"вижу маме"}],"a":1},{"t":{"en":"Pairs that finish","ru":"Пары глаголов","fa":"جفت‌های فعلی"},"b":{"en":"Делать is doing, сделать is getting it done. Imperfective for process, perfective for result: я делал, я сделал.","ru":"Делать — процесс, сделать — результат: я делал уроки, я сделал уроки.","fa":"Делать یعنی انجام دادنِ جاری و сделать یعنی تمام‌شده: я делал، я сделал."},"q":{"en":"Which means a finished result?","ru":"Что значит завершённый результат?","fa":"کدام یعنی نتیجه تمام‌شده؟"},"o":[{"en":"я делал","ru":"я делал","fa":"я делал"},{"en":"я делаю","ru":"я делаю","fa":"я делаю"},{"en":"я сделал","ru":"я сделал","fa":"я сделал"}],"a":2},{"t":{"en":"Washing up daily","ru":"Умываться каждый день","fa":"هر روز شستن"},"b":{"en":"Reflexive -ся verbs describe self-actions and routines: умываться is washing up, учиться is studying, бояться is fearing.","ru":"Возвратные глаголы на -ся — действия с собой и привычки: умываться, учиться, бояться.","fa":"فعل‌های برگشتی با ـся کارهای مربوط به خود و عادت‌ها هستند: умываться یعنی شستن، учиться یعنی درس خواندن."},"q":{"en":"'I study at university' uses…?","ru":"«Я учусь в университете» — какой глагол?","fa":"«در دانشگاه درس می‌خوانم»؟"},"o":[{"en":"учу","ru":"учу","fa":"учу"},{"en":"учусь","ru":"учусь","fa":"учусь"},{"en":"учу себя","ru":"учу себя","fa":"учу себя"}],"a":1}); } catch (_) {}
try { EDU_LESSONS.c4.push({"t":{"en":"For and since","ru":"For и since","fa":"for و since"},"b":{"en":"Use for with a period (for two years) and since with a starting point (since 2020). Both love the present perfect.","ru":"For — с периодом (for two years), since — с точкой отсчёта (since 2020). Оба дружат с Present Perfect.","fa":"for با مدت (for two years) و since با نقطه شروع (since 2020). هر دو با حال کامل می‌آیند."},"q":{"en":"___ 2020, we have lived here.","ru":"___ 2020, we have lived here.","fa":"___ 2020, we have lived here."},"o":[{"en":"For","ru":"For","fa":"For"},{"en":"From","ru":"From","fa":"From"},{"en":"Since","ru":"Since","fa":"Since"}],"a":2},{"t":{"en":"Small words, big rules","ru":"Артикли","fa":"حرف تعریف"},"b":{"en":"A or an for first mention, the for known things, nothing for plurals in general: dogs are friendly.","ru":"A и an — первое упоминание, the — известное, ноль — множественное в общем смысле: dogs are friendly.","fa":"a و an برای اولین اشاره، the برای چیز معلوم، هیچی برای جمع کلی: dogs are friendly."},"q":{"en":"___ sun rises in the east.","ru":"___ sun rises in the east.","fa":"___ sun rises in the east."},"o":[{"en":"An","ru":"An","fa":"An"},{"en":"The","ru":"The","fa":"The"},{"en":"A","ru":"A","fa":"A"}],"a":1},{"t":{"en":"He said what?","ru":"Косвенная речь","fa":"نقل قول"},"b":{"en":"Reported speech shifts back: 'I am tired' becomes He said he was tired. Say needs no object; tell needs one.","ru":"Косвенная речь сдвигает время назад: He said he was tired. После tell нужно дополнение.","fa":"نقل قول زمان را عقب می‌برد: He said he was tired. بعد از tell مفعول لازم است."},"q":{"en":"She ___ me to wait.","ru":"She ___ me to wait.","fa":"She ___ me to wait."},"o":[{"en":"told","ru":"told","fa":"told"},{"en":"said","ru":"said","fa":"said"},{"en":"spoke","ru":"spoke","fa":"spoke"}],"a":0}); } catch (_) {}
try { EDU_LESSONS.c5.push({"t":{"en":"Kill every germ","ru":"Стерилизация","fa":"استریل"},"b":{"en":"Autoclaves use pressurized steam at 134 degrees. Every reusable instrument is sterilized between patients — no exceptions.","ru":"Автоклавы работают паром под давлением при 134 градусах. Каждый инструмент стерилизуют после пациента — без исключений.","fa":"اتوکلاو با بخار تحت فشار در ۱۳۴ درجه کار می‌کند. هر ابزار بعد از هر بیمار استریل می‌شود — بدون استثنا."},"q":{"en":"Standard autoclave temperature?","ru":"Стандартная температура автоклава?","fa":"دمای استاندارد اتوکلاو؟"},"o":[{"en":"100 degrees","ru":"100 градусов","fa":"۱۰۰ درجه"},{"en":"134 degrees","ru":"134 градуса","fa":"۱۳۴ درجه"},{"en":"200 degrees","ru":"200 градусов","fa":"۲۰۰ درجه"}],"a":1},{"t":{"en":"Shadows on film","ru":"Тени на снимке","fa":"سایه‌ها روی فیلم"},"b":{"en":"On a bitewing X-ray, enamel looks bright white, dentin looks grey, and a dark shadow reaching dentin suggests caries.","ru":"На прикусном снимке эмаль ярко-белая, дентин серый, а тёмная тень в дентине намекает на кариес.","fa":"در عکس بایت‌وینگ مینا سفید روشن است، عاج خاکستری است و سایه تیره در عاج یعنی احتمال پوسیدگی."},"q":{"en":"A dark shadow in dentin suggests…?","ru":"Тёмная тень в дентине — это…?","fa":"سایه تیره در عاج یعنی…؟"},"o":[{"en":"A healthy tooth","ru":"Здоровый зуб","fa":"دندان سالم"},{"en":"Strong enamel","ru":"Крепкая эмаль","fa":"مینای قوی"},{"en":"Possible caries","ru":"Возможный кариес","fa":"پوسیدگی احتمالی"}],"a":2},{"t":{"en":"Fill it right","ru":"Пломба по шагам","fa":"پر کردن درست"},"b":{"en":"A composite filling follows steps: clean the cavity, etch, bond, layer the composite, cure with blue light, polish.","ru":"Композитная пломба ставится по шагам: очистить полость, протравить, нанести бонд, слоями композит, засветить синей лампой, отполировать.","fa":"پرکردگی کامپوزیت مرحله دارد: تمیز کردن حفره، اچ، باند، لایه‌لایه کامپوزیت، نور آبی، پولیش."},"q":{"en":"What comes right after etching?","ru":"Что идёт сразу после травления?","fa":"بعد از اچ چه می‌آید؟"},"o":[{"en":"Bond","ru":"Бонд","fa":"باند"},{"en":"Polish","ru":"Полировка","fa":"پولیش"},{"en":"Cure","ru":"Засветка","fa":"کیور"}],"a":0}); } catch (_) {}
try { EDU_LESSONS.c6.push({"t":{"en":"Data stays home","ru":"Данные остаются дома","fa":"داده‌ها خانه می‌مانند"},"b":{"en":"Federated learning trains models across hospitals without moving patient data. Only weight updates travel, never records.","ru":"Федеративное обучение учит модели в больницах без перемещения данных. Путешествуют только обновления весов, не записи.","fa":"یادگیری فدرال مدل‌ها را در بیمارستان‌ها آموزش می‌دهد بدون جابه‌جایی داده. فقط به‌روزرسانی وزن‌ها سفر می‌کند، نه پرونده‌ها."},"q":{"en":"What travels in federated learning?","ru":"Что перемещается при федеративном обучении?","fa":"در یادگیری فدرال چه چیزی جابه‌جا می‌شود؟"},"o":[{"en":"Patient records","ru":"Истории болезней","fa":"پرونده بیماران"},{"en":"X-ray films","ru":"Снимки","fa":"فیلم‌های رادیولوژی"},{"en":"Weight updates","ru":"Обновления весов","fa":"به‌روزرسانی وزن‌ها"}],"a":2},{"t":{"en":"Fair for everyone","ru":"Честно для всех","fa":"منصفانه برای همه"},"b":{"en":"Models must work across age, sex and ethnicity. Test performance per group — a model great on average can fail one minority.","ru":"Модели должны работать для всех возрастов, полов и групп. Проверяйте качество по группам отдельно.","fa":"مدل‌ها باید برای همه سن‌ها و گروه‌ها کار کنند. دقت را برای هر گروه جداگانه بسنجید."},"q":{"en":"Averages can hide failure in…?","ru":"Среднее может скрыть провал в…?","fa":"میانگین ممکن است شکست را پنهان کند در…؟"},"o":[{"en":"a subgroup","ru":"подгруппе","fa":"زیرگروه"},{"en":"the server room","ru":"серверной","fa":"اتاق سرور"},{"en":"the loss curve","ru":"кривой потерь","fa":"منحنی خطا"}],"a":0},{"t":{"en":"Watch it live","ru":"Наблюдение вживую","fa":"پایش زنده"},"b":{"en":"Deployed models drift as data changes. Monitor live predictions, alert on drops, and retrain on fresh labels.","ru":"Внедрённые модели дрейфуют вместе с данными. Следите за предсказаниями, настраивайте алерты на просадки, дообучайте на свежих разметках.","fa":"مدل‌های مستقر با تغییر داده منحرف می‌شوند. پیش‌بینی‌ها را پایش کنید، روی افت هشدار بدهید، با لیبل تازه بازآموزی کنید."},"q":{"en":"Model drift means…?","ru":"Дрейф модели — это…?","fa":"انحراف مدل یعنی…؟"},"o":[{"en":"faster computers","ru":"более быстрые компьютеры","fa":"کامپیوتر سریع‌تر"},{"en":"data changed underneath","ru":"данные изменились","fa":"داده عوض شد"},{"en":"cheaper labels","ru":"дешёвые разметки","fa":"لیبل ارزان"}],"a":1}); } catch (_) {}
try { EDU_LESSONS.c7.push({"t":{"en":"Downhill to answers","ru":"Спуск к ответу","fa":"سرازیری تا جواب"},"b":{"en":"Gradient descent walks downhill on the loss landscape: small steps, many iterations, until the error stops shrinking.","ru":"Градиентный спуск идёт вниз по ландшафту ошибки: маленькие шаги, много итераций, пока ошибка не перестанет падать.","fa":"گرادیان کاهشی روی چشم‌انداز خطا سرازیر می‌شود: قدم‌های کوچک، تکرار زیاد، تا خطا دیگر کم نشود."},"q":{"en":"Gradient descent reduces…?","ru":"Градиентный спуск уменьшает…?","fa":"گرادیان کاهشی چه را کم می‌کند؟"},"o":[{"en":"The dataset","ru":"Датасет","fa":"دیتاست"},{"en":"The loss","ru":"Функцию потерь","fa":"تابع خطا"},{"en":"The learning rate","ru":"Скорость обучения","fa":"نرخ یادگیری"}],"a":1},{"t":{"en":"Honest errors","ru":"Честные ошибки","fa":"خطاهای صادقانه"},"b":{"en":"Point predictions lie by omission. Uncertainty quantification says how sure the model is — crucial near physical limits.","ru":"Точечный прогноз врёт умолчанием. Оценка неопределённости говорит, насколько модель уверена, — это важно у физических границ.","fa":"پیش‌بینی نقطه‌ای با سکوت دروغ می‌گوید. کمی‌سازی عدم‌قطعیت می‌گوید مدل چقدر مطمئن است."},"q":{"en":"UQ tells you…?","ru":"Оценка неопределённости говорит…?","fa":"کمی‌سازی عدم‌قطعیت چه می‌گوید؟"},"o":[{"en":"Training time","ru":"Время обучения","fa":"زمان آموزش"},{"en":"File size","ru":"Размер файла","fa":"حجم فایل"},{"en":"Model confidence","ru":"Уверенность модели","fa":"اطمینان مدل"}],"a":2},{"t":{"en":"Graphs of matter","ru":"Графы вещества","fa":"گراف‌های ماده"},"b":{"en":"Molecules are graphs: atoms are nodes, bonds are edges. Graph networks predict properties straight from structure.","ru":"Молекулы — это графы: атомы — узлы, связи — рёбра. Графовые сети предсказывают свойства прямо по структуре.","fa":"مولکول‌ها گراف‌اند: اتم‌ها گره و پیوندها یال‌اند. شبکه‌های گرافی ویژگی را از ساختار پیش‌بینی می‌کنند."},"q":{"en":"In a molecular graph, edges are…?","ru":"В молекулярном графе рёбра — это…?","fa":"در گراف مولکولی یال‌ها…؟"},"o":[{"en":"Bonds","ru":"Связи","fa":"پیوندها"},{"en":"Atoms","ru":"Атомы","fa":"اتم‌ها"},{"en":"Charges","ru":"Заряды","fa":"بارها"}],"a":0}); } catch (_) {}
const EDU_READS = {"c1":[{"t":"Russian cases at a glance","s":"Study guide","m":15,"q":"Russian nominative accusative cases examples"},{"t":"Cyrillic alphabet chart","s":"Study guide","m":10,"q":"Russian Cyrillic alphabet pronunciation chart"},{"t":"100 most common Russian words","s":"Study guide","m":20,"q":"100 most common Russian words beginners"}],"c2":[{"t":"Russian adjective declension tables","s":"Study guide","m":20,"q":"Russian adjective declension table masculine feminine neuter"},{"t":"Telling time in Russian","s":"Study guide","m":15,"q":"telling time in Russian hour rule"},{"t":"Verbs of motion: one direction or many","s":"Study guide","m":20,"q":"Russian verbs of motion unidirectional multidirectional explained"}],"c3":[{"t":"Russian aspect pairs list","s":"Study guide","m":20,"q":"Russian verbal aspect pairs imperfective perfective list"},{"t":"Accusative case endings","s":"Study guide","m":20,"q":"Russian accusative case endings masculine feminine animate"},{"t":"Reflexive verbs guide","s":"Study guide","m":15,"q":"Russian reflexive verbs sya explanation"}],"c4":[{"t":"Present perfect vs past simple","s":"Study guide","m":20,"q":"present perfect vs past simple for since explained"},{"t":"Articles a, an, the — rules","s":"Study guide","m":15,"q":"English articles a an the zero article rules examples"},{"t":"Reported speech backshift","s":"Study guide","m":20,"q":"English reported speech backshift say tell rules"}],"c5":[{"t":"OpenStax Anatomy & Physiology 2e","s":"OpenStax","m":30,"u":"https://openstax.org/details/books/anatomy-and-physiology-2e"},{"t":"Dental caries stages review","s":"Study guide","m":20,"q":"dental caries stages white spot pulpitis review"},{"t":"Bitewing radiography guide","s":"Study guide","m":20,"q":"bitewing radiograph interpretation enamel dentin guide"}],"c6":[{"t":"Machine Learning Crash Course","s":"Google","m":40,"u":"https://developers.google.com/machine-learning/crash-course"},{"t":"OpenStax Anatomy & Physiology 2e","s":"OpenStax","m":25,"u":"https://openstax.org/details/books/anatomy-and-physiology-2e"},{"t":"Federated learning in healthcare","s":"Study guide","m":25,"q":"federated learning healthcare review"}],"c7":[{"t":"Machine Learning Crash Course","s":"Google","m":35,"u":"https://developers.google.com/machine-learning/crash-course"},{"t":"Physics-informed neural networks","s":"Study guide","m":25,"q":"physics informed neural networks review"},{"t":"arXiv e-print archive","s":"arXiv","m":15,"u":"https://arxiv.org"}]};
const EDU_CAPS = {"c1":{"t":{"en":"Introduce yourself in writing","ru":"Представьтесь письменно","fa":"خودتان را کتبی معرفی کنید"},"b":{"en":"Write a 60-word self-introduction in Russian: name, origin, profession, one hobby. Use introductions, greetings and numbers from this course.","ru":"Напишите самопрезентацию на 60 слов: имя, откуда вы, профессия, одно хобби. Используйте приветствия, представление и числа из курса.","fa":"یک معرفی ۶۰ کلمه‌ای به روسی بنویسید: اسم، اهل کجا، شغل، یک سرگرمی. از سلام، معرفی و اعداد این دوره استفاده کنید."},"r":[{"en":"Introductions and greetings used correctly","ru":"Приветствия и представление верны","fa":"سلام و معرفی درست است"},{"en":"Numbers and key words spelled right","ru":"Числа и слова написаны верно","fa":"اعداد و واژه‌ها درست نوشته شده"},{"en":"Text is understandable throughout","ru":"Текст понятен целиком","fa":"متن کاملا قابل فهم است"}]},"c2":{"t":{"en":"My day, yesterday","ru":"Мой вчерашний день","fa":"دیروز من"},"b":{"en":"Write 10 sentences about yesterday: morning routine, one trip on foot, one trip by transport. Use past tense and time expressions.","ru":"Напишите 10 предложений о вчерашнем дне: утро, одна поездка пешком, одна на транспорте. Прошедшее время и время суток.","fa":"۱۰ جمله درباره دیروز بنویسید: صبحانه، یک رفت‌وآمد پیاده، یکی سواره. زمان گذشته و عبارت‌های زمانی."},"r":[{"en":"Past tense used throughout","ru":"Прошедшее время везде","fa":"زمان گذشته در همه‌جا"},{"en":"Motion verbs fit on-foot vs transport","ru":"Глаголы движения верны","fa":"فعل‌های حرکتی درست‌اند"},{"en":"Time expressions present","ru":"Есть обозначения времени","fa":"عبارت زمانی هست"}]},"c3":{"t":{"en":"Invitation and reply","ru":"Приглашение и ответ","fa":"دعوت و جواب"},"b":{"en":"Invite a friend in writing (accusative + motion verb), then write their reply using the opposite aspect. Two short texts.","ru":"Пригласите друга письменно (винительный падеж + глагол движения), затем напишите его ответ с другим видом. Два коротких текста.","fa":"دوستی را کتبی دعوت کنید (مفعولی + فعل حرکتی)، بعد جوابش را با وجه دیگر بنویسید. دو متن کوتاه."},"r":[{"en":"Accusative endings correct","ru":"Окончания винительного верны","fa":"پایان‌های مفعولی درست است"},{"en":"Aspects contrast process vs result","ru":"Виды различают процесс и результат","fa":"وجه‌ها فرایند و نتیجه را جدا می‌کنند"},{"en":"Both texts complete the task","ru":"Оба текста решают задачу","fa":"هر دو متن کار را انجام می‌دهند"}]},"c4":{"t":{"en":"Formal complaint email","ru":"Формальная жалоба","fa":"ایمیل رسمی شکایت"},"b":{"en":"Write a 120-word complaint email about a late delivery: conditionals, correct articles, formal tone throughout.","ru":"Напишите жалобу на 120 слов о поздней доставке: условные предложения, верные артикли, формальный тон.","fa":"یک ایمیل شکایت ۱۲۰ کلمه‌ای درباره تحویل دیرکرد بنویسید: شرطی‌ها، حرف تعریف درست، لحن رسمی."},"r":[{"en":"Conditionals structured correctly","ru":"Условные построены верно","fa":"جمله‌های شرطی درست‌اند"},{"en":"Articles correct throughout","ru":"Артикли верны везде","fa":"حرف تعریف همه‌جا درست است"},{"en":"Tone stays formal","ru":"Тон формальный","fa":"لحن رسمی است"}]},"c5":{"t":{"en":"Fictional caries case","ru":"Выдуманный случай кариеса","fa":"مورد فرضی پوسیدگی"},"b":{"en":"Educational exercise on a fictional patient: describe caries stage, justify it from theory, list treatment steps in order. Theory only — not clinical guidance.","ru":"Учебное задание на выдуманном пациенте: стадия кариеса, обоснование по теории, шаги лечения по порядку. Только теория.","fa":"تمرین آموزشی روی بیمار فرضی: مرحله پوسیدگی، استدلال از تئوری، گام‌های درمان به ترتیب. فقط تئوری."},"r":[{"en":"Stage matches theory","ru":"Стадия соответствует теории","fa":"مرحله با تئوری می‌خواند"},{"en":"Reasoning cites course concepts","ru":"Обоснование по курсу","fa":"استدلال از مفاهیم دوره است"},{"en":"Steps in correct order","ru":"Шаги в верном порядке","fa":"گام‌ها به ترتیب درست است"}]},"c6":{"t":{"en":"Screening AI proposal","ru":"Проект скринингового ИИ","fa":"پروپوزال غربالگری هوشمند"},"b":{"en":"Propose an AI screening aid: the task, what data it needs, one metric, one fairness check across groups, and how you would monitor it live.","ru":"Предложите ИИ-помощник скрининга: задача, нужные данные, одна метрика, одна проверка честности по группам и мониторинг вживую.","fa":"یک دستیار غربالگری پیشنهاد بدهید: کار، داده لازم، یک معیار، یک بررسی انصاف بین گروه‌ها و پایش زنده."},"r":[{"en":"Task and metric are concrete","ru":"Задача и метрика конкретны","fa":"کار و معیار مشخص است"},{"en":"Fairness check included","ru":"Проверка честности есть","fa":"بررسی انصاف هست"},{"en":"Monitoring plan present","ru":"План мониторинга есть","fa":"برنامه پایش هست"}]},"c7":{"t":{"en":"Surrogate proposal","ru":"Проект суррогата","fa":"پروپوزال جایگزین"},"b":{"en":"Pick a slow simulation you know: propose a surrogate model, how to validate it, which metric proves it, and one uncertainty note.","ru":"Возьмите медленную симуляцию: предложите суррогатную модель, как проверить, какая метрика докажет пользу, и замечание о неопределённости.","fa":"یک شبیه‌سازی کند انتخاب کنید: مدل جایگزین پیشنهاد بدهید، اعتبارسنجی، معیاری که فایده را ثابت کند و یک نکته عدم‌قطعیت."},"r":[{"en":"Surrogate approach is concrete","ru":"Подход конкретен","fa":"رویکرد مشخص است"},{"en":"Validation metric named","ru":"Метрика названа","fa":"معیار معلوم است"},{"en":"Uncertainty addressed","ru":"Неопределённость учтена","fa":"عدم‌قطعیت دیده شده"}]}};
try { EDU_LESSONS.c1.forEach(function(L, i){ var p = [{"b2":{"en":"Tip: the letter A looks like an upside-down V, and Д has little feet.","ru":"Подсказка: буква А похожа на перевёрнутую V без перекладины, а у Д есть ножки.","fa":"نکته: حرف А شبیه V وارونه است و Д پایه دارد."},"q2":{"en":"Type the letter that sounds like 'a'.","ru":"Наберите букву, звучащую как 'а'.","fa":"حرفی که مثل «آ» است را تایپ کنید."},"a2":{"en":"A","ru":"А","fa":"А"}},{"b2":{"en":"In chat apps friends often shorten it to priv — but learn the full form first.","ru":"В переписке друзья пишут «прив», но сначала выучите полную форму.","fa":"در چت دوستان «прив» می‌نویسند، ولی اول شکل کامل را یاد بگیرید."},"q2":{"en":"Type how friends greet.","ru":"Наберите дружеское приветствие.","fa":"سلام دوستانه را تایپ کنید."},"a2":{"en":"Привет","ru":"Привет","fa":"Привет"}},{"b2":{"en":"Russians count on fingers starting with a fist: one pops the pinky.","ru":"Русские считают, начиная с кулака: первым разгибают мизинец.","fa":"روس‌ها با مشت بسته می‌شمرند: اول انگشت کوچک باز می‌شود."},"q2":{"en":"Type 'three' in Russian.","ru":"Наберите «три».","fa":"«سه» را به روسی تایپ کنید."},"a2":{"en":"Три","ru":"Три","fa":"Три"}},{"b2":{"en":"Stress matters: the castle and the lock share letters but not stress.","ru":"Ударение решает: замок как крепость и замок как запор — одни буквы, разные слова.","fa":"تکیه مهم است: замок (قلعه) و замок (قفل) — حروف یکی، معنا جدا."},"q2":{"en":"Type 'my name is' in Russian.","ru":"Наберите «меня зовут».","fa":"«اسم من است» را تایپ کنید."},"a2":{"en":"Меня зовут","ru":"Меня зовут","fa":"Меня зовут"}},{"b2":{"en":"Add -te for plural or polite requests: skazhite, pozhaluysta.","ru":"Для вежливости и множественного числа добавляйте -те: скажите, пожалуйста.","fa":"برای ادب و جمع ـته بگذارید: скажите، пожалуйста."},"q2":{"en":"Type 'thank you' in Russian.","ru":"Наберите «спасибо».","fa":"«متشکرم» را به روسی تایپ کنید."},"a2":{"en":"Спасибо","ru":"Спасибо","fa":"Спасибо"}},{"b2":{"en":"Kto is for people, chto is for things — never mix them.","ru":"Кто — про людей, что — про вещи, не путайте.","fa":"Кто برای آدم و что برای چیز است — قاطی نکنید."},"q2":{"en":"Type the question word for things.","ru":"Наберите вопросительное слово про вещи.","fa":"واژه پرسشی چیزها را تایپ کنید."},"a2":{"en":"Что","ru":"Что","fa":"Что"}}][i]; if (p) { L.b.en += ' ' + p.b2.en; L.b.ru += ' ' + p.b2.ru; L.b.fa += ' ' + p.b2.fa; L.q2 = p.q2; L.a2 = p.a2; } }); } catch (_) {}
try { EDU_LESSONS.c2.forEach(function(L, i){ var p = [{"b2":{"en":"Spot the ending: -a or -ya usually signals the gender.","ru":"Смотрите на окончание: -а или -я подскажут род.","fa":"به پایان نگاه کنید: ـа یا ـя جنس را لو می‌دهد."},"q2":{"en":"Type 'book' in the dictionary form.","ru":"Наберите «книга» в словарной форме.","fa":"«کتاب» را به شکل واژه‌نامه‌ای تایپ کنید."},"a2":{"en":"книга","ru":"книга","fa":"книга"}},{"b2":{"en":"Commute sentence: in the morning by bus, in the evening on foot.","ru":"Фраза для дороги: утром на автобусе, вечером пешком.","fa":"جمله رفت‌وآمد: صبح با اتوبوس، عصر پیاده."},"q2":{"en":"By bus: type the right verb (I …).","ru":"На автобусе: наберите верный глагол.","fa":"با اتوبوس: فعل درست را تایپ کنید."},"a2":{"en":"еду","ru":"еду","fa":"еду"}},{"b2":{"en":"Tricky pair: she read a book, he read a newspaper — endings must agree.","ru":"Хитрость: она читала книгу, он читал газету — окончания согласуются.","fa":"نکته: она читала книгу، он читал газету — پایان‌ها باید بخوانند."},"q2":{"en":"Type 'she read' in one feminine word.","ru":"Наберите «она читала» одним словом.","fa":"«او خواند» مونث را یک‌کلمه‌ای تایپ کنید."},"a2":{"en":"читала","ru":"читала","fa":"читала"}},{"b2":{"en":"Mnemonic: novy sounds like novel — a novel house, a novel book.","ru":"Запоминалка: новый звучит как novel — новый дом, новая книга.","fa":"کمک‌حافظه: новый مثل novel انگلیسی است."},"q2":{"en":"Type the feminine word for 'new'.","ru":"Наберите женское слово «новый».","fa":"واژه مونث «جدید» را تایپ کنید."},"a2":{"en":"новая","ru":"новая","fa":"новая"}},{"b2":{"en":"At the station you hear: the train leaves at five.","ru":"На вокзале слышно: поезд уходит в пять часов.","fa":"در ایستگاه می‌شنوید: قطار ساعت پنج می‌رود."},"q2":{"en":"Type the word used with five.","ru":"Наберите слово после «пять».","fa":"واژه بعد از «پنج» را تایپ کنید."},"a2":{"en":"часов","ru":"часов","fa":"часов"}},{"b2":{"en":"Diary line: yesterday I walked to the shop, she travelled to Kazan.","ru":"Строка из дневника: вчера я ходил в магазин, а она ездила в Казань.","fa":"خط خاطرات: دیروز به مغازه رفتم و او به کازان سفر کرد."},"q2":{"en":"Type 'I walked' (masculine, on foot, one word).","ru":"Наберите «я ходил» одним словом.","fa":"«پیاده رفتم» مذکر را یک‌کلمه‌ای تایپ کنید."},"a2":{"en":"ходил","ru":"ходил","fa":"ходил"}}][i]; if (p) { L.b.en += ' ' + p.b2.en; L.b.ru += ' ' + p.b2.ru; L.b.fa += ' ' + p.b2.fa; L.q2 = p.q2; L.a2 = p.a2; } }); } catch (_) {}
try { EDU_LESSONS.c3.forEach(function(L, i){ var p = [{"b2":{"en":"Test yourself: I read now versus I will have read, with the result built in.","ru":"Проверьте себя: я читаю сейчас, а я прочитаю — уже с результатом.","fa":"خودتان را بسنجید: я читаю (الان) در برابر я прочитаю (خواهم خواند)."},"q2":{"en":"Type the verb for finished reading.","ru":"Наберите глагол дочитанного чтения.","fa":"فعل خواندن تمام‌شده را تایپ کنید."},"a2":{"en":"прочитал","ru":"прочитал","fa":"прочитал"}},{"b2":{"en":"Word order is flexible: the music pleases me, either way round.","ru":"Порядок свободный: музыка мне нравится и мне нравится музыка — одно и то же.","fa":"ترتیب آزاد است: هر دو چینش یک معنا می‌دهد."},"q2":{"en":"Type 'I like' the Russian way (two words).","ru":"Наберите «мне нравится».","fa":"«خوشم می‌آید» را به روسی تایپ کنید."},"a2":{"en":"мне нравится","ru":"мне нравится","fa":"мне нравится"}},{"b2":{"en":"At the door Russians say they left — and they are gone.","ru":"У двери говорят «я ушёл» — меня уже нет.","fa":"دم در می‌گویند رفتم — و دیگر نیستم."},"q2":{"en":"Type 'leave!' as a command to a friend.","ru":"Наберите приказ другу «уйди».","fa":"«برو!» را به دوست تایپ کنید."},"a2":{"en":"уйди","ru":"уйди","fa":"уйди"}},{"b2":{"en":"City names change too: I love Moscow, with the new ending.","ru":"Города тоже меняются: я люблю Москву, а не Москва.","fa":"شهرها هم عوض می‌شوند: я люблю Москву نه Москва."},"q2":{"en":"Type 'mama' as a direct object.","ru":"Наберите «маму» как дополнение.","fa":"«مامان را» به‌عنوان مفعول تایپ کنید."},"a2":{"en":"маму","ru":"маму","fa":"маму"}},{"b2":{"en":"Signal words: already loves the perfective, always loves the imperfective.","ru":"Слова-маркеры: уже любит совершенный вид, всегда — несовершенный.","fa":"نشانه‌ها: уже عاشق وجه کامل است و всегда عاشق ناقص."},"q2":{"en":"Type the perfective 'I did it' (one word).","ru":"Наберите совершенное «я сделал».","fa":"«تمامش کردم» کامل را تایپ کنید."},"a2":{"en":"сделал","ru":"сделал","fa":"сделал"}},{"b2":{"en":"Morning routine: wash up, get dressed, have breakfast.","ru":"Утренняя рутина: я умываюсь, одеваюсь и завтракаю.","fa":"روتین صبح: می‌شویم، لباس می‌پوشم و صبحانه می‌خورم."},"q2":{"en":"Type 'I study' in Russian (one word).","ru":"Наберите «я учусь» одним словом.","fa":"«درس می‌خوانم» را یک‌کلمه‌ای تایپ کنید."},"a2":{"en":"учусь","ru":"учусь","fa":"учусь"}}][i]; if (p) { L.b.en += ' ' + p.b2.en; L.b.ru += ' ' + p.b2.ru; L.b.fa += ' ' + p.b2.fa; L.q2 = p.q2; L.a2 = p.a2; } }); } catch (_) {}
try { EDU_LESSONS.c4.forEach(function(L, i){ var p = [{"b2":{"en":"Signal words: ever, never, just, already, yet.","ru":"Маркеры: ever, never, just, already, yet.","fa":"نشانه‌ها: ever، never، just، already، yet."},"q2":{"en":"Type the missing word: 'I have ___ there.'","ru":"Впишите пропуск: 'I have ___ there.'","fa":"جای خالی: 'I have ___ there.'"},"a2":{"en":"been","ru":"been","fa":"been"}},{"b2":{"en":"Memory hook: will goes in the result clause, never in the if-clause.","ru":"Запомните: will — в главной части, никогда в if.","fa":"حفظ کنید: will در جمله نتیجه می‌آید، نه در if."},"q2":{"en":"Type the missing word: 'If she ___ , we will wait.'","ru":"Впишите пропуск: 'If she ___ , we will wait.'","fa":"جای خالی: 'If she ___ , we will wait.'"},"a2":{"en":"comes","ru":"comes","fa":"comes"}},{"b2":{"en":"Same verb, new meaning: give up, give in, give away — learn pairs, not words.","ru":"Тот же глагол, новый смысл: учите пары, а не слова.","fa":"همان فعل، معنای تازه: ترکیب‌ها را یاد بگیرید نه تک‌واژه‌ها."},"q2":{"en":"Type the missing word: 'Turn ___ the light.'","ru":"Впишите пропуск: 'Turn ___ the light.'","fa":"جای خالی: 'Turn ___ the light.'"},"a2":{"en":"on","ru":"on","fa":"on"}},{"b2":{"en":"Classic mistake: 'since two years' is wrong — use for.","ru":"Классическая ошибка: since two years неверно — нужно for.","fa":"اشتباه کلاسیک: since two years غلط است — for بزنید."},"q2":{"en":"Type the missing word: '___ 2020, we have lived here.'","ru":"Впишите пропуск: '___ 2020, we have lived here.'","fa":"جای خالی: '___ 2020, we have lived here.'"},"a2":{"en":"Since","ru":"Since","fa":"Since"}},{"b2":{"en":"Say it aloud: the sun, the moon — but breakfast, never the breakfast.","ru":"Произнесите: the sun, the moon — но breakfast без the.","fa":"بلند بگویید: the sun و the moon — ولی breakfast بدون the."},"q2":{"en":"Type the missing word: '___ sun rises in the east.'","ru":"Впишите пропуск: '___ sun rises in the east.'","fa":"جای خالی: '___ sun rises in the east.'"},"a2":{"en":"The","ru":"The","fa":"The"}},{"b2":{"en":"Business line: she told the client the goods had arrived.","ru":"Деловая фраза: she told the client the goods had arrived.","fa":"جمله کاری: she told the client the goods had arrived."},"q2":{"en":"Type the missing word: 'She ___ me to wait.'","ru":"Впишите пропуск: 'She ___ me to wait.'","fa":"جای خالی: 'She ___ me to wait.'"},"a2":{"en":"told","ru":"told","fa":"told"}}][i]; if (p) { L.b.en += ' ' + p.b2.en; L.b.ru += ' ' + p.b2.ru; L.b.fa += ' ' + p.b2.fa; L.q2 = p.q2; L.a2 = p.a2; } }); } catch (_) {}
try { EDU_LESSONS.c5.forEach(function(L, i){ var p = [{"b2":{"en":"Exam fact: enamel is the hardest substance in the human body.","ru":"Факт для экзамена: эмаль — самое твёрдое вещество в теле человека.","fa":"نکته امتحانی: مینا سخت‌ترین ماده بدن انسان است."},"q2":{"en":"Type the layer that holds the nerve.","ru":"Наберите слой с нервом.","fa":"لایه‌ای که عصب دارد را تایپ کنید."},"a2":{"en":"Pulp","ru":"Пульпа","fa":"پالپ"}},{"b2":{"en":"Rule of thumb: pain that wakes you at night usually means the pulp.","ru":"Правило: ночная боль обычно означает пульпу.","fa":"قاعده: دردی که شب بیدارتان کند معمولا یعنی پالپ."},"q2":{"en":"Type what comes after a cavity.","ru":"Наберите, что идёт после полости.","fa":"بعد از حفره چه می‌آید؟ تایپ کنید."},"a2":{"en":"Pulpitis","ru":"Пульпит","fa":"پالپیت"}},{"b2":{"en":"Chairside phrase: warn the patient before the needle, then work pain-free.","ru":"Фраза у кресла: предупредите пациента перед уколом, затем работайте без боли.","fa":"جمله کنار صندلی: قبل از سوزن به بیمار هشدار بدهید، بعد بدون درد کار کنید."},"q2":{"en":"Type what lidocaine blocks.","ru":"Наберите, что блокирует лидокаин.","fa":"لیدوکائین چه را قطع می‌کند؟ تایپ کنید."},"a2":{"en":"Pain","ru":"Боль","fa":"درد"}},{"b2":{"en":"Logbook line: dated pouches, 134 degrees, 18 minutes.","ru":"Строка журнала: крафт-пакеты с датой, 134 градуса, 18 минут.","fa":"سطر دفتر: پاکت‌ها تاریخ‌دار، ۱۳۴ درجه، ۱۸ دقیقه."},"q2":{"en":"Type the sterilization temperature number.","ru":"Наберите число градусов стерилизации.","fa":"عدد دمای استریل را تایپ کنید."},"a2":{"en":"134","ru":"134","fa":"۱۳۴"}},{"b2":{"en":"Reading order: compare left and right sides first, then zoom into suspicious spots.","ru":"Порядок чтения: сначала сравните стороны, потом увеличьте подозрительные места.","fa":"ترتیب خواندن: اول دو طرف را مقایسه کنید، بعد نقاط مشکوک را بزرگ کنید."},"q2":{"en":"Type the warning sign on the film (two words).","ru":"Наберите тревожный знак на снимке (два слова).","fa":"نشانه هشدار روی فیلم را تایپ کنید (دو واژه)."},"a2":{"en":"Dark shadow","ru":"Тёмная тень","fa":"سایه تیره"}},{"b2":{"en":"Common fault: curing in one thick blob shrinks and leaks — always layer it.","ru":"Частая ошибка: толстый слой даёт усадку — кладите слоями.","fa":"خطای رایج: لایه ضخیم جمع می‌شود — لایه‌لایه بگذارید."},"q2":{"en":"Type what goes on right after etching.","ru":"Наберите, что идёт сразу после травления.","fa":"بعد از اچ چه می‌آید؟ تایپ کنید."},"a2":{"en":"Bond","ru":"Бонд","fa":"باند"}}][i]; if (p) { L.b.en += ' ' + p.b2.en; L.b.ru += ' ' + p.b2.ru; L.b.fa += ' ' + p.b2.fa; L.q2 = p.q2; L.a2 = p.a2; } }); } catch (_) {}
try { EDU_LESSONS.c6.forEach(function(L, i){ var p = [{"b2":{"en":"Number to remember: one model can scan thousands of X-rays per hour.","ru":"Число для памяти: одна модель смотрит тысячи снимков в час.","fa":"عدد مهم: یک مدل در ساعت هزاران عکس می‌بیند."},"q2":{"en":"The scans are ___-rays. Type the missing letter.","ru":"Наберите пропущенную букву: ___-rays.","fa":"حرف گمشده را تایپ کنید: ___-rays."},"a2":{"en":"X","ru":"X","fa":"X"}},{"b2":{"en":"Example abbreviation: MI in notes usually maps to myocardial infarction.","ru":"Пример: MI в записях обычно означает инфаркт миокарда.","fa":"مثال: MI در یادداشت‌ها معمولا یعنی سکته قلبی."},"q2":{"en":"Type what clinical NLP produces (plural).","ru":"Наберите, что выдаёт клинический NLP.","fa":"خروجی پردازش زبان بالینی را تایپ کنید."},"a2":{"en":"Codes","ru":"Коды","fa":"کدها"}},{"b2":{"en":"Exam trap: 99% accuracy means nothing if the disease is 1 in 1000.","ru":"Ловушка экзамена: 99% точности ничего не значат при болезни 1 на 1000.","fa":"تله امتحان: دقت ۹۹٪ هیچ است اگر بیماری ۱ در ۱۰۰۰ باشد."},"q2":{"en":"Type the opposite of specificity.","ru":"Наберите антоним специфичности.","fa":"متضاد ویژگی را تایپ کنید."},"a2":{"en":"Sensitivity","ru":"Чувствительность","fa":"حساسیت"}},{"b2":{"en":"Real example: twenty hospitals trained one pneumonia model, zero records moved.","ru":"Реальный пример: двадцать больниц обучили одну модель пневмонии, ноль записей перемещено.","fa":"مثال واقعی: بیست بیمارستان یک مدل ذات‌الریه ساختند، صفر پرونده جابه‌جا شد."},"q2":{"en":"Type what travels (two words).","ru":"Наберите, что путешествует (два слова).","fa":"چه چیزی جابه‌جا می‌شود؟ تایپ کنید (دو واژه)."},"a2":{"en":"Weight updates","ru":"Обновления весов","fa":"به‌روزرسانی وزن‌ها"}},{"b2":{"en":"Checklist item: always report metrics per age band before launch.","ru":"Пункт чек-листа: метрики по возрастам — до запуска.","fa":"مورد چک‌لیست: معیارها به تفکیک سن، قبل از انتشار."},"q2":{"en":"Type the group at risk.","ru":"Наберите группу риска.","fa":"گروه در خطر را تایپ کنید."},"a2":{"en":"Minority","ru":"Меньшинство","fa":"اقلیت"}},{"b2":{"en":"Ops rule: alert when weekly accuracy drops two points in a row.","ru":"Правило: алерт при падении точности две недели подряд.","fa":"قاعده: وقتی دقت دو هفته پشت هم افتاد هشدار بده."},"q2":{"en":"Type what you watch live.","ru":"Наберите, за чем следят вживую.","fa":"چه چیزی را زنده پایش می‌کنید؟ تایپ کنید."},"a2":{"en":"Predictions","ru":"Предсказания","fa":"پیش‌بینی‌ها"}}][i]; if (p) { L.b.en += ' ' + p.b2.en; L.b.ru += ' ' + p.b2.ru; L.b.fa += ' ' + p.b2.fa; L.q2 = p.q2; L.a2 = p.a2; } }); } catch (_) {}
try { EDU_LESSONS.c7.forEach(function(L, i){ var p = [{"b2":{"en":"Scale check: a full run costs 10,000 CPU-hours; a surrogate answers in seconds.","ru":"Масштаб: полный расчёт — 10 000 CPU-часов, суррогат отвечает за секунды.","fa":"مقیاس: اجرای کامل ۱۰٬۰۰۰ ساعت CPU، جایگزین در چند ثانیه جواب می‌دهد."},"q2":{"en":"Type why surrogates exist (one word).","ru":"Наберите, зачем суррогаты, одним словом.","fa":"چرا جایگزین؟ یک واژه تایپ کنید."},"a2":{"en":"Speed","ru":"Скорость","fa":"سرعت"}},{"b2":{"en":"Example loss: data mismatch plus law violation, weighted.","ru":"Пример функции потерь: невязка плюс нарушение закона, со весами.","fa":"مثال تابع خطا: اختلاف داده به‌علاوه نقض قانون، وزن‌دار."},"q2":{"en":"Type what guides a PINN (two words).","ru":"Наберите, что ведёт PINN (два слова).","fa":"هدایتگر PINN را تایپ کنید (دو واژه)."},"a2":{"en":"Physical laws","ru":"Законы физики","fa":"قوانین فیزیک"}},{"b2":{"en":"Scale check: 40 million collisions per second at full power.","ru":"Масштаб: 40 миллионов столкновений в секунду на полной мощности.","fa":"مقیاس: ۴۰ میلیون برخورد در ثانیه با توان کامل."},"q2":{"en":"Type what is filtered (two words).","ru":"Наберите, что отфильтровывают (два слова).","fa":"چه چیزی غربال می‌شود؟ تایپ کنید (دو واژه)."},"a2":{"en":"Rare events","ru":"Редкие события","fa":"رویدادهای نادر"}},{"b2":{"en":"Starter code: weights random, learning rate 0.001, patience 10 epochs.","ru":"Стартовый код: веса случайны, скорость 0.001, терпение 10 эпох.","fa":"کد شروع: وزن‌ها تصادفی، نرخ ۰٫۰۰۱، صبر ۱۰ دوره."},"q2":{"en":"Type what shrinks (one word).","ru":"Наберите, что уменьшается.","fa":"چه چیزی کم می‌شود؟ تایپ کنید."},"a2":{"en":"Error","ru":"Ошибка","fa":"خطا"}},{"b2":{"en":"Calibration line: 70% sure must be right about 7 times in 10.","ru":"Калибровка: уверенность 70% должна сбываться 7 раз из 10.","fa":"کالیبراسیون: اطمینان ۷۰٪ باید حدود ۷ بار از ۱۰ درست باشد."},"q2":{"en":"Type what UQ reports (one word).","ru":"Наберите, что сообщает UQ.","fa":"خروجی UQ را تایپ کنید."},"a2":{"en":"Confidence","ru":"Уверенность","fa":"اطمینان"}},{"b2":{"en":"Try it: water has 3 atoms and 2 bonds — a tiny graph.","ru":"Попробуйте: у воды 3 атома и 2 связи — крошечный граф.","fa":"امتحان کنید: آب ۳ اتم و ۲ پیوند دارد — یک گراف کوچک."},"q2":{"en":"Type the nodes.","ru":"Наберите узлы.","fa":"گره‌ها را تایپ کنید."},"a2":{"en":"Atoms","ru":"Атомы","fa":"اتم‌ها"}}][i]; if (p) { L.b.en += ' ' + p.b2.en; L.b.ru += ' ' + p.b2.ru; L.b.fa += ' ' + p.b2.fa; L.q2 = p.q2; L.a2 = p.a2; } }); } catch (_) {}

EDU_LESSONS.c8 = [
  { t: { en: "Vectors and the dot product" },
    b: { en: "## Preamble\nMachine learning runs on vectors. Every image, sentence, and sensor reading becomes a list of numbers before a model can touch it. This lesson makes that list concrete: what it is, how lists combine, and how a single number - the dot product - measures agreement.\n## Components and operations\n**Component:** one entry. `v = [2, -1, 4]` lives in three dimensions.\n**Addition** works entry by entry: `[1,2] + [3,-1] = [4,1]`. **Scaling** stretches: `2 * [1,2] = [2,4]`.\n## The dot product\nMultiply matching entries, then add everything: `[2,-1,4] . [3,0,-2] = 2*3 + (-1)*0 + 4*(-2) = -2`.\n## Geometry: what the sign means\n- **Positive:** pointing the same way. `[1,1] . [2,2] = 4` is strong agreement.\n- **Zero:** perpendicular. `[1,0] . [0,1] = 0` means unrelated.\n- **Negative:** opposite. `[1,0] . [-1,0] = -1`.\nA prediction is often just `weights . features + bias`: agreement between what the model looks for and what it sees.\n## Misconceptions\n- The result is a single **scalar**, not a vector. Skipping the final add is a different operation.\n- A zero dot product means perpendicular, not broken. Unrelated features score zero, and that is informative.\n## Exercises\n1. Compute `[3,1] . [2,-2]` on paper (the mini-build below checks you).\n2. Find two vectors with a negative dot product and explain the geometry in one sentence.\n## References\n- [UW mathematics of ML](http://mathofml.cs.washington.edu/) - vectors and geometry lectures.\n- [Stanford CS229 notes](http://cs229.stanford.edu/) - linear algebra review.\n## Your turn\nDo the mini-build, then open Project P1: one gradient step, by hand and in code." },
    obj: ["Add and scale vectors", "Compute a dot product by hand", "Interpret sign and size geometrically"],
    lo: ["O1"], src: ["uw-math"],
    q: { en: "Dot product [1,2] with [3,4]?" },
    o: [{ en: "7" }, { en: "10" }, { en: "11" }], a: 2,
    q2: { en: "Type the dot product of [1,2] and [3,4]." }, a2: { en: "11" },
    num: { p: { en: "Compute [2,-1,4] dot [3,0,-2]. Type the number." }, ans: -2, tol: 0 },
    why: { en: "Dot product multiplies matching components and adds: 1*3 + 2*4 = 11. One number measures alignment." },
    lv: { q: "foundation", q2: "application", num: "analysis" }, mini: { t: { en: "Mini-build: paper dot product" }, d: { en: "Compute [3,1] dot [2,-2] on paper, then type it here to verify your method." }, a: { en: "4" } } },
  { t: { en: "Derivatives in one line" },
    b: { en: "## Preamble\nTraining moves weights downhill, and downhill is defined by slopes. Before vectors of slopes (gradients), master the slope of one line: the derivative. Everything in this stage is this idea, repeated at scale.\n## Slope as a number\nThe derivative is how fast `f(x)` changes when `x` moves.\n**Power rule:** if `f(x) = x^n` then `f prime = n*x^(n-1)`. Apply term by term.\n## Worked example\n`f(x) = 3x^2 + 2x + 1` gives `f prime = 6x + 2`, so at `x = 2` the slope is **14**.\nSecond check: `g(x) = x^3 - 2x` gives `g prime = 3x^2 - 2`, so `g prime(1) = 1`. Positive: rising through that point.\n- **Positive slope:** rising. **Negative:** falling. **Zero:** flat spot, a candidate minimum or maximum.\n## Why it matters\nThe gradient tells each weight which way to move. No derivatives, no training. The chain rule extends this one-line idea to nested functions - that extension is literally backpropagation, covered in Stage 6.\n## Misconceptions\n- `f prime(2) = 14` is the slope **at** x = 2, not the value `f(2)`. Slope and height are different facts.\n- A zero derivative marks a flat spot, not necessarily a minimum. It can be a maximum or a plateau.\n## Exercises\n1. Differentiate `h(x) = 2x^2 - x` and evaluate at `x = 2`. (Mini-build checks you: expect 7.)\n2. Sketch `f(x) = x^2 - 4x` and mark where the slope is negative, zero, positive.\n## References\n- [Stanford CS229 notes](http://cs229.stanford.edu/) - math review chapter.\n- [UW mathematics of ML](http://mathofml.cs.washington.edu/) - calculus for ML lectures." },
    obj: ["Apply the power rule", "Evaluate a derivative at a point", "Read slope sign correctly"],
    lo: ["O1"], src: ["uw-math"],
    q: { en: "f(x) = x^2. What is f prime(x)?" },
    o: [{ en: "x" }, { en: "2x" }, { en: "x^2" }], a: 1,
    q2: { en: "f(x) = x^2. Type f prime at x = 3." }, a2: { en: "6" },
    num: { p: { en: "f(x) = 3x^2 + 2x + 1. Type f prime at x = 2." }, ans: 14, tol: 0 },
    why: { en: "Power rule: d/dx x^2 = 2x, so f prime at 3 is 6, at 2 is 14. Slope at a point, not the height." },
    lv: { q: "foundation", q2: "application", num: "analysis" }, mini: { t: { en: "Mini-build: new parabola" }, d: { en: "For f(x) = 2x^2 - x, compute f prime at x = 2 on paper, then type it." }, a: { en: "7" } } },
  { t: { en: "Gradients and downhill steps" },
    b: { en: "## Preamble\nOne weight needs one slope. Real models have thousands, so we stack all slopes into a vector - the gradient - and step the whole vector downhill at once. This lesson derives that step and runs it by hand.\n## The gradient vector\nThe **gradient** collects every partial derivative: one slope per weight. For `f(w) = (w-5)^2`, the gradient is the single number `2*(w-5)`.\n## The update rule\nRepeat one line: `w := w - lr * grad`, where `lr` is the learning rate. The gradient points uphill (steepest increase), so descent subtracts it.\n## Worked example\nStart `w = 2`. Gradient `2*(2-5) = -6`. With `lr = 0.1`: `w = 2 - 0.1*(-6) = 2.6`. Closer to the minimum at 5.\nKeep going: gradient at 2.6 is `-4.8`, so `w = 3.08`; then gradient `-3.84`, so `w = 3.464`. Steps shrink as the slope flattens - convergence you can watch.\n## Learning-rate analysis\n- **Small lr:** crawls safely, wastes time.\n- **Large lr:** overshoots, oscillates, can diverge past the minimum forever.\n- **Stochastic (SGD):** estimate the gradient from one sample, not all. Noisy but fast. Fix the seed to make it deterministic.\n- **Batch vs mini-batch:** full data (exact, slow), one sample (noisy, fast), small groups (the practical middle).\n## Misconceptions\n- The gradient is not the direction to move; it is the direction of steepest increase.\n- Fewer iterations is not always better. Stopping early can underfit; never stopping wastes compute.\n## Exercises\n1. From `w = 0`, gradient `-4`, `lr = 0.5`: one step on paper. (Mini-build checks you.)\n2. With `lr = 1.0` on the worked example, compute two steps and explain what goes wrong.\n## References\n- [Build your own framework (Microsoft)](https://github.com/microsoft/AI-For-Beginners/tree/main/lessons/3-NeuralNetworks/04-OwnFramework) - perceptron and MLP from scratch plus lab.\n- [Frameworks and overfitting (Microsoft)](https://github.com/microsoft/AI-For-Beginners/tree/main/lessons/3-NeuralNetworks/05-Frameworks) - PyTorch/Keras intro notebooks." },
    obj: ["Compute a partial-style gradient", "Apply one GD update by hand", "Explain the learning-rate trade-off"],
    lo: ["O1"], src: ["ms-own"],
    q: { en: "Gradient descent steps in which direction?" },
    o: [{ en: "Along the gradient" }, { en: "Against the gradient" }, { en: "Across the gradient" }], a: 1,
    q2: { en: "w = 4, grad = 6, lr = 0.1. Type the new w." }, a2: { en: "3.4" },
    num: { p: { en: "f(w) = (w-5)^2, w = 2, lr = 0.1. Type w after one step." }, ans: 2.6, tol: 0.01 },
    why: { en: "Step against the gradient: 2 - 0.1*(-6) = 2.6. The gradient itself points uphill." },
    lv: { q: "application", q2: "analysis", num: "transfer" }, mini: { t: { en: "Mini-build: uphill start" }, d: { en: "Start w = 0 with gradient -4 and lr = 0.5. One step on paper, then type the new w." }, a: { en: "2" } } },
  { t: { en: "Probability that means something" },
    b: { en: "## Preamble\nModels do not output truths; they output bets. Probability is the language of bets, and misreading it causes the most expensive mistakes in applied ML: false alarms, phantom patterns, overconfident systems.\n## Counting chances\n`P = favorable / total`. Three red balls in ten: `P(red) = 0.3`.\n**Expected value** weights outcomes: `E[X] = sum x*P(x)`. A fair die averages 3.5 - a value it never lands on.\n**Conditional** `P(A|B)` reads 'A given B' and updates beliefs with evidence.\n## The base-rate trap, fully worked\nDisease in 1 of 1000. Test is 99% accurate both ways. You test positive. How worried?\n- True positives: `0.99 * 0.001 = 0.00099`.\n- False positives: `0.01 * 0.999 = 0.00999`.\n- Your real chance: `0.00099 / (0.00099 + 0.00999)`, about **9%**. Not 99%. Always multiply by the base rate first.\n## Calibration\nModels output probabilities. Calibration asks: is '70% sure' right about 7 times in 10? An honest model says how sure it is - crucial near physical and medical limits.\n## Misconceptions\n- 99% accuracy does not mean a positive result is 99% likely.\n- The MAPE-style relative metrics fix scale blindness that MAE hides: an error of 5000 means nothing until you know the typical income.\n## Exercises\n1. A bag holds 1 red and 3 blue balls. Compute `P(blue)`. (Mini-build checks you.)\n2. Recompute the disease example with a 1-in-100 prior. How does the answer change, and why?\n## References\n- [Stanford CS229 notes](http://cs229.stanford.edu/) - probability review and MLE.\n- [UW mathematics of ML](http://mathofml.cs.washington.edu/) - probability for ML lectures." },
    obj: ["Compute simple probabilities", "Apply base rates to test results", "Define expected value"],
    lo: ["O1"], src: ["cs229"],
    q: { en: "A 99%-accurate test, disease 1 in 1000. Most positives are...?" },
    o: [{ en: "True cases" }, { en: "False alarms" }, { en: "Invalid tests" }], a: 1,
    q2: { en: "Type P(heads) for a fair coin, as a decimal." }, a2: { en: "0.5" },
    num: { p: { en: "Bag: 3 red, 7 blue. Type P(red) as a decimal." }, ans: 0.3, tol: 0.001 },
    why: { en: "Favorable over total: 3 red in 10 is 0.3. For tests, always multiply by the base rate first." },
    lv: { q: "foundation", q2: "analysis", num: "transfer" }, mini: { t: { en: "Mini-build: uneven bag" }, d: { en: "A bag holds 1 red and 3 blue balls. Type P(blue) as a decimal." }, a: { en: "0.75" } } },
  { t: { en: "Samples, means, uncertainty" },
    b: { en: "## Preamble\nOne measurement proves nothing; averages prove a lot. This lesson turns raw samples into honest estimates, quantifies the remaining wobble, and separates fixable noise from permanent bias.\n## Means and error bars\nSample mean `(4+6+8)/3 = 6` estimates the population mean. Error shrinks like `1/sqrt(n)`: four times the data halves the wobble, because the variance of the mean is `s^2/n`.\nWorked: spread `s = 2` with `n = 100` samples gives standard error `0.2`. With 4 samples it would be `1.0`.\n## Ranges, not guarantees\nA **confidence interval** reports plausible values, not a promise about one sample. Read it as 'values compatible with the data', never as certainty.\n## Bias is not noise\nA broken scale misreads every time. No sample size fixes bias - only a better instrument does. More data cures variance; only better process cures bias.\n## Measure honestly\n- Tune on one split, report on another you never tuned.\n- Train / validation / test splits exist for exactly this reason.\n- Leakage (test information sneaking into training) silently inflates every metric.\n## Exercises\n1. Values 5, 5, 5, 9: compute the mean and explain which value drags it. (Mini-build checks you.)\n2. With `s = 4`, how many samples for standard error 0.5? Show the square-root math.\n## References\n- [Stanford CS229 notes](http://cs229.stanford.edu/) - estimation and generalization.\n- [Data-centric AI (MIT)](https://dcai.csail.mit.edu/) - data quality lectures and labs." },
    obj: ["Compute a sample mean", "Explain 1/sqrt(n) error shrinkage", "Separate bias from variance"],
    lo: ["O1"], src: ["cs229"],
    q: { en: "Quadrupling data changes noise by...?" },
    o: [{ en: "Removes it" }, { en: "Halves it" }, { en: "Doubles it" }], a: 1,
    q2: { en: "Values 2, 4, 9. Type the mean." }, a2: { en: "5" },
    num: { p: { en: "Values 4, 6, 8. Type the sample mean." }, ans: 6, tol: 0 },
    why: { en: "Mean is sum over count. Bigger samples shrink noise like 1/sqrt(n) but never fix bias." },
    lv: { q: "application", q2: "analysis", num: "transfer" }, mini: { t: { en: "Mini-build: lopsided mean" }, d: { en: "Values 5, 5, 5, 9. Compute the mean on paper, then type it." }, a: { en: "6" } } },
  { t: { en: "Loss landscapes and convergence" },
    b: { en: "## Preamble\nTraining minimizes a surface: position is weights, height is error. This lesson reads that landscape, diagnoses sick training runs, previews the two great fixes (regularization, scaling), and maps your stage project step by step.\n## Walking downhill\nGradient descent walks until steps stop helping.\n- **lr too large:** bouncing, oscillation, divergence.\n- **lr too small:** crawling that looks stuck.\n- Flat regions and shallow minima trap naive runs: initialization, scaling, and schedules matter.\n## When the fit lies: regularization preview\nMaximum likelihood can memorize noise. The fix penalizes complexity: minimize `loss + lambda * R(weights)`.\n- **Ridge (L2):** `sum w^2` shrinks weights smoothly.\n- **Lasso (L1):** `sum |w|` drives weak weights to exactly zero - built-in feature selection.\n- **ElasticNet:** both combined. Your P2 implements all three from scratch and compares against scikit-learn.\n## Metrics and honest baselines\nReport **MAE, RMSE, and R squared** on train AND test. Always beat the native baselines first: predict the **mean** (best constant for MSE) and the **median** (best constant for MAE). A model that loses to the median is broken, not unlucky.\n## Regularization at a glance\n| Model | Penalty | Effect | Use when |\n|---|---|---|---|\n| Linear | none | fits everything, overfits easily | baseline only |\n| Ridge | L2 sum of squares | shrinks weights smoothly | many weak features |\n| Lasso | L1 sum of absolutes | zeroes weak weights | feature selection |\n| ElasticNet | L1 plus L2 | balanced | correlated features |\n## Scale your features\nGradient descent crawls when features live on different scales. **MinMax** maps to [0,1]; **standardization** centers to zero mean, unit variance. Implement both yourself, then compare against scikit-learn, and refit every model on both.\n## Your project roadmap (maps to P2 milestones)\n1. Write the MSE loss for `y = a*x + b` and derive both partials.\n2. Loop batch updates from a fixed seed; show the falling loss.\n3. Fit the same data with scikit-learn; match within 5%.\n4. Add Ridge, Lasso, ElasticNet; tune one alpha each.\n5. Report MAE/RMSE/R squared tables, train vs test.\n6. Write assumptions, three limitations, and the next experiment.\n## Reflection prompts\nWhich model won and what evidence supports it? What breaks first on real data? What would you change with one more week?\n## References\n- [Convex optimization videos (Stanford)](https://www.youtube.com/playlist?list=PLdrixi40lpQm5ksInXlRon1eRwq_gzIcw) - gradient methods that converge.\n- [Stanford CS229 notes](http://cs229.stanford.edu/) - regression, regularization, diagnostics." },
    obj: ["Describe the loss landscape", "Diagnose lr too big vs too small", "Plan the from-scratch regression project"],
    lo: ["O1", "O6"], src: ["cvx"],
    q: { en: "Falling training loss alone proves...?" },
    o: [{ en: "Good generalization" }, { en: "Fit to training data" }, { en: "Correct features" }], a: 1,
    q2: { en: "f(x) = (x-3)^2 + 5. Type the minimizing x." }, a2: { en: "3" },
    num: { p: { en: "f(x) = (x-3)^2 + 5. Type the x where loss is smallest." }, ans: 3, tol: 0 },
    why: { en: "(x-3)^2 is zero at x = 3, the minimum. Falling training loss proves fit, not generalization." },
    lv: { q: "analysis", q2: "transfer", num: "transfer" }, mini: { t: { en: "Mini-build: shifted minimum" }, d: { en: "For f(x) = (x+2)^2 + 1, find the minimizing x on paper, then type it." }, a: { en: "-2" } } }
];

const EDU_SOURCES = [
  { id: "ms-aib", title: "AI For Beginners (repo root)", org: "Microsoft", url: "https://github.com/microsoft/AI-For-Beginners", section: "12-week, 24-lesson curriculum: neural nets, CV, NLP, RL, ethics", license: "MIT", verified: "root-fetched-200" },
  { id: "ms-own", title: "AI For Beginners: build your own framework", org: "Microsoft", url: "https://github.com/microsoft/AI-For-Beginners/tree/main/lessons/3-NeuralNetworks/04-OwnFramework", section: "Multi-layer perceptron from scratch + lab", license: "MIT", verified: "listed-in-fetched-readme" },
  { id: "ms-fw", title: "AI For Beginners: frameworks and overfitting", org: "Microsoft", url: "https://github.com/microsoft/AI-For-Beginners/tree/main/lessons/3-NeuralNetworks/05-Frameworks", section: "PyTorch/Keras intro notebooks + overfitting lab", license: "MIT", verified: "listed-in-fetched-readme" },
  { id: "cs229", title: "Machine Learning (Stanford CS229)", org: "Stanford", url: "http://cs229.stanford.edu/", section: "Lecture notes: math review, linear/logistic regression, SVMs", license: "link-only (university)", verified: "listed-in-fetched-readme" },
  { id: "uw-math", title: "Mathematics of Machine Learning (UW summer school)", org: "University of Washington", url: "http://mathofml.cs.washington.edu/", section: "Video lectures on math foundations for ML", license: "link-only (university)", verified: "listed-in-fetched-readme" },
  { id: "cvx", title: "Convex Optimization (Stanford)", org: "Stanford", url: "https://www.youtube.com/playlist?list=PLdrixi40lpQm5ksInXlRon1eRwq_gzIcw", section: "Video playlist: convex problems, gradient methods", license: "link-only (university)", verified: "listed-in-fetched-readme" },
  { id: "gskills", title: "Google Skills paths", org: "Google Cloud", url: "https://www.skills.google/paths", section: "Methodology reference: paths, skill badges, certifications", license: "link-only (platform)", verified: "root-fetched-200" },
  { id: "roadmap", title: "Open Source AI Engineering Curriculum", org: "DocParseAI / community", url: "https://github.com/DocParseAI/Ai-Engineering-Roadmap", section: "Structure reference: programming, math, ML, DL, specializations, capstones", license: "link-only (community)", verified: "listed-in-fetched-readme" }
];
const EDU_PROGRAMS = {
  aieng: {
    cid: "c8", title: "AI Engineering", weeks: 20, hoursPerWeek: 8, totalHours: 160,
    audience: "Developers with basic Python who want production-grade ML skills.",
    prereqs: "Python basics, high-school algebra, command line. Diagnostics route weak spots to prep.",
    grad: "Ship all stage projects, pass the capstone defense, keep every rubric above its pass line.",
    outcomes: [
      { id: "O1", text: "Use vectors, derivatives, and probability to reason about models." },
      { id: "O2", text: "Build leak-free datasets with defensible splits and features." },
      { id: "O3", text: "Train and compare classical models against honest baselines." },
      { id: "O4", text: "Design model comparisons with CV, calibration, and ablations." },
      { id: "O5", text: "Train and debug neural networks and report generalization." },
      { id: "O6", text: "Ship tested, reproducible, documented engineering work." },
      { id: "O7", text: "Deploy a monitored model-backed service." },
      { id: "O8", text: "Deliver an end-to-end system and defend its trade-offs." }
    ],
    stages: [
      { id: "s1", n: 1, title: "Engineering foundations", weeks: 2, hours: 16, status: "planned", outcomes: ["O6"], lessons: [], projects: [] },
      { id: "s2", n: 2, title: "Mathematics and statistical reasoning", weeks: 2, hours: 16, status: "live", outcomes: ["O1"], lessons: [0, 1, 2, 3, 4, 5], projects: ["p1", "p2"], cards: [{ k: "MODEL", f: "y_hat = w.x + b", d: "Predict a continuous value" }, { k: "LOSS", f: "MSE = (1/N) sum (y - y_hat)^2", d: "Measure prediction error" }, { k: "OPTIMIZATION", f: "theta := theta - eta * grad L", d: "Update model parameters" }, { k: "GENERALIZATION", f: "train error vs test error", d: "Detect overfitting and underfitting" }], refs: [{ s: "ms-own", kind: "required" }, { s: "ms-fw", kind: "required" }, { s: "cs229", kind: "recommended" }, { s: "cvx", kind: "advanced" }] },
      { id: "s3", n: 3, title: "Data engineering and exploratory analysis", weeks: 2, hours: 16, status: "planned", outcomes: ["O2"], lessons: [], projects: [] },
      { id: "s4", n: 4, title: "Classical machine learning", weeks: 2, hours: 16, status: "planned", outcomes: ["O3"], lessons: [], projects: [] },
      { id: "s5", n: 5, title: "Model evaluation and experimental science", weeks: 2, hours: 16, status: "planned", outcomes: ["O4"], lessons: [], projects: [] },
      { id: "s6", n: 6, title: "Deep learning", weeks: 3, hours: 24, status: "planned", outcomes: ["O5"], lessons: [], projects: [] },
      { id: "s7", n: 7, title: "NLP and transformer systems", weeks: 2, hours: 16, status: "planned", outcomes: ["O5"], lessons: [], projects: [] },
      { id: "s8", n: 8, title: "Deployment and MLOps", weeks: 2, hours: 16, status: "planned", outcomes: ["O7"], lessons: [], projects: [] },
      { id: "s9", n: 9, title: "Advanced specialization (elective)", weeks: 1, hours: 8, status: "planned", outcomes: ["O8"], lessons: [], projects: [] },
      { id: "s10", n: 10, title: "Capstone", weeks: 2, hours: 16, status: "planned", outcomes: ["O8"], lessons: [], projects: [] }
    ]
  }
};
const EDU_TRACKS = [
  { id: "ai", t: { en: "AI Engineering", ru: "AI-инженерия", fa: "مهندسی هوش مصنوعی" },
    d: { en: "From math foundations to deployed systems.", ru: "От математики до внедрения.", fa: "از مبانی ریاضی تا استقرار." },
    courses: ["c8", "c6", "c7"], outcomes: ["O1", "O2", "O3", "O4", "O5", "O6", "O7", "O8"] },
  { id: "lang", t: { en: "Languages", ru: "Языки", fa: "زبان‌ها" },
    d: { en: "Speak, read, and write with feedback.", ru: "Говори, читай, пиши.", fa: "حرف بزن، بخوان، بنویس." },
    courses: ["c1", "c2", "c3", "c4"], outcomes: [] },
  { id: "health", t: { en: "Health", ru: "Здоровье", fa: "سلامت" },
    d: { en: "Evidence-based clinical reasoning.", ru: "Клиническое мышление.", fa: "استدلال بالینی." },
    courses: ["c5", "c9"], outcomes: ["M1", "M2", "M3"] }
];
const EDU_PROJECTS = {
  c8: [
    { id: "p1", stage: "s2", kind: "guided",
      t: { en: "Lab: one gradient-descent step, by hand and in code" },
      b: { en: "Client: a study group that does not trust black boxes. Objective: compute one gradient-descent update for f(w) = (w - 5)^2 starting at w = 2 with lr = 0.1, by hand and in Python, and show both agree. Success: hand result w = 2.6, code prints 2.6, one-paragraph explanation of why the step size matters. Constraints: no autodiff libraries for the hand part; numpy allowed for the code part." },
      ms: [{ t: { en: "Derivative of f at w = 2 computed by hand" } }, { t: { en: "Update rule applied: w_new = w - lr * grad" } }, { t: { en: "Python snippet reproduces 2.6" } }, { t: { en: "Paragraph on step-size trade-offs" } }],
      rubric: [{ t: { en: "Correct derivative and update" }, w: 40 }, { t: { en: "Code reproduces the hand result" }, w: 30 }, { t: { en: "Step-size explanation is correct" }, w: 30 }],
      hours: 8, xp: 10, dx: 5,
      pass: 70,
      fails: { en: "Sign error in the update (ascent instead of descent). Forgetting that the derivative of (w-5)^2 is 2(w-5), not 2w. Step too large diverges; step too small stalls." },
      retro: { en: "When would you raise the learning rate, and what breaks first?" }, hints: ["Write f(w) = (w-5)^2 and differentiate term by term, then plug in w = 2.", "d/dw (w-5)^2 = 2(w-5). At w = 2 the gradient is negative, so the update moves you up toward 5.", "Verify: with lr = 0.1 you should land between 2 and 5. Now explain what lr = 1.0 would do."] },
    { id: "p2", stage: "s2", kind: "challenge",
      t: { en: "Challenge: linear regression from scratch vs a trusted library" },
      b: { en: "Client: a logistics team predicting delivery times from distance. Data: invented teaching set of 8 (distance, time) pairs you choose and publish. Objective: fit y = a*x + b with batch gradient descent from random init, then fit the same data with scikit-learn, and report both lines plus train MSE. Success: your line within 5% of the library line on both parameters, MSE reported, convergence plot or table, written assumptions and limits. Constraints: implement gradients yourself; library only for the reference fit; fixed seed, documented." },
      ms: [{ t: { en: "Dataset published with source note" } }, { t: { en: "From-scratch fit converges and is reported" } }, { t: { en: "Library reference fit reproduced" } }, { t: { en: "Error analysis and assumptions written" } }],
      rubric: [{ t: { en: "Correct from-scratch implementation" }, w: 35 }, { t: { en: "Honest comparison within 5% tolerance" }, w: 25 }, { t: { en: "Error analysis and limitations" }, w: 25 }, { t: { en: "Reproducibility (seed, steps, versions)" }, w: 15 }],
      hours: 16, xp: 10, dx: 5,
      pass: 70,
      fails: { en: "Unscaled features stall convergence. Comparing against a different loss. Random init without a seed makes results unrepeatable." },
      retro: { en: "What breaks first on real logistics data, and what would you change?" }, hints: ["Write the MSE loss on paper first: derive both partial derivatives for y = a*x + b before coding.", "Fix your seed, keep lr small (0.01-0.1), print loss every 100 steps. It must fall.", "Compare slopes first: beyond 5% off sklearn, check feature scaling, then gradient signs."] }
  ]
};

EDU_SOURCES.push(
  { id: "msd", title: "MSD Manual (professional + consumer)", org: "MSD", url: "https://www.msdmanuals.com/", section: "Clinical reference: thousands of topics, history-taking, emergencies", license: "link-only (free access)", verified: "root-fetched-200" },
  { id: "openstax-a", title: "Anatomy and Physiology 2e", org: "OpenStax", url: "https://openstax.org/details/books/anatomy-and-physiology-2e", section: "Body systems background", license: "CC BY (as stated by publisher)", verified: "root-fetched-thin" }
);
EDU_PROGRAMS.medpilot = {
  cid: "c9", title: "Clinical Triage", weeks: 2, hoursPerWeek: 6, totalHours: 12,
  audience: "Beginners in caregiving support roles who must recognize urgency and hand over cleanly.",
  prereqs: "None. Educational scope only: this program does not qualify anyone for clinical decisions.",
  grad: "Submit the case write-up project with a passing rubric and complete all lessons.",
  outcomes: [
    { id: "M1", text: "Recognize red-flag patterns and escalate immediately." },
    { id: "M2", text: "Take a structured OPQRST history and document it." },
    { id: "M3", text: "Hand over with SBAR inside a safe scope of practice." }
  ],
  stages: [
    { id: "m1", n: 1, title: "Clinical triage essentials", weeks: 2, hours: 12, status: "live", outcomes: ["M1", "M2", "M3"], lessons: [0, 1, 2], projects: ["p3"],
      cards: [{ k: "RED FLAGS", f: "pattern -> escalate", d: "Danger patterns that mean act now" }, { k: "HISTORY", f: "OPQRST", d: "Onset, provocation, quality, radiation, severity, time" }, { k: "ESCALATE", f: "SBAR", d: "Situation, background, assessment, recommendation" }],
      refs: [{ s: "msd", kind: "required" }, { s: "openstax-a", kind: "recommended" }] }
  ]
};
EDU_PROJECTS.c9 = [
  { id: "p3", stage: "m1", kind: "challenge", hours: 6, xp: 10, dx: 5,
    t: { en: "Challenge: case write-up" },
    b: { en: "Client: a community first-aid group. Vignette: a 52-year-old reports crushing chest discomfort spreading to the arm, with sweating. Objective: produce a one-page case write-up with (1) red-flag list, (2) three ranked possible causes with reasoning, (3) escalation plan with SBAR handoff text, (4) safety note stating your scope limits. Success: all red flags caught, reasoning cites lesson frameworks, plan is actionable tonight. Constraints: educational exercise only; no definitive diagnosis claims; cite OPQRST/SBAR explicitly." },
    ms: [{ t: { en: "Red-flag list extracted" } }, { t: { en: "Three ranked causes with reasoning" } }, { t: { en: "SBAR escalation plan written" } }, { t: { en: "Safety and scope note added" } }],
    rubric: [{ t: { en: "Red flags complete" }, w: 30 }, { t: { en: "Reasoning quality" }, w: 30 }, { t: { en: "Escalation plan actionable" }, w: 25 }, { t: { en: "Documentation and scope" }, w: 15 }],
    pass: 70,
    fails: { en: "Listing causes without ranking. Vague plan with no SBAR text. Missing the scope disclaimer." },
    retro: { en: "What would you do differently with real vitals, and what remains uncertain?" },
    hints: ["Start by listing every red flag in the vignette before any causes.", "Rank causes by danger first, likelihood second - triage sorts by urgency.", "Write the SBAR handoff as the exact words you would say, then check each letter."] }
];
EDU_LESSONS.c9 = [
  { t: { en: "Red flags first" },
    b: { en: "## Preamble\nTriage sorts patients by urgency before anything else. The first skill is not diagnosis - it is recognizing the small set of warning signs that mean act now. This lesson teaches that set and the single rule that governs it.\n## Red flags: patterns that mean hurry\n- **Chest discomfort** with sweating, nausea, or pain spreading to arm, neck, or jaw.\n- **Sudden neurological change:** one-sided weakness, facial droop, slurred speech.\n- **Sepsis clues:** fever plus confusion, rapid breathing, or very low energy.\n- **Severe dehydration in infants:** no tears, sunken eyes, unusual sleepiness.\n- **Heavy bleeding** that does not stop with pressure.\n## The one rule\nA red flag means **escalate immediately** - call emergency services or the on-duty clinician. Never negotiate with a red flag, never wait to see.\n## What triage is not\nTriage is sorting, not diagnosing. You do not need the final answer to act correctly; you need the danger pattern. Document what you saw, what you did, and the time.\n## Misconceptions\n- Pain severity alone does not triage. Silent patterns (confusion, sweating) outrank loud complaints.\n- One symptom never makes a diagnosis. Red flags trigger escalation, not conclusions.\n## Exercises\n1. Name 3 red flags from memory. (Mini-build checks the count.)\n2. A neighbor reports sudden slurred speech. Write your first two actions in order.\n## Safety scope\nEducational only: this is not medical advice. Real symptoms need qualified professionals and emergency numbers.\n## References\n- [MSD Manual](https://www.msdmanuals.com/) - professional and consumer clinical reference.\n- [OpenStax Anatomy and Physiology](https://openstax.org/details/books/anatomy-and-physiology-2e) - body systems background." },
    obj: ["List red-flag patterns", "Apply the escalate rule", "Document findings"],
    lo: ["M1"], src: ["msd"],
    lv: { q: "application", q2: "foundation", num: "analysis" },
    q: { en: "Sudden one-sided weakness. First action?" },
    o: [{ en: "Book a routine checkup" }, { en: "Escalate urgently" }, { en: "Wait a day and see" }], a: 1,
    q2: { en: "Type the first action when red flags are present." }, a2: { en: "Escalate" },
    why: { en: "undefined" },
    mini: { t: { en: "Name 3 red flags from memory, then type how many you listed." }, d: { en: "3" }, a: { en: "Red flags mean time-sensitive danger. Counting proves recall under pressure; escalation beats diagnosis." } } },
  { t: { en: "History that diagnoses" },
    b: { en: "## Preamble\nMost diagnoses come from the story, not the scanner. A structured history takes minutes and prevents the two classic errors: asking leading questions and forgetting medications. This lesson teaches the OPQRST framework.\n## OPQRST: pain and symptom history\n- **O - Onset:** when exactly did it start? Sudden or gradual?\n- **P - Provocation:** what makes it better or worse?\n- **Q - Quality:** what does it feel like - crushing, sharp, dull?\n- **R - Radiation:** does it spread anywhere?\n- **S - Severity:** scale 0 to 10, and compared to before.\n- **T - Time:** how has it changed since onset?\n## Ask open first, narrow second\nStart with 'Tell me what happened', then narrow. Always record current medications and allergies before anything else - interactions kill quietly.\n## Documentation\nWrite it the same day: onset quote, OPQRST answers, meds, allergies, your escalation decision. Memory fades; notes do not.\n## Misconceptions\n- Closed questions first ('Is it sharp?') plant answers. Open first, narrow second.\n- 'Mild' pain with red-flag companions still escalates. Severity scores never override patterns.\n## Exercises\n1. Expand each OPQRST letter from memory. (Mini-build checks O.)\n2. Rewrite 'Do you have chest pain?' as an open question plus two narrowing follow-ups.\n## Safety scope\nEducational only: this is not medical advice. Real symptoms need qualified professionals.\n## References\n- [MSD Manual](https://www.msdmanuals.com/) - history-taking and examination topics.\n- [OpenStax Anatomy and Physiology](https://openstax.org/details/books/anatomy-and-physiology-2e) - systems and terminology." },
    obj: ["Use OPQRST in order", "Ask open before closed", "Record meds and allergies"],
    lo: ["M2"], src: ["msd"],
    lv: { q: "application", q2: "foundation", num: "analysis" },
    q: { en: "Chest pain history: which question first?" },
    o: [{ en: "When exactly did it start?" }, { en: "What did you eat?" }, { en: "Do you like your job?" }], a: 0,
    q2: { en: "Type the P in OPQRST." }, a2: { en: "Provocation" },
    why: { en: "undefined" },
    mini: { t: { en: "Type what the O in OPQRST stands for." }, d: { en: "Onset" }, a: { en: "Onset anchors the timeline; without it every later question floats. Open questions avoid planted answers." } } },
  { t: { en: "Escalate safely" },
    b: { en: "## Preamble\nRecognizing danger is half the job; handing it over cleanly is the other half. Escalation fails most often at handoff: missing facts, vague requests, no documentation. This lesson fixes that with SBAR.\n## SBAR handoff\n- **S - Situation:** who the patient is and what is happening right now.\n- **B - Background:** relevant history, meds, allergies, what changed.\n- **A - Assessment:** what you found - red flags, vitals if available.\n- **R - Recommendation:** what you are asking for, and how urgently.\n## Scope limits\nKnow your lane: recognize, escalate, document. Do not diagnose, do not prescribe, do not reassure away red flags. Uncertainty escalates upward, never sideways into silence.\n## When it is an emergency\nChest discomfort with red-flag companions, sudden neuro deficit, breathing difficulty, heavy bleeding, sepsis clues: emergency number first, paperwork second.\n## Misconceptions\n- A polite vague handoff ('could you maybe check?') loses against a structured urgent one. State the recommendation plainly.\n- Documenting after the fact from memory invents details. Write times and quotes on the spot.\n## Exercises\n1. Expand SBAR from memory. (Mini-build checks S and the last letter.)\n2. Write a 4-line SBAR for sudden one-sided weakness with slurred speech.\n## Safety scope\nEducational only: this is not medical advice. Real emergencies need emergency numbers and qualified professionals immediately.\n## References\n- [MSD Manual](https://www.msdmanuals.com/) - emergency and handoff topics.\n- [OpenStax Anatomy and Physiology](https://openstax.org/details/books/anatomy-and-physiology-2e) - systems background." },
    obj: ["Deliver an SBAR handoff", "State scope limits", "Document on the spot"],
    lo: ["M3"], src: ["msd"],
    lv: { q: "application", q2: "foundation", num: "analysis" },
    q: { en: "Handoff must include a recommendation. Which framework?" },
    o: [{ en: "BMI" }, { en: "SBAR" }, { en: "CPR" }], a: 1,
    q2: { en: "Type the S in SBAR." }, a2: { en: "Situation" },
    why: { en: "undefined" },
    mini: { t: { en: "Type the last SBAR letter's word." }, d: { en: "Recommendation" }, a: { en: "Situation first orients the receiver in seconds. Plain recommendations beat polite vagueness in emergencies." } } }
];
EDU_READS.c9 = [
  { t: "MSD Manual: history and physical examination", s: "MSD", m: 30, u: "https://www.msdmanuals.com/" },
  { t: "OpenStax Anatomy and Physiology 2e", s: "OpenStax", m: 40, u: "https://openstax.org/details/books/anatomy-and-physiology-2e" }
];
EDU_CAPS.c9 = {
  t: { en: "Triage drill report", ru: "Отчёт о сортировке", fa: "گزارش تریاژ" },
  b: { en: "Run the P3 case write-up end to end and attach your SBAR text. Tick every rubric row honestly.",
       ru: "Выполните разбор P3 целиком и приложите текст SBAR.",
       fa: "مورد P3 را کامل انجام دهید و متن SBAR را ضمیمه کنید." },
  r: [{ en: "Red flags listed", ru: "Флаги перечислены", fa: "پرچم‌ها آمده" }, { en: "SBAR attached", ru: "SBAR приложен", fa: "SBAR ضمیمه است" }, { en: "Scope note present", ru: "Оговорка есть", fa: "یادداشت محدوده هست" }]
};

let enrolledCourses = [];
/* ---- PRO program layer: syllabus-first curriculum (School21 x MS x Google Skills) ----
   Stages marked live ship lessons+projects; planned stages are syllabus-approved
   outlines. Validator gates publication status, never silently. */

EDU_READS.c8 = [
  { t: "AI For Beginners: build your own framework", s: "Microsoft", m: 45, u: "https://github.com/microsoft/AI-For-Beginners/tree/main/lessons/3-NeuralNetworks/04-OwnFramework" },
  { t: "AI For Beginners: frameworks and overfitting", s: "Microsoft", m: 40, u: "https://github.com/microsoft/AI-For-Beginners/tree/main/lessons/3-NeuralNetworks/05-Frameworks" },
  { t: "Stanford CS229 lecture notes (math review + regression)", s: "Stanford", m: 60, u: "http://cs229.stanford.edu/" }
];
EDU_CAPS.c8 = {
  t: { en: "Regression report", ru: "Отчёт о регрессии", fa: "گزارش رگرسیون" },
  b: { en: "Write up project P2 as a one-page technical report: data, method, both fits, MSE, convergence evidence, three limitations. Tick every rubric row honestly before submitting.",
       ru: "Оформите проект P2 как технический отчёт на страницу: данные, метод, оба фита, MSE, сходимость, три ограничения.",
       fa: "پروژه P2 را در یک گزارش یک‌صفحه‌ای بنویسید: داده، روش، هر دو برازش، MSE، شواهد همگرایی، سه محدودیت." },
  r: [{ en: "Data and method stated", ru: "Данные и метод указаны", fa: "داده و روش مشخص است" }, { en: "Both fits and MSE reported", ru: "Оба фита и MSE приведены", fa: "هر دو برازش و MSE آمده" }, { en: "Three limitations listed", ru: "Три ограничения перечислены", fa: "سه محدودیت آمده" }]
};

try { enrolledCourses = JSON.parse(localStorage.getItem("helpfy_courses") || "[]"); } catch (_) {}
const eListEl = document.getElementById("e-list");
const eSumEl = document.getElementById("e-sum");

/* ---- Learning journey: path, lessons, certificates ---- */
let eduFam = "all";
let eduTrack = null;
function trackProg(tr) {
  let dl = 0, tl = 0, ps = 0, pa = 0;
  (tr.courses || []).forEach((cid) => {
    tl += eduLessons(cid).length;
    dl += eduDone(cid).length;
    const pjs = (EDU_PROJECTS[cid] || []);
    pa += pjs.length;
    ps += pjs.filter((p) => projState(cid, p.id).status === "submitted").length;
  });
  return { dl, tl, ps, pa };
}
function renderTracks() {
  const box = document.getElementById("e-tracks");
  if (!box) return;
  const t = tNow(), l = langCode();
  const TR = eduTrack ? EDU_TRACKS.find((x) => x.id === eduTrack) : null;
  let html = '<h3 class="h-sec" style="margin-top:2px">' + (t.trkT || "Tracks") + '</h3><div class="trk-strip">' + EDU_TRACKS.map((tr) => {
    const p = trackProg(tr);
    return '<button type="button" class="trk-card' + (TR && TR.id === tr.id ? " on" : "") + '" data-etrack="' + tr.id + '"><b>' + escHtml(tr.t[l] || tr.t.en) + "</b><span>" + tr.courses.length + " courses · " + p.dl + "/" + p.tl + "</span></button>";
  }).join("") + "</div>";
  if (TR) {
    const p = trackProg(TR);
    html += '<div class="trk-banner"><b>' + escHtml(TR.t[l] || TR.t.en) + "</b><span>" + escHtml(TR.d[l] || TR.d.en) + "</span><span>" + p.dl + "/" + p.tl + " lessons · " + p.ps + "/" + p.pa + " projects</span><span>" + (TR.outcomes || []).join(", ") + '</span><button type="button" class="w-link" data-etrackclear>' + (t.trkAll || "All courses") + "</button></div>";
  }
  box.innerHTML = html;
}
document.getElementById("e-tracks")?.addEventListener("click", (e) => {
  const tb = e.target.closest("[data-etrack]");
  if (tb) { eduTrack = tb.dataset.etrack; tg?.HapticFeedback?.impactOccurred?.("light"); renderCourses(); return; }
  if (e.target.closest("[data-etrackclear]")) { eduTrack = null; renderCourses(); return; }
});

let eduOpen = null, eduView = "path", eduLsn = 0, eduPicked = null, eduOk = false, eduPractice = false;
let eduQQ = 0, eduClean = true, eduQ2ok = null, eduQ2txt = "";
let eduNumOk = null, eduNumTxt = "", eduProjSel = null, eduStageSel = 0, eduMiniOk = null, eduMiniTxt = "";
function normAns(s) {
  return (s || "").toLowerCase()
    .replace(/[\u0660-\u0669]/g, (d) => "0123456789"["\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669".indexOf(d)])
    .replace(/[\u06F0-\u06F9]/g, (d) => "0123456789"["\u06F0\u06F1\u06F2\u06F3\u06F4\u06F5\u06F6\u06F7\u06F8\u06F9".indexOf(d)])
    .replace(/\u0451/g, "\u0435").replace(/[\u200C\u200D\u0640]/g, "")
    .replace(/[\u00AB\u00BB\u201C\u201D\u2018\u2019]/g, "").replace(/[.\u060C\u061F?!,;:]/g, "")
    .replace(/\s+/g, " ").trim();
}
function mdLite(s) {
  let h = escHtml(s || "");
  h = h.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  h = h.replace(/`([^`]+)`/g, "<code>$1</code>");
  h = h.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const parts = [];
  let tbuf = [];
  const flushT = () => {
    if (!tbuf.length) return;
    const rows = tbuf.map((r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
    if (rows.length > 1 && rows[1].every((c) => /^:?-{2,}:?$/.test(c))) rows.splice(1, 1);
    const th = rows[0].map((c) => "<th>" + c + "</th>").join("");
    const tb = rows.slice(1).map((r) => "<tr>" + r.map((c) => "<td>" + c + "</td>").join("") + "</tr>").join("");
    parts.push("<table><tr>" + th + "</tr>" + tb + "</table>");
    tbuf = [];
  };
  h.split("\n").forEach((ln) => {
    if (/^\|/.test(ln.trim())) { tbuf.push(ln); return; }
    flushT();
    if (/^### /.test(ln)) parts.push("<h4>" + ln.slice(4) + "</h4>");
    else if (/^## /.test(ln)) parts.push("<h3>" + ln.slice(3) + "</h3>");
    else if (/^- /.test(ln)) parts.push("<li>" + ln.slice(2) + "</li>");
    else if (!ln.trim()) parts.push("");
    else parts.push("<p>" + ln + "</p>");
  });
  flushT();
  h = parts.join("");
  h = h.replace(/(<li>[\s\S]*?<\/li>)(?!<li>)/g, "<ul>$1</ul>");
  return h;
}
let eduProg = {};
try { eduProg = JSON.parse(localStorage.getItem("helpfy_edu_prog") || "{}") || {}; } catch (_) { eduProg = {}; }
function saveEduProg() { try { localStorage.setItem("helpfy_edu_prog", JSON.stringify(eduProg)); } catch (_) {} }
/* ---- Mastery: per-lesson attempts feed accuracy + spaced review queue ---- */
let eduMaster = {};
try { eduMaster = JSON.parse(localStorage.getItem("helpfy_edu_master") || "{}") || {}; } catch (_) { eduMaster = {}; }
function saveMaster() { try { localStorage.setItem("helpfy_edu_master", JSON.stringify(eduMaster)); } catch (_) {} }
function masterRec(cid, idx) {
  if (!eduMaster[cid]) eduMaster[cid] = {};
  if (!eduMaster[cid][idx]) eduMaster[cid][idx] = { a: 0, c: 0 };
  return eduMaster[cid][idx];
}
function eduAccuracy(cid) {
  const m = eduMaster[cid] || {};
  let a = 0, c = 0;
  Object.keys(m).forEach((k) => { a += m[k].a || 0; c += m[k].c || 0; });
  return a ? Math.round((c / a) * 100) : null;
}
function reviewDue(cid) {
  const m = eduMaster[cid] || {}, dn = eduDone(cid);
  return Object.keys(m).map(Number).filter((i) => dn.includes(i) && (m[i].a - m[i].c) > 0).sort((a, b) => a - b);
}
/* ---- Curriculum layer: readings, capstone, diagnostics (additive stores) ---- */
let eduReads = {};
try { eduReads = JSON.parse(localStorage.getItem("helpfy_edu_reads") || "{}") || {}; } catch (_) { eduReads = {}; }
function saveReads() { try { localStorage.setItem("helpfy_edu_reads", JSON.stringify(eduReads)); } catch (_) {} }
let eduCaps = {};
try { eduCaps = JSON.parse(localStorage.getItem("helpfy_edu_caps") || "{}") || {}; } catch (_) { eduCaps = {}; }
function saveCaps() { try { localStorage.setItem("helpfy_edu_caps", JSON.stringify(eduCaps)); } catch (_) {} }
let eduCapCk = [false, false, false];
let eduDiag = null;
const readUrl = (R) => R.u || ("https://www.google.com/search?q=" + encodeURIComponent(R.q || R.t));
function studyMins(cid) {
  const ls = eduLessons(cid).length;
  const reads = (EDU_READS[cid] || []).reduce((s, R) => s + (R.m || 0), 0);
  return ls * 10 + reads + 60;
}
function renderReads(C, t) {
  const list = EDU_READS[C.id] || [];
  if (!list.length) return "";
  const done = eduReads[C.id] || [];
  return `<h3 class="h-sec" style="margin-top:18px">${t.rdT || "Further reading"}</h3>
  <div class="ereads">${list.map((R, i) => `
    <div class="eread${done.includes(i) ? " done" : ""}">
      <span class="eread-tx"><b>${escHtml(R.t)}</b><i>${escHtml(R.s)} · ${R.m} ${t.rdMin || "min"}</i></span>
      <a class="eread-go" href="${escHtml(readUrl(R))}" target="_blank" rel="noopener">${t.rdOpen || "Open"}</a>
      <button type="button" class="eread-ck${done.includes(i) ? " on" : ""}" data-eread="${i}" aria-label="${t.rdRead || "Mark as read"}">${done.includes(i) ? "✓" : "○"}</button>
    </div>`).join("")}</div>`;
}
/* Review Run state: hearts-free mixed retrieval over missed lessons */
let eduRev = null;
function openReview(cid) {
  const due = reviewDue(cid);
  if (!due.length) return;
  eduRev = { cid, list: due, pos: 0, picked: null, ok: false, gained: 0 };
  eduView = "review";
  eduPicked = null; eduOk = false;
  tg?.HapticFeedback?.impactOccurred?.("medium");
  renderEduDetail();
  setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
}
function renderReview(det, t, l) {
  const C = eduCourse(eduRev.cid);
  const ls = eduLessons(eduRev.cid);
  const back = `<button type="button" class="w-back" data-eback><span class="w-chev">‹</span> ${t.wBack}</button>`;
  if (eduRev.pos >= eduRev.list.length) {
    det.innerHTML = `${back}
      <div class="efail">
        <span class="efail-av">${BOT_SVG}</span>
        <h2>${t.revDone || "Review complete!"}</h2>
        <p>${(t.revGain || "+{n} XP earned").replace("{n}", eduRev.gained)}</p>
        <button type="button" class="h-req full" data-eback>${t.wzGo || "Continue"}</button>
      </div>`;
    return;
  }
  const idx = eduRev.list[eduRev.pos];
  const L = ls[idx];
  if (!L) { eduRev.pos++; renderEduDetail(); return; }
  det.innerHTML = `${back}
    <p class="lsn-kicker">${t.revT || "Review"} ${eduRev.pos + 1} · ${eduRev.list.length}</p>
    ${eduHeartsRow()}
    <h2 class="lsn-title">${escHtml(L.t[l] || L.t.en)}</h2>
    <h3 class="lsn-q">${escHtml(L.q[l] || L.q.en)}</h3>
    <div class="eopts">${L.o.map((o, i) => {
      let cls = "eopt";
      if (eduRev.picked !== null) cls += i === L.a ? " ok" : (i === eduRev.picked ? " bad" : " dim");
      return `<button type="button" class="${cls}" data-revpick="${i}"${eduRev.picked !== null && i !== L.a && i !== eduRev.picked ? " disabled" : ""}>${escHtml(o[l] || o.en)}</button>`;
    }).join("")}</div>
    <p class="efeed${eduRev.picked === null ? "" : eduRev.ok ? " ok" : " bad"}"${eduRev.picked === null ? " hidden" : ""}>${eduRev.picked === null ? "" : eduRev.ok ? t.correctT : t.wrongT}</p>
    <button type="button" class="h-req full" data-revnext${eduRev.ok ? "" : " hidden"}>${t.wzGo}</button>`;
}
/* ---- PRO program layer: syllabus validation, projects, numeric checks ----
   Planned stages are syllabus-approved outlines, not failures: only live
   stages are validated strictly. Blocking errors gate publication status. */
function programOf(cid) {
  return Object.keys(EDU_PROGRAMS || {}).map((k) => EDU_PROGRAMS[k]).find((P) => P && P.cid === cid) || null;
}
function programKeyOf(cid) {
  return Object.keys(EDU_PROGRAMS || {}).find((k) => EDU_PROGRAMS[k] && EDU_PROGRAMS[k].cid === cid) || null;
}
function validateStageData(st, lessons, projects) {
  const errors = [], warnings = [];
  if (!st || st.status !== "live") return { errors, warnings, skipped: true };
  if (!st.weeks || !st.hours) errors.push("stage " + st.id + ": missing workload (weeks/hours)");
  if (!st.outcomes || !st.outcomes.length) errors.push("stage " + st.id + ": no mapped outcomes");
  if (!st.lessons || !st.lessons.length) errors.push("stage " + st.id + ": no lessons");
  (st.lessons || []).forEach((li) => {
    const L = (lessons || [])[li];
    if (!L) { errors.push("stage " + st.id + ": lesson " + li + " missing"); return; }
    if (!L.lo || !L.lo.length) errors.push("stage " + st.id + " lesson " + li + ": no mapped outcomes");
    else if (st.outcomes && !L.lo.some((o) => st.outcomes.includes(o))) errors.push("stage " + st.id + " lesson " + li + ": outcomes outside stage map");
    if (!L.o || L.o.length < 2 || typeof L.a !== "number") errors.push("stage " + st.id + " lesson " + li + ": bad MC item");
    if (!L.q2 || !L.a2) errors.push("stage " + st.id + " lesson " + li + ": missing typed question");
    (L.src || []).forEach((s) => {
      const S = (EDU_SOURCES || []).find((x) => x.id === s);
      if (!S) errors.push("stage " + st.id + " lesson " + li + ": unknown source " + s);
      else if (!S.url || !S.license) errors.push("stage " + st.id + " lesson " + li + ": source " + s + " lacks url/license");
      else if (S.verified !== "root-fetched-200" && S.verified !== "listed-in-fetched-readme") warnings.push("source " + s + " unverified: " + (S.verified || "none"));
    });
  });
  if (!st.projects || !st.projects.length) errors.push("stage " + st.id + ": no projects");
  const projList = projects || [];
  (st.projects || []).forEach((pid) => {
    const P = projList.find((x) => x.id === pid);
    if (!P) { errors.push("stage " + st.id + ": project " + pid + " missing"); return; }
    const sum = (P.rubric || []).reduce((s, r) => s + (r.w || 0), 0);
    if (!(P.rubric || []).length) errors.push("project " + pid + ": no rubric");
    else if (sum !== 100) errors.push("project " + pid + ": rubric weights sum to " + sum + ", must be 100");
    if (!(P.ms || []).length) errors.push("project " + pid + ": no milestones");
    if (!P.pass) errors.push("project " + pid + ": no pass score");
    if (!P.hours) warnings.push("project " + pid + ": no workload estimate");
    if (!P.xp) warnings.push("project " + pid + ": no XP reward set");
    if (!P.b || !(P.b.en || P.b.ru || P.b.fa)) errors.push("project " + pid + ": no brief");
  });
  return { errors, warnings, skipped: false };
}
function findProject(pid) {
  const all = EDU_PROJECTS || {};
  for (const cid of Object.keys(all)) {
    const hit = (all[cid] || []).find((x) => x && x.id === pid);
    if (hit) return hit;
  }
  return null;
}
function programComplete(cid) {
  const P = programOf(cid);
  if (!P) return false;
  const dn = eduDone(cid);
  for (const s of (P.stages || [])) {
    if (s.status !== "live") continue;
    if (!((s.lessons || []).length && (s.lessons || []).every((li) => dn.includes(li)))) return false;
    const pjs = ((EDU_PROJECTS || {})[cid] || []).filter((p) => p.stage === s.id);
    if (!pjs.length || !pjs.every((p) => projState(cid, p.id).status === "submitted")) return false;
  }
  return true;
}
function validateProgram(pid) {
  const P = (EDU_PROGRAMS || {})[pid];
  if (!P) return { errors: ["unknown program " + pid], warnings: [], live: 0, total: 0 };
  const lessons = eduLessons(P.cid), projList = (EDU_PROJECTS || {})[P.cid] || [];
  let errors = [], warnings = [], live = 0;
  (P.stages || []).forEach((st) => {
    if (st.status === "live") {
      live++;
      const r = validateStageData(st, lessons, projList);
      errors = errors.concat(r.errors);
      warnings = warnings.concat(r.warnings);
    }
  });
  const hrs = (P.stages || []).reduce((s, st) => s + (st.hours || 0), 0);
  if (P.totalHours && Math.abs(hrs - P.totalHours) / P.totalHours > 0.25) warnings.push("workload sums to " + hrs + "h vs claimed " + P.totalHours + "h");
  const mapped = {};
  (P.stages || []).filter((s) => s.status === "live").forEach((st) => {
    (st.lessons || []).forEach((li) => {
      const L = lessons[li];
      if (L && L.lo) L.lo.forEach((o) => { mapped[o] = true; });
    });
  });
  (P.outcomes || []).forEach((o) => { if (!mapped[o.id]) warnings.push("outcome " + o.id + " has no live lesson yet"); });
  return { errors, warnings, live, total: (P.stages || []).length };
}
/* ---- Project submissions (on-device, self-assessed — no human review in this build) ---- */
let eduProj = {};
try { eduProj = JSON.parse(localStorage.getItem("helpfy_edu_proj") || "{}") || {}; } catch (_) { eduProj = {}; }
function saveProj() { try { localStorage.setItem("helpfy_edu_proj", JSON.stringify(eduProj)); } catch (_) {} }
function projState(cid, pid) {
  if (!eduProj[cid]) eduProj[cid] = {};
  if (!eduProj[cid][pid]) eduProj[cid][pid] = { ms: [], text: "", self: [], score: 0, status: "open", hist: [], def: ["", "", ""], defended: false };
  return eduProj[cid][pid];
}
function projScore(P, st) {
  return (P.rubric || []).reduce((s, r, i) => s + (st.self[i] ? (r.w || 0) : 0), 0);
}
function miniDone(cid, idx) { try { return !!(((eduProj[cid] || {}).mini || {})[idx]); } catch (_) { return false; } }
let eduDisc = {};
try { eduDisc = JSON.parse(localStorage.getItem("helpfy_edu_disc") || "{}") || {}; } catch (_) { eduDisc = {}; }
function saveDisc() { try { localStorage.setItem("helpfy_edu_disc", JSON.stringify(eduDisc)); } catch (_) {} }
function discList(cid, idx) { try { return ((eduDisc[cid] || {})[idx]) || []; } catch (_) { return []; } }
function discAnswer(L, qtext) {
  const words = normAns(qtext).split(" ").filter((w) => w.length > 3);
  const text = String((L.b && L.b.en) || "");
  const sents = text.split("\n").join(" ").split(".").map((s) => s.trim()).filter((s) => s.length > 20);
  let best = "", bestN = 0;
  sents.forEach((s) => {
    const low = normAns(s);
    let n = 0;
    words.forEach((w) => { if (low.indexOf(w) !== -1) n++; });
    if (n > bestN) { bestN = n; best = s; }
  });
  if (!bestN && L.obj && L.obj.length) best = "Key objectives: " + L.obj.join("; ");
  if (!best) best = text.slice(0, 200);
  return best;
}
function masteryOf(cid, idx) {
  try {
    const dn = eduDone(cid);
    if (dn.includes(idx)) {
      const m = (eduMaster[cid] || {})[idx] || {};
      if ((m.a || 0) > 0 && m.a === m.c) return "mastered";
      return "demonstrated";
    }
    const m = (eduMaster[cid] || {})[idx] || {};
    if ((m.a || 0) > 0) return "practice";
    if (reviewDue(cid).includes(idx)) return "revision";
  } catch (_) {}
  return "notstarted";
}
function mstateHtml(cid, idx, t) {
  const s = masteryOf(cid, idx);
  const map = { notstarted: t.msNot || "Not started", practice: t.msPrac || "Practice", revision: t.msPrac || "Practice", demonstrated: t.msDem || "Demonstrated", mastered: t.msMas || "Mastered" };
  return (t.masT || "Mastery") + ": " + (map[s] || s);
}
function slurpProjectText() {
  try {
    const P = (EDU_PROJECTS[eduOpen] || [])[eduProjSel];
    if (!P || eduView !== "project") return;
    const st = projState(eduOpen, P.id);
    const tx = document.getElementById("eproj-text");
    if (tx && document.activeElement !== tx) st.text = tx.value;
    for (let i = 0; i < 3; i++) { const d = document.getElementById("edef-" + i); if (d && document.activeElement !== d) st.def[i] = d.value; }
    saveProj();
  } catch (_) {}
}
function stageOf(cid, idx) {
  const P = programOf(cid);
  if (!P) return null;
  return (P.stages || []).find((s) => (s.lessons || []).includes(idx)) || null;
}
function stageUnlockedFor(P, cid, stageId) {
  if (!P) return true;
  for (const s of (P.stages || [])) {
    if (s.id === stageId) break;
    if (s.status !== "live") continue;
    const projs = ((EDU_PROJECTS || {})[cid] || []).filter((p) => p.stage === s.id);
    if (!projs.length) return false;
    if (!projs.every((p) => projState(cid, p.id).status === "submitted")) return false;
  }
  return true;
}
/* ---- Education progress layer (serious, non-gamified) ---- */
const BOT_SVG = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="7" width="14" height="11" rx="4" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="12" r="1.2" fill="currentColor"/><circle cx="14" cy="12" r="1.2" fill="currentColor"/><path d="M10 15.2c.6.5 1.3.8 2 .8s1.4-.3 2-.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M12 7V4M9 4.5h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
function eduStats() {
  let total = 0, done = 0, courses = 0;
  Object.keys(EDU_LESSONS || {}).forEach((cid) => {
    const n = eduLessons(cid).length;
    if (!n) return;
    total += n;
    const d = eduDone(cid).length;
    done += d;
    if (d >= n) courses++;
  });
  return { total, done, courses, pct: total ? Math.round((done / total) * 100) : 0 };
}
function renderEduStats() {
  const el = document.getElementById("edu-stats");
  if (!el) return;
  const t = tNow(), st = eduStats();
  el.innerHTML = `
    <div class="estat-row">
      <div class="estat-cell"><b>${st.done}<span>/${st.total}</span></b><i>${t.sLsn || "lessons"}</i></div>
      <div class="estat-cell"><b>${st.courses}</b><i>${t.sCourses || "courses done"}</i></div>
      <div class="estat-cell"><b>${st.pct}%</b><i>${t.sProg || "progress"}</i></div>
    </div>
    ${st.pct > 0 ? `<div class="estat-bar"><i style="width:${st.pct}%"></i></div>` : ""}`;
}
function eduHeartsRow() { return ""; }
const eduLessons = (cid) => (EDU_LESSONS[cid] || []);
const eduDone = (cid) => (Array.isArray(eduProg[cid]) ? eduProg[cid] : []);
const eduPct = (cid) => { const n = eduLessons(cid).length; return n ? Math.round(eduDone(cid).length / n * 100) : 0; };
const eduCourse = (cid) => COURSES.find((x) => x.id === cid);
const COURSE_INK = [
  ["#F2A21B", "#DE6408"],
  ["#FF7A55", "#D63A1F"],
  ["#F44E92", "#B4195F"],
  ["#8E6BF2", "#5A2CD2"],
];
function renderCourses() {
  if (!eListEl) return;
  const t = tNow();
  const TR = eduTrack ? EDU_TRACKS.find((x) => x.id === eduTrack) : null;
  const vis = COURSES.filter((C) => (!TR || TR.courses.includes(C.id)) && (eduFam === "all" || C.fam === eduFam));
  eListEl.innerHTML = vis.map((C) => {
    const on = enrolledCourses.includes(C.id);
    const dn = eduDone(C.id).length, total = eduLessons(C.id).length;
    const pct = eduPct(C.id);
    const pP = programOf(C.id);
    let prog = "";
    if ((on || dn > 0) && total) {
      if (pP) {
        const pjAll = (EDU_PROJECTS[C.id] || []);
        const pjSub = pjAll.filter((p) => projState(C.id, p.id).status === "submitted").length;
        prog = `<div class="eprog-t">${dn}/${total} lessons · ${pjSub}/${pjAll.length} projects</div>`;
      } else {
        prog = `<div class="eprog"><i style="width:${pct}%"></i></div><div class="eprog-t">${dn}/${total}</div>`;
      }
    }
    const ci = Math.max(0, COURSES.findIndex((x) => x.id === C.id));
    const ink = COURSE_INK[ci % COURSE_INK.length];
    const codeParts = String(C.code).split(/\s*\u00B7\s*/);
    return `<article class="ecard" data-id="${C.id}" style="--c1:${ink[0]};--c2:${ink[1]}">
      <div class="ehead">
        <div class="ecov"><span class="e-code">${codeParts.map((x) => `<i>${x}</i>`).join("")}</span></div>
        <div class="ehd">
          <div class="etitle">${C.title}<span class="e-open">›</span></div>
          <div class="emeta"><span>${t.cWeeks.replace("{n}", C.weeks)}</span><span>${C.mode}</span><span class="e-rate">★ ${C.rating}</span><span class="e-tag">${pP ? "PRO" : C.tag}</span></div>
        </div>
      </div>
      <div class="ebody">
        ${prog}
        <div class="erow">
          <span class="eprice"><b>${t.cFee.replace("{p}", fmtNum(C.price) + " ₽")}</b></span>
          <button class="enroll ${on ? "on" : ""}" data-id="${C.id}">${on ? t.enrolled : t.enroll}</button>
        </div>
      </div>
    </article>`;
  }).join("");
  eSumEl.hidden = enrolledCourses.length === 0;
  if (!eSumEl.hidden) eSumEl.textContent = t.eEnr.replace("{n}", enrolledCourses.length);
  try { renderOnb(); } catch (_) {}
  try { renderTracks(); } catch (_) {}
}
eListEl.addEventListener("click", (e) => {
  const b = e.target.closest(".enroll");
  if (!b) return;
  const id = b.dataset.id;
  const on = enrolledCourses.includes(id);
  if (on) {
    enrolledCourses = enrolledCourses.filter((x) => x !== id);
  } else {
    enrolledCourses.push(id);
    const C = COURSES.find((x) => x.id === id);
    tg?.HapticFeedback?.notificationOccurred?.("success");
    toast(C ? C.title : "", 2200);
    logEv("edu", "enroll", id);
  }
  try { localStorage.setItem("helpfy_courses", JSON.stringify(enrolledCourses)); } catch (_) {}
  renderCourses();
});
document.getElementById("e-fams")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-efam]");
  if (!b) return;
  eduFam = b.dataset.efam;
  eduTrack = null;
  document.querySelectorAll("#e-fams .ecat").forEach((x) => x.classList.toggle("active", x === b));
  tg?.HapticFeedback?.impactOccurred?.("light");
  renderCourses();
});
let eduTab = "learn";
function eduChrome(listOn) {
  const learn = document.getElementById("edu-learn"), tut = document.getElementById("edu-tutor");
  const isTut = eduTab === "tutor";
  if (learn) learn.hidden = isTut;
  if (tut) tut.hidden = !isTut;
  document.querySelectorAll("#edu-tabs .etab").forEach((x) => x.classList.toggle("active", x.dataset.etab === eduTab));
  const h2 = document.querySelector('#screen-educational [data-i18n="eCoursesT"]');
  if (h2) h2.hidden = !listOn || isTut;
  const fams = document.getElementById("e-fams"), sum = document.getElementById("e-sum"), det = document.getElementById("edu-detail");
  if (fams) fams.hidden = !listOn || isTut;
  const trk = document.getElementById("e-tracks");
  if (trk) trk.hidden = !listOn || isTut;
  if (eListEl) eListEl.hidden = !listOn || isTut;
  if (sum) sum.hidden = !listOn || isTut || enrolledCourses.length === 0;
  if (det) det.hidden = listOn || isTut;
  if (isTut) renderTutor();
}
document.getElementById("edu-tabs")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-etab]");
  if (!b || b.dataset.etab === eduTab) return;
  eduTab = b.dataset.etab;
  tg?.HapticFeedback?.impactOccurred?.("light");
  eduChrome(!eduOpen);
  document.getElementById("screen-educational")?.scrollIntoView({ behavior: "smooth", block: "start" });
});
function openEdu(cid) {
  if (!eduCourse(cid)) return;
  eduOpen = cid; eduView = "path"; eduLsn = 0; eduPicked = null; eduOk = false; eduPractice = false; eduRev = null; eduDiag = null;
  tg?.HapticFeedback?.impactOccurred?.("light");
  eduChrome(false);
  renderEduDetail();
  setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
}
function openEduLesson(cid, idx, practice) {
  if (!eduCourse(cid)) return;
  eduOpen = cid; eduPractice = !!practice; eduRev = null;
  eduQQ = 0; eduClean = true; eduQ2ok = null; eduQ2txt = ""; eduNumOk = null; eduNumTxt = ""; eduMiniOk = null; eduMiniTxt = "";
  eduEnroll(cid);
  eduLsn = Math.max(0, Math.min(idx, eduLessons(cid).length - 1)); eduView = "lesson"; eduPicked = null; eduOk = false; eduQQ = 0; eduClean = true; eduQ2ok = null; eduQ2txt = ""; eduNumOk = null; eduNumTxt = ""; eduMiniOk = null; eduMiniTxt = "";
  tg?.HapticFeedback?.impactOccurred?.("medium");
  eduChrome(false);
  renderEduDetail();
  setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
}
function closeEdu() {
  eduOpen = null; eduView = "path";
  renderCourses();
  eduChrome(true);
}
function eduEnroll(cid) {
  if (!enrolledCourses.includes(cid)) {
    enrolledCourses.push(cid);
    try { localStorage.setItem("helpfy_courses", JSON.stringify(enrolledCourses)); } catch (_) {}
  }
}
function certId(cid) {
  const C = eduCourse(cid);
  const nm = ((auth.user && auth.user.name) || profGet().name || "").trim();
  let h = 0;
  const raw = cid + "|" + nm + "|" + (C ? C.weeks : 0);
  for (let i = 0; i < raw.length; i++) h = (h * 31 + raw.charCodeAt(i)) >>> 0;
  return "HF-" + cid.toUpperCase() + "-" + h.toString(36).toUpperCase().padStart(6, "0").slice(-6);
}
function renderEduDetail() {
  const det = document.getElementById("edu-detail");
  if (!det || !eduOpen) return;
  const vkey = eduView + ":" + (eduView === "lesson" ? eduLsn : eduView === "project" ? eduProjSel : eduView === "summary" ? eduStageSel : "");
  const entering = det.dataset.vkey !== vkey;
  det.dataset.vkey = vkey;
  det.classList.toggle("edu-enter", entering);
  const t = tNow(), l = langCode();
  const C = eduCourse(eduOpen);
  if (!C) { closeEdu(); return; }
  const ls = eduLessons(eduOpen), dn = eduDone(eduOpen), pct = eduPct(eduOpen);
  const acc = eduAccuracy(eduOpen), dueN = reviewDue(eduOpen).length;
  const back = `<button type="button" class="w-back" data-eback><span class="w-chev">‹</span> ${t.wBack}</button>`;
  if (eduView === "cert") {
    const nm = ((auth.user && auth.user.name) || profGet().name || "").trim() || t.certAnon;
    const dt = new Date().toLocaleDateString(l === "fa" ? "fa-IR" : l === "ru" ? "ru-RU" : "en-US", { year: "numeric", month: "long", day: "numeric" });
    det.innerHTML = `${back}
      <div class="ecert" id="ecert">
        <p class="ecert-kicker">Helpfy Education</p>
        <h2>${t.certT}</h2>
        <p class="ecert-name">${escHtml(nm)}</p>
        <p class="ecert-course">${escHtml(C.title)}</p>
        ${((eduCaps[eduOpen] && eduCaps[eduOpen].ts) ? `<p class="ecert-dist">${t.capDist || "with Capstone Project"}</p>` : "")}
        <div class="ecert-row"><span>ID</span><b>${certId(eduOpen)}</b></div>
        <div class="ecert-row"><span>${t.cDate || "Date"}</span><b>${escHtml(dt)}</b></div>
        <p class="ecert-line">${t.certLine}</p>
      </div>
      <button type="button" class="h-req full" data-eprint>${t.certPrint}</button>`;
    return;
  }
  function renderProgram(C, t, l) {
  const pkey = programKeyOf(C.id);
  if (!pkey) return "";
  const P = EDU_PROGRAMS[pkey];
  const v = validateProgram(pkey);
  const projs = (EDU_PROJECTS[C.id] || []);
  const badge = v.errors.length
    ? `<p class="eprac">DRAFT · ${v.errors.length} blocking</p>`
    : `<p class="eprac">PILOT · ${v.live}/${v.total} stages live</p>`;
  const dn0 = eduDone(C.id);
  const ls0 = eduLessons(C.id);
  const P0 = (EDU_PROGRAMS || {})[programKeyOf(C.id)] || {};
  let upHtml = "";
  {
    let found = null;
    for (const s of (P0.stages || [])) {
      if (s.status !== "live") continue;
      const li = (s.lessons || []).find((x) => !dn0.includes(x));
      if (li !== undefined) { found = { k: "l", li }; break; }
      const pj = ((EDU_PROJECTS[C.id] || []).filter((p) => p.stage === s.id)).find((p) => projState(C.id, p.id).status !== "submitted");
      if (pj) { found = { k: "p", pj }; break; }
    }
    upHtml = found
      ? `<button type="button" class="h-req full" data-eupgo style="margin-top:10px">${t.upNext || "Up next"}: ${found.k === "l" ? escHtml((ls0[found.li].t[l] || ls0[found.li].t.en)) : escHtml(found.pj.t[l] || found.pj.t.en)}</button>`
      : `<p class="efeed ok">${t.upDone || "All caught up"}</p>`;
  }
  return `${badge}
    <h3 class="h-sec" style="margin-top:16px">${t.abtT || "About"}</h3>
    <div class="lsn-body">${escHtml(P.audience || "")}</div>
    <div class="lsn-body">Prereqs: ${escHtml(P.prereqs || "")}</div>
    <div class="lsn-body">${(P.outcomes || []).map((o) => {
      const liveLs = [];
      (P.stages || []).filter((s) => s.status === "live").forEach((s) => (s.lessons || []).forEach((li) => { if ((eduLessons(C.id)[li] || {}).lo && eduLessons(C.id)[li].lo.includes(o.id)) liveLs.push(li); }));
      const got = liveLs.length > 0 && liveLs.every((li) => eduDone(C.id).includes(li));
      return `${got ? "&#10003;" : "&#9711;"} <b>${o.id}</b> — ${escHtml(o.text)}`;
    }).join("<br>")}</div>
    ${upHtml}
    <h3 class="h-sec" style="margin-top:16px">${t.syT || "Syllabus"}</h3>
    <p class="lsn-body">${escHtml(P.audience || "")} ${t.syHours ? t.syHours.replace("{h}", P.totalHours) : P.totalHours + "h"} · ${C.weeks} weeks</p>
    <button type="button" class="h-req full ghost" data-eprogram style="margin-top:10px">${t.syT || "Syllabus"}</button>
    <h3 class="h-sec" style="margin-top:16px">${t.pjT || "Projects"} (${projs.length})</h3>
    <div class="elnodes">${projs.map((Pr, i) => {
      const st = projState(C.id, Pr.id);
      const mark = st.status === "submitted" ? `<span class="elnode-ck">✓</span>` : `<span class="elnode-ck num">P${i + 1}</span>`;
      const sub = st.status === "submitted" ? ` · ${st.score}/${Pr.pass}${st.defended ? " · defended" : ""}` : "";
      return `<button type="button" class="elnode current" data-eproj="${i}">${mark}<span class="elnode-tx"><b>${escHtml(Pr.t[l] || Pr.t.en)}${sub}</b><i>${Pr.hours ? Pr.hours + "h" : ""} · +${Pr.xp || 10} XP · ${t.rtyU || "retries unlimited"}</i></span><span class="w-arrow">›</span></button>`;
    }).join("")}</div>`;
}
function renderSyllabus(det, t, l, back) {
  const pkey = programKeyOf(eduOpen);
  const P = pkey ? EDU_PROGRAMS[pkey] : null;
  if (!P) { eduView = "path"; renderEduDetail(); return; }
  const v = validateProgram(pkey);
  det.innerHTML = `${back}
    <p class="lsn-kicker">${t.syT || "Syllabus"}</p>
    <h2 class="lsn-title">${escHtml(P.title)}</h2>
    <div class="lsn-body">${escHtml(P.audience || "")}</div>
    <div class="lsn-body">Prereqs: ${escHtml(P.prereqs || "")}</div>
    <div class="lsn-body">${t.syHours ? t.syHours.replace("{h}", P.totalHours) : P.totalHours + "h"} · ${P.weeks} weeks · ${P.hoursPerWeek}h/week</div>
    <h3 class="h-sec" style="margin-top:14px">${t.syOutcomes || "Outcomes"}</h3>
    <div class="lsn-body">${P.outcomes.map((o) => `<b>${o.id}</b> — ${escHtml(o.text)}`).join("<br>")}</div>
    <h3 class="h-sec" style="margin-top:14px">${t.syStages || "Stages"}</h3>
    <div class="elnodes sylnodes">${P.stages.map((st, si) => {
      const dn = eduDone(eduOpen);
      const ld = (st.lessons || []).filter((li) => dn.includes(li)).length;
      const pjl = (EDU_PROJECTS[eduOpen] || []).filter((p) => p.stage === st.id);
      const pjs = pjl.filter((p) => projState(eduOpen, p.id).status === "submitted").length;

      const live = st.status === "live";
      return (live
        ? `<button type="button" class="elnode current" data-esummary="${si}"><span class="elnode-ck num">${st.n}</span><span class="elnode-tx"><b>${escHtml(st.title)}</b><i>${st.weeks}w | ${st.hours}h | ${(st.outcomes || []).join(",")} | ${(t.syLive || "live")} | ${ld}/${(st.lessons || []).length} | ${pjs}/${pjl.length}</i></span><span class="w-arrow">&rsaquo;</span></button>`
        : `<div class="elnode locked"><span class="elnode-ck num">${st.n}</span><span class="elnode-tx"><b>${escHtml(st.title)}</b><i>${st.weeks}w | ${st.hours}h | ${(st.outcomes || []).join(",")} | ${(t.syPlanned || "planned")}</i></span></div>`);
    }).join("")}</div>
    <h3 class="h-sec" style="margin-top:14px">${t.syGrad || "Graduation"}</h3>
    <div class="lsn-body">${escHtml(P.grad || "")}</div>
    <h3 class="h-sec" style="margin-top:14px">${t.syVal || "Validation"}</h3>
    ${v.errors.length ? `<div class="eq2-rev">${escHtml(v.errors.join(" | "))}</div>` : `<p class="efeed ok">PILOT · ${v.live}/${v.total} stages live</p>`}
    ${v.warnings.length ? `<div class="lsn-body">Notes: ${escHtml(v.warnings.join(" | "))}</div>` : ""}`;
}
function renderProject(det, t, l, back) {
  const projs = (EDU_PROJECTS[eduOpen] || []);
  const P = projs[eduProjSel];
  if (!P) { eduView = "path"; renderEduDetail(); return; }
  const st = projState(eduOpen, P.id);
  const score = projScore(P, st);
  const msDone = (P.ms || []).every((_, i) => st.ms[i]);
  const txtOk = (st.text || "").trim().length >= 20;
  det.innerHTML = `${back}
    <p class="lsn-kicker">${t.pjT || "Projects"} · ${escHtml(P.kind || "")} · ${escHtml(P.stage || "")}</p>
    <h2 class="lsn-title">${escHtml(P.t[l] || P.t.en)}</h2>
    <div class="lsn-body">${mdLite(P.b[l] || P.b.en)}</div>
    <h3 class="h-sec" style="margin-top:14px">${t.pjMS || "Milestones"}</h3>
    <div class="eopts">${(P.ms || []).map((m, i) => `<button type="button" class="eopt${st.ms[i] ? " ok" : ""}" data-emstone="${i}">${st.ms[i] ? "✓ " : "○ "}${escHtml(m.t[l] || m.t.en || m.t)}</button>`).join("")}</div>
    <h3 class="h-sec" style="margin-top:14px">${t.pjEvidence || "Evidence"}</h3>
    <label class="pf-field"><span>${t.pjPh || "Results, numbers, links (20+ chars)"}</span><textarea id="eproj-text" rows="4" maxlength="2000">${escHtml(st.text || "")}</textarea></label>
    <h3 class="h-sec" style="margin-top:14px">${t.pjRubric || "Rubric — tick what you met"}</h3>
    <div class="eopts">${(P.rubric || []).map((r, i) => `<button type="button" class="eopt${st.self[i] ? " ok" : ""}" data-erubric="${i}">${st.self[i] ? "✓ " : "○ "}${escHtml(r.t[l] || r.t.en)} (+${r.w})</button>`).join("")}</div>
    <p class="efeed${score >= P.pass ? " ok" : ""}">${t.pjScore ? t.pjScore.replace("{s}", score).replace("{p}", P.pass) : score + "/" + P.pass}</p>
    <button type="button" class="h-req full" data-eprojsub>${st.status === "submitted" ? (t.pjResubmit || "Resubmit") : (t.pjSubmit || "Submit project")}</button>
    ${st.status === "submitted" ? `<p class="efeed ok">${t.pjSubmitted || "Submitted (self-assessed)"} · ${st.score}/${P.pass}${st.defended ? " · defended" : ""}</p>` : ""}
    <h3 class="h-sec" style="margin-top:14px">${t.rvT || "Reviews"}</h3>
    ${st.hist.length ? st.hist.map((h, i) => `<div class="rv-row"><span>#${i + 1} · ${new Date(h.ts).toLocaleDateString()}</span><b>${h.score}/${P.pass}</b></div>`).join("") : `<div class="lsn-body">${t.rvEmpty || "No submissions yet"}</div>`}
    ${(P.hints || []).length ? `<h3 class="h-sec" style="margin-top:14px">${t.hintT || "Get a hint"}</h3>
    ${(P.hints || []).slice(0, st.hints || 0).map((h, i) => `<div class="hintbox"><b>${i + 1}</b> ${escHtml(h[l] || h.en || h)}</div>`).join("")}
    ${(st.hints || 0) < (P.hints || []).length ? `<button type="button" class="h-req full ghost" data-ehint style="margin-top:10px">${(st.hints || 0) ? (t.hintMore || "More help") : (t.hintT || "Get a hint")}</button>` : ""}` : ""}
    <h3 class="h-sec" style="margin-top:14px">${t.pjDefense || "Defense (written)"}</h3>
    <div class="lsn-body">${escHtml(P.fails ? (P.fails[l] || P.fails.en) : "")}</div>
    ${P.retro ? `<div class="whybox"><b>${t.rflT || "Reflect"}</b> ${escHtml(P.retro[l] || P.retro.en)}</div>` : ""}
    ${[0, 1, 2].map((i) => `<label class="pf-field"><span>${(t["pjD" + i] || "Answer " + (i + 1))}</span><textarea id="edef-${i}" rows="2" maxlength="1000">${escHtml(st.def[i] || "")}</textarea></label>`).join("")}
    <button type="button" class="h-req full ghost" data-edefsave style="margin-top:10px">${t.pjDefSave || "Save defense"}</button>
    <p class="efeed">${t.pjSelf || "Self-assessed on-device — no human review in this build."}</p>`;
}
  function renderSummary(det, t, l, back) {
  const P = programOf(eduOpen);
  const st = P ? (P.stages || [])[eduStageSel] : null;
  if (!P || !st) { eduView = "path"; renderEduDetail(); return; }
  const dn = eduDone(eduOpen);
  const ld = (st.lessons || []).filter((li) => dn.includes(li)).length;
  const pj = (EDU_PROJECTS[eduOpen] || []).filter((p) => p.stage === st.id);
  const ps = pj.filter((p) => projState(eduOpen, p.id).status === "submitted").length;
  const outs = (st.outcomes || []).map((oid) => {
    const o = (P.outcomes || []).find((x) => x.id === oid);
    return o ? `<b>${o.id}</b> — ${escHtml(o.text)}` : oid;
  }).join("<br>");
  const refs = (st.refs || []).map((r) => {
    const S = (EDU_SOURCES || []).find((x) => x.id === r.s);
    if (!S) return "";
    const kb = r.kind === "required" ? (t.reqT || "Required") : r.kind === "advanced" ? (t.advT || "Advanced") : (t.recT || "Recommended");
    return `<div class="refrow"><span class="kind k-${r.kind}">${escHtml(kb)}</span><span><a href="${escHtml(S.url)}" target="_blank" rel="noopener">${escHtml(S.title)}</a> · ${escHtml(S.org || "")}<i>${escHtml(S.section || "")}</i></span></div>`;
  }).join("");
  const firstOpen = (st.lessons || []).find((li) => !dn.includes(li));
  det.innerHTML = `${back}
    <p class="lsn-kicker">${t.sumT || "Summary"} · ${t.syStages || "Stages"} ${st.n}</p>
    <h2 class="lsn-title">${escHtml(st.title)}</h2>
    <div class="lsn-body">${st.weeks}w · ${st.hours}h · ${(st.outcomes || []).join(", ")} · ${t.masT || "Mastery"} ${ld}/${(st.lessons || []).length} · ${ps}/${pj.length}</div>
    <div class="sum-cards">${(st.cards || []).map((c) => `<div class="sum-card"><b>${escHtml(c.k)}</b><code>${escHtml(c.f)}</code><span>${escHtml(c.d)}</span></div>`).join("")}</div>
    <h3 class="h-sec" style="margin-top:14px">${t.syOutcomes || "Outcomes"}</h3>
    <div class="lsn-body">${outs}</div>
    <h3 class="h-sec" style="margin-top:14px">${t.sumRef || "Reference library"}</h3>
    ${refs || ""}
    <button type="button" class="h-req full" data-eslearn style="margin-top:14px">${t.sumStart || "Start learning"}</button>`;
}
  if (eduView === "summary") { renderSummary(det, t, l, back); return; }
  if (eduView === "syllabus") { renderSyllabus(det, t, l, back); return; }
  if (eduView === "project") { renderProject(det, t, l, back); return; }
  if (eduView === "review") {
    renderReview(det, t, l);
    return;
  }
  if (eduView === "capstone") {
    const CP = EDU_CAPS[eduOpen];
    if (!CP) { eduView = "path"; renderEduDetail(); return; }
    const saved = (eduCaps[eduOpen] && eduCaps[eduOpen].ts) ? eduCaps[eduOpen] : null;
    det.innerHTML = `${back}
      <p class="lsn-kicker">${t.capT || "Capstone project"}</p>
      <h2 class="lsn-title">${escHtml(CP.t[l] || CP.t.en)}</h2>
      <div class="lsn-body">${escHtml(CP.b[l] || CP.b.en)}</div>
      <h3 class="lsn-q">${t.capRubric || "Rubric — tick all three to submit"}</h3>
      <div class="eopts">${CP.r.map((r, i) => `<button type="button" class="eopt${eduCapCk[i] ? " ok" : ""}" data-capck="${i}">${eduCapCk[i] ? "✓ " : "○ "}${escHtml(r[l] || r.en)}</button>`).join("")}</div>
      <label class="pf-field"><span>${t.capWrite || "Describe your work"}</span><textarea id="cap-text" rows="4" maxlength="2000">${escHtml(saved ? saved.text : "")}</textarea></label>
      <button type="button" class="h-req full" data-capsave>${saved ? (t.capDone || "Submitted") : (t.capSub || "Submit project")}</button>`;
    return;
  }
  if (eduView === "diag") {
    const ls2 = eduLessons(eduOpen);
    const picks = [0, 2, 4].filter((i) => ls2[i]);
    if (!eduDiag) eduDiag = { pos: 0, score: 0, picked: null };
    const back2 = `${back}`;
    if (eduDiag.pos >= picks.length) {
      const s = eduDiag.score;
      const msg = s <= 1 ? (t.dgR0 || "Start from lesson 1 — strong foundations first.") : s === 2 ? (t.dgR1 || "Solid base — breeze through the first lessons, then push.") : (t.dgR2 || "Advanced — use Review mode and the capstone.");
      det.innerHTML = `${back2}
      <div class="efail">
        <span class="efail-av">${BOT_SVG}</span>
        <h2>${s}/3</h2>
        <p>${msg}</p>
        <button type="button" class="h-req full" data-eback>${t.wzGo || "Continue"}</button>
      </div>`;
      return;
    }
    const L = ls2[picks[eduDiag.pos]];
    det.innerHTML = `${back2}
      <p class="lsn-kicker">${t.dgT || "Check my level"} ${eduDiag.pos + 1} · 3</p>
      <h3 class="lsn-q">${escHtml(L.q[l] || L.q.en)}</h3>
      <div class="eopts">${L.o.map((o, i) => {
        let cls = "eopt";
        if (eduDiag.picked !== null) cls += i === L.a ? " ok" : (i === eduDiag.picked ? " bad" : " dim");
        return `<button type="button" class="${cls}" data-diagpick="${i}"${eduDiag.picked !== null && i !== L.a && i !== eduDiag.picked ? " disabled" : ""}>${escHtml(o[l] || o.en)}</button>`;
      }).join("")}</div>
      <button type="button" class="h-req full" data-diagnext${eduDiag.picked === null ? " hidden" : ""}>${t.wzGo}</button>`;
    return;
  }
  if (eduView === "lesson") {
    const L = ls[eduLsn];
    if (!L) { eduView = "path"; renderEduDetail(); return; }
    const showQ2 = eduQQ === 1 && L.q2 && L.a2;
    let qblock = `<p class="step">${t.st2 || "02 | Quiz"}${L.lv && L.lv.q ? `<span class="lvl">${escHtml(L.lv.q)}</span>` : ""}</p><h3 class="lsn-q">${escHtml(L.q[l] || L.q.en)}</h3>
      <div class="eopts">${L.o.map((o, i) => {
        let cls = "eopt";
        if (eduPicked !== null) cls += i === L.a ? " ok" : (i === eduPicked ? " bad" : " dim");
        return `<button type="button" class="${cls}" data-eopt="${i}"${eduPicked !== null && i !== L.a && i !== eduPicked ? " disabled" : ""}>${escHtml(o[l] || o.en)}</button>`;
      }).join("")}</div>
      <p class="efeed${eduPicked === null ? "" : eduOk ? " ok" : " bad"}"${eduPicked === null ? " hidden" : ""}>${eduPicked === null ? "" : eduOk ? t.correctT : t.wrongT}</p>
      ${eduPicked !== null && L.why ? `<div class="whybox"><b>${t.whyT || "Why"}</b> ${escHtml(L.why[l] || L.why.en)}</div>` : ""}
      <button type="button" class="h-req full" data-enext${eduOk ? "" : " hidden"}>${t.wzGo}</button>`;
    if (showQ2) {
      qblock = `<p class="step">${t.st3 || "03 | Recall"}${L.lv && L.lv.q2 ? `<span class="lvl">${escHtml(L.lv.q2)}</span>` : ""}</p><h3 class="lsn-q">${escHtml(L.q2[l] || L.q2.en)}</h3>
      <label class="pf-field"><span>${t.eqPh || "Type it here"}</span><input id="eq2-in" maxlength="60" autocomplete="off" value="${escHtml(eduQ2txt)}"></label>
      <button type="button" class="h-req full" data-eq2go${eduQ2ok === null ? "" : " hidden"}>${t.eqCheck || "Check"}</button>
      <p class="efeed${eduQ2ok === null ? "" : eduQ2ok ? " ok" : " bad"}"${eduQ2ok === null ? " hidden" : ""}>${eduQ2ok === null ? "" : eduQ2ok ? t.correctT : t.wrongT}</p>
      ${eduQ2ok !== null && L.why ? `<div class="whybox"><b>${t.whyT || "Why"}</b> ${escHtml(L.why[l] || L.why.en)}</div>` : ""}
      ${eduQ2ok === false ? `<div class="eq2-rev">${t.eqRev || "Correct answer:"} <b>${escHtml(L.a2[l] || L.a2.en)}</b></div>` : ""}
      <button type="button" class="h-req full" data-enext${eduQ2ok === null ? " hidden" : ""}>${t.wzGo}</button>`;
    }
    det.innerHTML = `${back}
      <p class="lsn-kicker">${t.lsnN.replace("{n}", eduLsn + 1)} · ${ls.length}</p>
      ${eduHeartsRow()}
      ${eduPractice ? `<p class="eprac">${t.prBadge || "Practice · +1 heart, no XP"}</p>` : ""}
      <h2 class="lsn-title">${escHtml(L.t[l] || L.t.en)}</h2>
      <p class="mstate mstate--${masteryOf(eduOpen, eduLsn)}">${mstateHtml(eduOpen, eduLsn, t)}</p>
      <p class="step">${t.st1 || "01 | Read"}</p>
      <div class="lsn-body">${mdLite(L.b[l] || L.b.en)}</div>
      ${L.obj ? `<div class="lobj"><b>${t.objT || "Objectives"}</b><ul>${L.obj.map((o) => `<li>${escHtml(o[l] || o.en || o)}</li>`).join("")}</ul></div>` : ""}
      ${(L.src || []).length ? `<div class="lsrc"><b>${t.srcT || "Sources"}</b>: ${(L.src || []).map((s) => { const S = (EDU_SOURCES || []).find((x) => x.id === s); return S ? `<a href="${escHtml(S.url)}" target="_blank" rel="noopener">${escHtml(S.org || S.id)}</a>` : escHtml(s); }).join(" | ")}</div>` : ""}
      ${qblock}
      ${L.num ? `<p class="step">${t.st4 || "04 | Calculate"}${L.lv && L.lv.num ? `<span class="lvl">${escHtml(L.lv.num)}</span>` : ""}</p><h3 class="lsn-q">${escHtml(L.num.p[l] || L.num.p.en)}</h3>
      <label class="pf-field"><span>${t.nmPh || "Type the number"}</span><input id="enum-in" inputmode="decimal" autocomplete="off" value="${escHtml(eduNumTxt)}"></label>
      <button type="button" class="h-req full" data-enumgo>${t.eqCheck || "Check"}</button>
      <p class="efeed${eduNumOk === null ? "" : eduNumOk ? " ok" : " bad"}"${eduNumOk === null ? " hidden" : ""}>${eduNumOk === null ? "" : eduNumOk ? t.correctT : t.wrongT}</p>` : ""}
      ${L.mini ? `<p class="step">${t.st5 || "05 | Build"}</p>
      <h3 class="lsn-q">${escHtml(L.mini.t[l] || L.mini.t.en)}</h3>
      <div class="lsn-body"><p>${escHtml(L.mini.d[l] || L.mini.d.en)}</p></div>
      ${miniDone(eduOpen, eduLsn) ? `<p class="efeed ok">&#10003; ${t.miniDone || "Built"}</p>` : `
      <label class="pf-field"><span>${t.miniPh || "Type your answer"}</span><input id="emini-in" maxlength="60" autocomplete="off" value="${escHtml(eduMiniTxt)}"></label>
      <button type="button" class="h-req full" data-eminigo>${t.eqCheck || "Check"}</button>
      <p class="efeed${eduMiniOk === null ? "" : eduMiniOk ? " ok" : " bad"}"${eduMiniOk === null ? " hidden" : ""}>${eduMiniOk === null ? "" : eduMiniOk ? t.correctT : t.wrongT}</p>`}` : ""}
      <h3 class="h-sec" style="margin-top:16px">${t.discT || "Discuss"}</h3>
      ${(discList(eduOpen, eduLsn)).map((d, i) => `<div class="hintbox"><b>Q: ${escHtml(d.q)}</b><br><span class="disc-ai">${t.discAI || "AI answer from lesson text"}</span><br>${escHtml(d.a)}<br><button type="button" class="w-link" data-ediscres="${i}">${d.resolved ? (t.discOpen || "Reopen") : (t.discRes || "Resolve")}</button>${d.resolved ? " &#10003;" : ""}</div>`).join("") || `<div class="lsn-body">${t.discEmpty || "No questions yet"}</div>`}
      <label class="pf-field"><span>${t.discPh || "Ask about this lesson"}</span><input id="edisc-in" maxlength="200" autocomplete="off"></label>
      <button type="button" class="h-req full ghost" data-ediscask style="margin-top:10px">${t.discAsk || "Ask"}</button>`;
    return;
  }
  det.innerHTML = `${back}
    <div class="epath-head" style="background:linear-gradient(135deg,${C.g1},${C.g2})">
      <span class="e-code">${C.code}</span>
      <h2>${escHtml(C.title)}</h2>
      <p>${t.cWeeks.replace("{n}", C.weeks)} · ${C.mode} · ★ ${C.rating}</p>
      <p class="epath-time">${(t.studyT || "About {n} min + project").replace("{n}", studyMins(eduOpen))}</p>
      <div class="eprog light"><i style="width:${pct}%"></i></div>
      <span class="eprog-t light">${dn.length}/${ls.length}${acc !== null ? " · " + (t.masAcc || "Accuracy {n}%").replace("{n}", acc) : ""}</span>
    </div>
    ${programOf(eduOpen) ? renderProgram(C, t, l) : ""}
    <h3 class="h-sec" style="margin-top:16px">${t.pathT}</h3>
    <div class="elnodes">${ls.map((L, i) => {
      const done = dn.includes(i);
      const locked = i > 0 && !dn.includes(i - 1);
      const st = done ? "done" : locked ? "locked" : "current";
      const mark = done ? `<span class="elnode-ck">✓</span>` : locked
        ? `<span class="elnode-ck lock"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="3" stroke="currentColor" stroke-width="2.2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2.2"/></svg></span>`
        : `<span class="elnode-ck num">${i + 1}</span>`;
      return `<button type="button" class="elnode ${st}" data-elsn="${i}"${locked ? ' aria-disabled="true"' : ""}>${mark}<span class="elnode-tx"><b>${escHtml(L.t[l] || L.t.en)}${(programOf(eduOpen) && miniDone(eduOpen, i)) ? `<span class="minidone">&#10003;</span>` : ""}</b></span><span class="w-arrow">›</span></button>`;
    }).join("")}</div>
    ${(programOf(eduOpen) ? programComplete(eduOpen) : (pct === 100 && ls.length)) ? `<button type="button" class="h-req full" data-ecert style="margin-top:14px">${t.certBtn}</button>` : `<button type="button" class="h-req full" data-estart style="margin-top:14px">${t.startL}</button>`}
    ${dueN ? `<button type="button" class="h-req full ghost" data-ereview style="margin-top:10px">${(t.revBtn || "Review {n}").replace("{n}", dueN)}</button>` : ""}
    <div class="erow2">
      <button type="button" class="h-req full ghost" data-eddiag style="margin-top:10px">${t.dgGo || "Check my level"}</button>
      <button type="button" class="h-req full ghost" data-ecap style="margin-top:10px">${(eduCaps[eduOpen] && eduCaps[eduOpen].ts) ? (t.capDone || "Submitted") : (t.capT || "Capstone project")}</button>
    </div>
    ${renderReads(C, t)}`;
}
document.getElementById("edu-detail")?.addEventListener("click", (e) => {
  const t = tNow();
  const bk = e.target.closest("[data-eback]");
  if (bk) {
    tg?.HapticFeedback?.impactOccurred?.("light");
    if (eduView !== "path") { eduView = "path"; eduPicked = null; eduOk = false; eduPractice = false; eduRev = null; eduDiag = null; eduQQ = 0; eduQ2ok = null; eduQ2txt = ""; eduNumOk = null; eduNumTxt = ""; renderEduDetail(); return; }
    closeEdu();
    setTimeout(() => document.getElementById("e-list")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return;
  }
  const st = e.target.closest("[data-estart]");
  if (st) {
    const dn = eduDone(eduOpen);
    const ls = eduLessons(eduOpen);
    let i = 0;
    while (i < ls.length && dn.includes(i)) i++;
    if (i >= ls.length) i = 0;
    openEduLesson(eduOpen, i, false);
    return;
  }
  const nd = e.target.closest("[data-elsn]");
  if (nd) {
    const i = Number(nd.dataset.elsn), dn = eduDone(eduOpen);
    if (i > 0 && !dn.includes(i - 1)) { toast(t.lockedT, 2000); return; }
    const P0 = programOf(eduOpen), st0 = P0 ? stageOf(eduOpen, i) : null;
    if (st0 && !stageUnlockedFor(P0, eduOpen, st0.id)) { toast(t.lockedPrev || "Finish the previous stage projects first", 2400); return; }
    openEduLesson(eduOpen, i, false);
    return;
  }
  const epr = e.target.closest("[data-epractice]");
  if (epr) {
    const dn = eduDone(eduOpen);
    if (!dn.length) return;
    openEduLesson(eduOpen, dn[0], true);
    return;
  }
  const erw = e.target.closest("[data-ereview]");
  if (erw) {
    openReview(eduOpen);
    return;
  }
  const rp = e.target.closest("[data-revpick]");
  if (rp && eduRev && !eduRev.ok) {
    const i = Number(rp.dataset.revpick);
    const L = eduLessons(eduRev.cid)[eduRev.list[eduRev.pos]];
    if (!L) return;
    const first = eduRev.picked === null;
    eduRev.picked = i;
    try { masterRec(eduRev.cid, eduRev.list[eduRev.pos]).a++; } catch (_) {}
    if (i === L.a) {
      eduRev.ok = true;
      try { masterRec(eduRev.cid, eduRev.list[eduRev.pos]).c++; saveMaster(); } catch (_) {}
      tg?.HapticFeedback?.notificationOccurred?.("success");
    } else {
      try { saveMaster(); } catch (_) {}
      tg?.HapticFeedback?.notificationOccurred?.("error");
    }
    renderEduDetail();
    return;
  }
  const rnx = e.target.closest("[data-revnext]");
  if (rnx && eduRev) {
    eduRev.pos++; eduRev.picked = null; eduRev.ok = false;
    renderEduDetail();
    setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return;
  }
  const erd = e.target.closest("[data-eread]");
  if (erd) {
    const i = Number(erd.dataset.eread);
    const arr = Array.isArray(eduReads[eduOpen]) ? eduReads[eduOpen] : [];
    const ix = arr.indexOf(i);
    if (ix >= 0) arr.splice(ix, 1); else arr.push(i);
    eduReads[eduOpen] = arr;
    saveReads();
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderEduDetail();
    return;
  }
  const ecp = e.target.closest("[data-ecap]");
  if (ecp) {
    if (!EDU_CAPS[eduOpen]) return;
    eduCapCk = [false, false, false];
    eduView = "capstone";
    tg?.HapticFeedback?.impactOccurred?.("medium");
    renderEduDetail();
    setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return;
  }
  const cck = e.target.closest("[data-capck]");
  if (cck) {
    const i = Number(cck.dataset.capck);
    eduCapCk[i] = !eduCapCk[i];
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderEduDetail();
    return;
  }
  const csv = e.target.closest("[data-capsave]");
  if (csv) {
    const tx = (document.getElementById("cap-text")?.value || "").trim();
    if (!tx || !eduCapCk.every(Boolean)) { toast(t.capNeed || "Tick all three checks and describe your work.", 2400); return; }
    eduCaps[eduOpen] = { text: tx.slice(0, 2000), ts: Date.now() };
    saveCaps();
    tg?.HapticFeedback?.notificationOccurred?.("success");
    logEv("edu", "capstone", eduOpen);
    renderEduDetail();
    toast(t.capDone || "Submitted", 2200);
    return;
  }
  const edg = e.target.closest("[data-eddiag]");
  if (edg) {
    eduDiag = { pos: 0, score: 0, picked: null };
    eduView = "diag";
    tg?.HapticFeedback?.impactOccurred?.("medium");
    renderEduDetail();
    setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return;
  }
  const dpk = e.target.closest("[data-diagpick]");
  if (dpk && eduDiag && eduDiag.picked === null) {
    const i = Number(dpk.dataset.diagpick);
    const ls2 = eduLessons(eduOpen);
    const picks = [0, 2, 4].filter((x) => ls2[x]);
    const L = ls2[picks[eduDiag.pos]];
    if (!L) return;
    eduDiag.picked = i;
    if (i === L.a) { eduDiag.score++; tg?.HapticFeedback?.notificationOccurred?.("success"); }
    else tg?.HapticFeedback?.notificationOccurred?.("error");
    renderEduDetail();
    return;
  }
  const dnx = e.target.closest("[data-diagnext]");
  if (dnx && eduDiag) {
    if (eduDiag.pos + 1 >= 3 || eduDiag.pos + 1 >= [0, 2, 4].filter((x) => eduLessons(eduOpen)[x]).length) {
      logEv("edu", "diag", eduOpen + ":" + eduDiag.score);
    }
    eduDiag.pos++; eduDiag.picked = null;
    renderEduDetail();
    setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return;
  }
  const op = e.target.closest("[data-eopt]");
  if (op && (eduPicked === null || !eduOk)) {
    const i = Number(op.dataset.eopt);
    const L = eduLessons(eduOpen)[eduLsn];
    if (!L) return;
    const first = eduPicked === null;
    eduPicked = i;
    try { masterRec(eduOpen, eduLsn).a++; } catch (_) {}
    if (i === L.a) {
      eduOk = true;
      try { masterRec(eduOpen, eduLsn).c++; } catch (_) {}
      try { saveMaster(); } catch (_) {}
      tg?.HapticFeedback?.notificationOccurred?.("success");
    } else {
      eduClean = false;
      try { tutLastWrong = { cid: eduOpen, idx: eduLsn, q: 0, picked: i }; } catch (_) {}
      try { saveMaster(); } catch (_) {}
      tg?.HapticFeedback?.notificationOccurred?.("error");
    }
    renderEduStats();
    renderEduDetail();
    return;
  }
  const eq = e.target.closest("[data-eq2go]");
  if (eq && eduView === "lesson" && eduQ2ok === null) {
    const inp = document.getElementById("eq2-in");
    const val = (inp?.value || "").trim();
    if (!val) { try { inp?.focus(); } catch (_) {} return; }
    const L = eduLessons(eduOpen)[eduLsn];
    if (!L || !L.a2) return;
    const l = langCode();
    eduQ2txt = val;
    try { masterRec(eduOpen, eduLsn).a++; } catch (_) {}
    if (normAns(val) === normAns(L.a2[l] || L.a2.en)) {
      eduQ2ok = true;
      try { masterRec(eduOpen, eduLsn).c++; } catch (_) {}
      try { saveMaster(); } catch (_) {}
      tg?.HapticFeedback?.notificationOccurred?.("success");
    } else {
      eduClean = false;
      eduQ2ok = false;
      try { tutLastWrong = { cid: eduOpen, idx: eduLsn, q: 1, picked: val }; } catch (_) {}
      try { saveMaster(); } catch (_) {}
      tg?.HapticFeedback?.notificationOccurred?.("error");
    }
    renderEduStats();
    renderEduDetail();
    return;
  }
  const nx = e.target.closest("[data-enext]");
  if (nx) {
    const Lx = eduView === "lesson" ? eduLessons(eduOpen)[eduLsn] : null;
    if (eduView === "lesson" && eduQQ === 0 && Lx && Lx.q2 && Lx.a2 && eduOk) {
      eduQQ = 1; eduPicked = null; eduOk = false; eduQ2ok = null; eduQ2txt = "";
      tg?.HapticFeedback?.impactOccurred?.("light");
      renderEduDetail();
      setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
      return;
    }
    if (eduView === "lesson") {
      if (eduPractice) {
        /* practice run: no rewards */
      } else {
        const dn = eduDone(eduOpen);
        const isNew = !dn.includes(eduLsn);
        if (isNew) { dn.push(eduLsn); eduProg[eduOpen] = dn; saveEduProg(); }
        if (isNew) {
          logEv("edu", "lesson_done", eduOpen + ":" + eduLsn);
          celebrate(false);
        }
      }
    }
    if (eduPractice) {
      eduPractice = false; eduView = "path"; eduPicked = null; eduOk = false;
      renderEduStats();
      renderEduDetail();
      setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
      return;
    }
    const ls = eduLessons(eduOpen);
    if (eduLsn + 1 < ls.length) {
      eduLsn++; eduView = "lesson"; eduPicked = null; eduOk = false; eduQQ = 0; eduClean = true; eduQ2ok = null; eduQ2txt = ""; eduNumOk = null; eduNumTxt = ""; eduMiniOk = null; eduMiniTxt = "";
    } else {
      eduView = "path"; eduPicked = null; eduOk = false;
    }
    renderEduDetail();
    setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return;
  }
    const ep = e.target.closest("[data-eprogram]");
  if (ep) {
    eduView = "syllabus";
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderEduDetail();
    setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return;
  }
  const pj = e.target.closest("[data-eproj]");
  if (pj) {
    eduProjSel = Number(pj.dataset.eproj);
    eduView = "project";
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderEduDetail();
    setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return;
  }
  const em = e.target.closest("[data-emstone]");
  if (em && eduView === "project") {
    const P = (EDU_PROJECTS[eduOpen] || [])[eduProjSel];
    if (!P) return;
    slurpProjectText();
    const st = projState(eduOpen, P.id);
    const i = Number(em.dataset.emstone);
    st.ms[i] = !st.ms[i];
    saveProj();
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderEduDetail();
    return;
  }
  const er = e.target.closest("[data-erubric]");
  if (er && eduView === "project") {
    const P = (EDU_PROJECTS[eduOpen] || [])[eduProjSel];
    if (!P) return;
    slurpProjectText();
    const st = projState(eduOpen, P.id);
    const i = Number(er.dataset.erubric);
    st.self[i] = !st.self[i];
    saveProj();
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderEduDetail();
    return;
  }
  const es = e.target.closest("[data-eprojsub]");
  if (es && eduView === "project") {
    const P = (EDU_PROJECTS[eduOpen] || [])[eduProjSel];
    if (!P) return;
    const st = projState(eduOpen, P.id);
    try { st.text = document.getElementById("eproj-text")?.value || ""; } catch (_) {}
    const score = projScore(P, st);
    st.score = score;
    const msDone = (P.ms || []).every((_, i) => st.ms[i]);
    const txtOk = (st.text || "").trim().length >= 20;
    if (msDone && txtOk && score >= P.pass) {
      const first = st.status !== "submitted";
      st.status = "submitted";
      st.hist.push({ ts: Date.now(), score });
      saveProj();
      toast(first ? (t.pjDone || "Project submitted") : (t.pjUpdated || "Project updated"), 2000);
      logEv("edu", "proj_submit", eduOpen + ":" + P.id + ":" + score);
      celebrate(false);
    } else {
      saveProj();
      toast(t.pjNeed || "Finish milestones, evidence (20+ chars), pass score", 2400);
      tg?.HapticFeedback?.notificationOccurred?.("error");
    }
    renderEduDetail();
    return;
  }
  const ed = e.target.closest("[data-edefsave]");
  if (ed && eduView === "project") {
    const P = (EDU_PROJECTS[eduOpen] || [])[eduProjSel];
    if (!P) return;
    const st = projState(eduOpen, P.id);
    let ok = true;
    for (let i = 0; i < 3; i++) {
      try { st.def[i] = document.getElementById("edef-" + i)?.value || ""; } catch (_) {}
      if ((st.def[i] || "").trim().length < 10) ok = false;
    }
    if (ok && !st.defended) { st.defended = true; toast(t.defDone || "Defense recorded", 2000); }
    saveProj();
    renderEduDetail();
    return;
  }
  const ng = e.target.closest("[data-enumgo]");
  if (ng && eduView === "lesson") {
    const L = eduLessons(eduOpen)[eduLsn];
    if (!L || !L.num) return;
    const inp = document.getElementById("enum-in");
    const raw = ((inp?.value || "").trim()).replace(",", ".");
    const v = Number(raw);
    if (!raw || !isFinite(v)) { try { inp?.focus(); } catch (_) {} return; }
    eduNumTxt = raw;
    try { masterRec(eduOpen, eduLsn).a++; } catch (_) {}
    if (Math.abs(v - L.num.ans) <= (L.num.tol || 0)) {
      if (eduNumOk !== true) { try { masterRec(eduOpen, eduLsn).c++; } catch (_) {} }
      eduNumOk = true;
      try { saveMaster(); } catch (_) {}
      tg?.HapticFeedback?.notificationOccurred?.("success");
    } else {
      eduNumOk = false;
      eduClean = false;
      try { tutLastWrong = { cid: eduOpen, idx: eduLsn, q: 2, picked: raw }; } catch (_) {}
      try { saveMaster(); } catch (_) {}
      tg?.HapticFeedback?.notificationOccurred?.("error");
    }
    renderEduStats();
    renderEduDetail();
    return;
  }
  const esy = e.target.closest("[data-esummary]");
  if (esy) {
    eduStageSel = Number(esy.dataset.esummary);
    eduView = "summary";
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderEduDetail();
    setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return;
  }
  const esl = e.target.closest("[data-eslearn]");
  if (esl && eduView === "summary") {
    const P = programOf(eduOpen);
    const st = P ? (P.stages || [])[eduStageSel] : null;
    if (!st) return;
    const dn = eduDone(eduOpen);
    const li = (st.lessons || []).find((x) => !dn.includes(x));
    openEduLesson(eduOpen, li !== undefined ? li : (st.lessons || [])[0], false);
    return;
  }
  const hh = e.target.closest("[data-ehint]");
  if (hh && eduView === "project") {
    const P = (EDU_PROJECTS[eduOpen] || [])[eduProjSel];
    if (!P) return;
    const st = projState(eduOpen, P.id);
    st.hints = Math.min((st.hints || 0) + 1, (P.hints || []).length);
    saveProj();
    tg?.HapticFeedback?.impactOccurred?.("light");
    renderEduDetail();
    return;
  }
  const mn = e.target.closest("[data-eminigo]");
  if (mn && eduView === "lesson") {
    const L = eduLessons(eduOpen)[eduLsn];
    if (!L || !L.mini) return;
    const l = langCode();
    const inp = document.getElementById("emini-in");
    const val = (inp?.value || "").trim();
    if (!val) { try { inp?.focus(); } catch (_) {} return; }
    eduMiniTxt = val;
    if (normAns(val) === normAns(L.mini.a[l] || L.mini.a.en)) {
      eduMiniOk = true;
      if (!miniDone(eduOpen, eduLsn)) {
        if (!eduProj[eduOpen]) eduProj[eduOpen] = {};
        if (!eduProj[eduOpen].mini) eduProj[eduOpen].mini = {};
        eduProj[eduOpen].mini[eduLsn] = 1;
        saveProj();
      }
      tg?.HapticFeedback?.notificationOccurred?.("success");
    } else {
      eduMiniOk = false;
      tg?.HapticFeedback?.notificationOccurred?.("error");
    }
    renderEduStats();
    renderEduDetail();
    return;
  }
  const up = e.target.closest("[data-eupgo]");
  if (up) {
    const dn0 = eduDone(eduOpen);
    const P0 = programOf(eduOpen);
    let done = false;
    for (const s of ((P0 || {}).stages || [])) {
      if (s.status !== "live") continue;
      const li = (s.lessons || []).find((x) => !dn0.includes(x));
      if (li !== undefined) { openEduLesson(eduOpen, li, false); done = true; break; }
      const pj = ((EDU_PROJECTS[eduOpen] || []).filter((p) => p.stage === s.id)).find((p) => projState(eduOpen, p.id).status !== "submitted");
      if (pj) {
        eduProjSel = (EDU_PROJECTS[eduOpen] || []).indexOf(pj);
        eduView = "project";
        renderEduDetail();
        setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
        done = true; break;
      }
    }
    if (!done) { eduView = "path"; renderEduDetail(); }
    return;
  }
  const da = e.target.closest("[data-ediscask]");
  if (da && eduView === "lesson") {
    const L = eduLessons(eduOpen)[eduLsn];
    if (!L) return;
    const inp = document.getElementById("edisc-in");
    const q = (inp?.value || "").trim();
    if (!q) { try { inp?.focus(); } catch (_) {} return; }
    const list = discList(eduOpen, eduLsn);
    list.push({ q, a: discAnswer(L, q), ts: Date.now(), resolved: false });
    if (!eduDisc[eduOpen]) eduDisc[eduOpen] = {};
    eduDisc[eduOpen][eduLsn] = list;
    saveDisc();
    logEv("edu", "disc_ask", eduOpen + ":" + eduLsn);
    renderEduDetail();
    return;
  }
  const dr = e.target.closest("[data-ediscres]");
  if (dr && eduView === "lesson") {
    const list = discList(eduOpen, eduLsn);
    const it = list[Number(dr.dataset.ediscres)];
    if (it) { it.resolved = !it.resolved; saveDisc(); }
    renderEduDetail();
    return;
  }
  const ct = e.target.closest("[data-ecert]");
  if (ct) {
    eduView = "cert";
    tg?.HapticFeedback?.impactOccurred?.("light");
    logEv("edu", "cert_view", eduOpen);
    celebrate(true);
    renderEduDetail();
    setTimeout(() => document.getElementById("edu-detail")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return;
  }
    const pr = e.target.closest("[data-eprint]");
  if (pr) {
    const src = document.getElementById("ecert");
    if (src && window.print) {
      const cp = src.cloneNode(true);
      cp.id = "cert-print";
      document.body.appendChild(cp);
      try { window.print(); } catch (_) {}
      setTimeout(() => cp.remove(), 800);
    }
    return;
  }
});
document.getElementById("edu-detail")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target && e.target.id === "eq2-in") {
    e.preventDefault();
    document.querySelector('#edu-detail [data-eq2go]')?.click();
  }
});
/* ---- Founding-100 pre-order experiment (assumptions labeled in i18n copy) ----
   TEST PRICE: one-time RUB 990 lifetime deal (validates willingness to pay;
   subscription pricing tested separately). Join stores contact ON-DEVICE only;
   set OFFER_CONTACT (Telegram handle, no @) to reveal a contact button. */
const OFFER_CONTACT = "";
let offerBoxOpen = false;
function renderOffer() {
  if (!document.getElementById("offer-card")) return;
  let oj = null;
  try { oj = JSON.parse(localStorage.getItem("helpfy_offer") || "null"); } catch (_) {}
  const joined = !!(oj && oj.ts);
  const cta = document.getElementById("offer-cta");
  const box = document.getElementById("offer-joinbox");
  const done = document.getElementById("offer-done");
  if (cta) cta.hidden = joined;
  if (box) box.hidden = joined || !offerBoxOpen;
  if (done) done.hidden = !joined;
  const msg = document.getElementById("offer-msg");
  if (msg) {
    if (joined && OFFER_CONTACT) { msg.hidden = false; msg.href = "https://t.me/" + OFFER_CONTACT; }
    else msg.hidden = true;
  }
}
document.getElementById("offer-join")?.addEventListener("click", () => {
  offerBoxOpen = true;
  tg?.HapticFeedback?.impactOccurred?.("light");
  logEv("offer", "start", "");
  renderOffer();
  setTimeout(() => document.getElementById("offer-contact")?.focus(), 80);
});
document.getElementById("offer-save")?.addEventListener("click", () => {
  const inp = document.getElementById("offer-contact");
  const contact = (inp?.value || "").trim();
  if (!contact) { inp?.focus(); return; }
  try { localStorage.setItem("helpfy_offer", JSON.stringify({ contact, ts: Date.now() })); } catch (_) {}
  offerBoxOpen = false;
  tg?.HapticFeedback?.notificationOccurred?.("success");
  logEv("offer", "join", "");
  renderOffer();
  toast(tNow().ofDone, 2400);
});
/* ---- Celebration: confetti burst + stat pops (reduced-motion safe via CSS) ---- */
function celebrate(big) {
  try {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const n = big ? 26 : 14;
    const layer = document.createElement("div");
    layer.id = "confetti";
    const hues = [20, 145, 222, 265, 0, 45];
    for (let i = 0; i < n; i++) {
      const s = document.createElement("i");
      const ang = Math.random() * Math.PI * 2;
      const dist = (big ? 130 : 90) + Math.random() * 110;
      s.style.setProperty("--tx", Math.round(Math.cos(ang) * dist) + "px");
      s.style.setProperty("--ty", Math.round(Math.sin(ang) * dist - 60) + "px");
      s.style.setProperty("--hue", hues[i % hues.length]);
      s.style.animationDelay = (Math.random() * 0.12) + "s";
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 1100);
  } catch (_) {}
}
/* ---- Education onboarding: goal + daily target (first-run only) ---- */
let eduOnb = { done: false, goal: null };
try { eduOnb = Object.assign(eduOnb, JSON.parse(localStorage.getItem("helpfy_edu_onb") || "{}")); } catch (_) {}
let onbG = null;
function saveOnb() { try { localStorage.setItem("helpfy_edu_onb", JSON.stringify(eduOnb)); } catch (_) {} }
function onbShouldShow() {
  if (eduOnb.done) return false;
  let total = 0;
  try { Object.keys(EDU_LESSONS).forEach((cid) => { total += eduDone(cid).length; }); } catch (_) {}
  return total === 0;
}
function renderOnb() {
  const el = document.getElementById("edu-onb");
  if (!el) return;
  const show = onbShouldShow() && eduTab === "learn";
  el.hidden = !show;
  if (!show) return;
  const t = tNow();
  if (!onbG) onbG = "exam";
  const goals = [["exam", t.gExam || "Exams"], ["career", t.gCareer || "Career"], ["lang", t.gLang || "Language"], ["trip", t.gTrip || "Travel"]];
  el.innerHTML = `
    <h3 class="eonb-t">${t.onbT || "What brings you here?"}</h3>
    <p class="eonb-s">${t.onbS || "We will tune your courses around it."}</p>
    <div class="ecats">${goals.map(([k, lab]) => `<button type="button" class="ecat${onbG === k ? " active" : ""}" data-onbg="${k}">${escHtml(lab)}</button>`).join("")}</div>
    <button type="button" class="h-req full" data-onbstart>${t.onbStart || "Start learning"}</button>
    <div class="rw-nav center"><button type="button" class="w-link" data-onbskip>${t.onbSkip || "Skip"}</button></div>`;
}
document.getElementById("edu-learn")?.addEventListener("click", (e) => {
  const g = e.target.closest("[data-onbg]");
  if (g) { onbG = g.dataset.onbg; tg?.HapticFeedback?.impactOccurred?.("light"); renderOnb(); return; }
  if (e.target.closest("[data-onbskip]")) {
    eduOnb = { done: true, goal: null };
    saveOnb(); renderOnb(); renderEduStats();
    return;
  }
  if (e.target.closest("[data-onbstart]")) {
    eduOnb = { done: true, goal: onbG || "exam" };
    saveOnb(); renderOnb(); renderEduStats();
    tg?.HapticFeedback?.notificationOccurred?.("success");
    logEv("edu", "onboard", eduOnb.goal);
    setTimeout(() => document.getElementById("e-list")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return;
  }
});
/* ---- me&ai tutor: on-device expert system over course content ---- */
let tutHist = [];
try { tutHist = JSON.parse(localStorage.getItem("helpfy_tut") || "[]") || []; } catch (_) { tutHist = []; }
if (!Array.isArray(tutHist)) tutHist = [];
let tutPending = null, tutLast = null, tutLastWrong = null;
function saveTut() { try { localStorage.setItem("helpfy_tut", JSON.stringify(tutHist.slice(-30))); } catch (_) {} }
const tutToks = (s) => (s || "").toLowerCase().replace(/[؟?!.،,؛;:()«»""'''"\-–—]/g, " ").split(/\s+/).filter((w) => w.length > 1 && !TUT_STOP.has(w));
const TUT_STOP = new Set(("what when where which who whom how why is are was were the and for with from that this these those about does mean means like tell give show more explain quiz hint lesson course test ask answer open start again " +
  "что это как или для про такое есть значит расскажи покажи дай где когда почему объясни проверь урок курс тест вопрос ответ открой начни еще уроке курсе " +
  "چه چیست یعنی برای درباره بگو نشان بده کجاست چرا چطور چیزی درس دوره آزمون تست سوال جواب باز شروع درسی دوره").split(/\s+/));
function tutScoreLesson(cid, idx, toks) {
  const L = (EDU_LESSONS[cid] || [])[idx];
  if (!L) return 0;
  const hay = ["en", "ru", "fa"].map((k) => (L.t[k] || "") + " " + (L.b[k] || "") + " " + (L.q[k] || "")).join(" ").toLowerCase();
  let s = 0;
  const seen = {};
  toks.forEach((w) => { if (!seen[w] && hay.includes(w)) { seen[w] = 1; s += w.length > 4 ? 2 : 1; } });
  return s;
}
let _tutSem = null;
function tutSemIndex() {
  if (!window.Sem) return null;
  if (_tutSem) return _tutSem;
  const rows = [];
  Object.keys(EDU_LESSONS).forEach((cid) => {
    (EDU_LESSONS[cid] || []).forEach((L, idx) => rows.push({ cid, idx, L }));
  });
  _tutSem = window.Sem.createIndex(rows, (r) =>
    [r.L.t.en, r.L.t.en, ["en", "ru", "fa"].map((k) => (r.L.t[k] || "") + " " + (r.L.b[k] || "") + " " + (r.L.q[k] || "")).join(" ")].join(" "));
  return _tutSem;
}
function tutFind(query) {
  const si = tutSemIndex();
  if (si) {
    const hit = si.search(query, { k: 1, min: 0.2, rel: 0 })[0];
    if (hit && hit.score >= 0.2) return { cid: hit.item.cid, idx: hit.item.idx, s: hit.score * 10 };
  }
  const toks = tutToks(query);
  let best = null;
  Object.keys(EDU_LESSONS).forEach((cid) => {
    EDU_LESSONS[cid].forEach((L, idx) => {
      const s = tutScoreLesson(cid, idx, toks);
      if (s > 0 && (!best || s > best.s)) best = { cid, idx, s };
    });
  });
  return best;
}
const TUT_SUG = [{ cid: "c6", idx: 0 }, { cid: "c1", idx: 0 }, { cid: "c4", idx: 0 }];
function tutSugHtml() {
  const l = langCode();
  return `<div class="tut-opts">${TUT_SUG.map((s) => {
    const L = (EDU_LESSONS[s.cid] || [])[s.idx];
    return L ? `<button type="button" class="tut-opt" data-tutsug="${s.cid}:${s.idx}">${escHtml(L.t[l] || L.t.en)}</button>` : "";
  }).join("")}</div>`;
}
function tutCtxLesson() {
  if (eduOpen && (eduLessons(eduOpen) || [])[eduLsn]) return { cid: eduOpen, idx: eduLsn };
  if (tutLast) return tutLast;
  return null;
}
function tutAnswer(pick) {
  if (!tutPending) return;
  const t = tNow(), l = langCode();
  const L = (EDU_LESSONS[tutPending.cid] || [])[tutPending.idx];
  if (!L) { tutPending = null; return; }
  if (pick === L.a) {
    tutPending = null;
    tutHist.push({ who: "bot", html: `<b>${t.tutRight || "Exactly!"}</b><br>${escHtml(L.b[l] || L.b.en)}` });
  } else {
    tutHist.push({ who: "bot", html: `${t.tutWrong || "Not quite — try again."}` });
  }
  saveTut(); renderTutor();
}
function tutQuiz(query) {
  const t = tNow(), l = langCode();
  let tgt = tutCtxLesson();
  if (!tgt) {
    const f = query ? tutFind(query) : null;
    tgt = f ? { cid: f.cid, idx: f.idx } : { cid: "c1", idx: 0 };
  }
  const L = (EDU_LESSONS[tgt.cid] || [])[tgt.idx];
  if (!L) return;
  tutPending = tgt; tutLast = tgt;
  tutHist.push({ who: "bot", html: `<b>${escHtml(L.q[l] || L.q.en)}</b><div class="tut-opts">${L.o.map((o, i) => `<button type="button" class="tut-opt" data-tutpick="${i}"><b>${i + 1}</b> ${escHtml(o[l] || o.en)}</button>`).join("")}</div>` });
  saveTut(); renderTutor();
}
function tutHint() {
  const t = tNow(), l = langCode();
  const tgt = tutCtxLesson();
  if (!tgt) {
    tutHist.push({ who: "bot", html: `${t.tutNoCtx || "Open any lesson first — then ask me for a hint."}` });
    saveTut(); renderTutor(); return;
  }
  const L = (EDU_LESSONS[tgt.cid] || [])[tgt.idx];
  if (!L) return;
  if (L.a2 && eduOpen === tgt.cid && eduLsn === tgt.idx && eduView === "lesson" && eduQQ === 1) {
    const la = langCode();
    const ans = (L.a2[la] || L.a2.en || "");
    tutLast = tgt;
    tutHist.push({ who: "bot", html: `${t.tutHintLead || "Here's a nudge:"} <b>«${escHtml(String(ans).slice(0, 3))}...»</b>` });
    saveTut(); renderTutor(); return;
  }
  const wrong = L.o.findIndex((o, i) => i !== L.a);
  tutLast = tgt;
  tutHist.push({ who: "bot", html: `${t.tutHintLead || "Here's a nudge:"} ${t.tutHintNot || "it's not"} <b>«${escHtml(L.o[wrong][l] || L.o[wrong].en)}»</b>. ${t.tutHintRe || "Re-read the lesson text."}` });
  saveTut(); renderTutor();
}
function tutSummary(query) {
  const t = tNow(), l = langCode();
  let cid = (eduOpen && eduCourse(eduOpen)) ? eduOpen : (tutLast ? tutLast.cid : null);
  if (!cid) { const f = query ? tutFind(query) : null; cid = f ? f.cid : "c6"; }
  const C = eduCourse(cid);
  if (!C) return;
  const ls = eduLessons(cid), dn = eduDone(cid);
  tutHist.push({ who: "bot", html: `<b>${escHtml(C.title)}</b> · ${dn.length}/${ls.length}<br>${ls.map((L, i) => `${dn.includes(i) ? "✓" : "○"} ${escHtml(L.t[l] || L.t.en)}`).join("<br>")}<br><button type="button" class="tut-open" data-tutopen="${cid}:0">${t.tutOpenPath || "Open course"}</button>` });
  saveTut(); renderTutor();
}
function tutExplainLesson(cid, idx) {
  const t = tNow(), l = langCode();
  const L = (EDU_LESSONS[cid] || [])[idx];
  if (!L) return;
  tutLast = { cid, idx };
  tutHist.push({ who: "bot", html: `<b>${escHtml(L.t[l] || L.t.en)}</b><br>${escHtml(L.b[l] || L.b.en)}<br><button type="button" class="tut-open" data-tutopen="${cid}:${idx}">${t.tutOpen || "Open this lesson"}</button>` });
  saveTut(); renderTutor();
}
function tutChip(i) {
  const t = tNow();
  const labels = [t.tutCh1, t.tutCh2, t.tutCh3, t.tutCh4];
  tutHist.push({ who: "me", html: escHtml(labels[i] || "") });
  if (i === 0) {
    if (tutLast && (EDU_LESSONS[tutLast.cid] || [])[tutLast.idx]) tutExplainLesson(tutLast.cid, tutLast.idx);
    else { tutHist.push({ who: "bot", html: `${t.tutWhich || "Which topic?"}` + tutSugHtml() }); saveTut(); renderTutor(); }
    return;
  }
  if (i === 1) { tutQuiz(""); return; }
  if (i === 2) { tutHint(); return; }
  tutSummary("");
}
function tutRespond(raw) {
  const text = (raw || "").trim();
  if (!text) return;
  const t = tNow();
  tutHist.push({ who: "me", html: escHtml(text) });
  const low = text.toLowerCase();
  if (tutPending) {
    const L = (EDU_LESSONS[tutPending.cid] || [])[tutPending.idx];
    const l = langCode();
    let pick = -1;
    const nm = low.match(/(?:^|\s)([123])(?:[\).\s]|$)/);
    if (nm) pick = Number(nm[1]) - 1;
    else if (L) L.o.forEach((o, i) => {
      const tx = (o[l] || o.en || "").toLowerCase();
      if (pick < 0 && tx && (low.includes(tx) || (tx.length > 3 && low.includes(tx)))) pick = i;
    });
    if (pick >= 0) { tutAnswer(pick); return; }
  }
  if (/quiz|тест|вопрос|провер|exam|آزمون|تست|سوال|امتحان|ask me|спроси|بپرس|quiz me|проверь меня/.test(low)) { tutQuiz(text); return; }
  if (/task|project|assignment|практика|задание|проект|تمرین|پروژه|تمرین عملی|task for me/.test(low)) {
    let cid = (eduOpen && eduCourse(eduOpen)) ? eduOpen : (tutLast ? tutLast.cid : null);
    if (!cid) { const f0 = tutFind(text); cid = f0 ? f0.cid : "c6"; }
    const CP = EDU_CAPS[cid];
    const l = langCode();
    if (CP) {
      tutHist.push({ who: "bot", html: `<b>${escHtml(CP.t[l] || CP.t.en)}</b><br>${escHtml(CP.b[l] || CP.b.en)}<br><button type="button" class="tut-open" data-tutcap="${cid}">${t.capGo || "Capstone project"}</button>` });
    } else {
      tutHist.push({ who: "bot", html: `${t.tutLost || ""}` });
    }
    saveTut(); renderTutor(); return;
  }
  if (/hint|подсказ|нам[её]к|راهنما|سرنخ|help me|помоги|کمکم|hint me|дай подсказку/.test(low)) { tutHint(); return; }
  if (/why.*wrong|wrong answer|mistake|why.*incorrect|почему.*не|ошибк|اشتباه|غلط|چرا/.test(low)) {
    const W = tutLastWrong;
    const WL = (W && (EDU_LESSONS[W.cid] || [])[W.idx]) || null;
    if (WL) {
      const l2 = langCode();
      tutLast = { cid: W.cid, idx: W.idx };
      if ((W.q === 1 || W.q === 2) && WL.a2) {
        const right2 = WL.a2[l2] || WL.a2.en;
        tutHist.push({ who: "bot", html: `${t.tutWhyLead || "Here's the catch:"} <b>«${escHtml(W.picked || "")}»</b> — ${escHtml(WL.b[l2] || WL.b.en)}<br>${t.tutWhyIs || "The answer is"} <b>«${escHtml(right2)}»</b><br><button type="button" class="tut-open" data-tutopen="${W.cid}:${W.idx}">${t.tutOpen || "Open this lesson"}</button>` });
      } else {
      const right = WL.o[WL.a][l2] || WL.o[WL.a].en;
      const picked = (WL.o[W.picked] && (WL.o[W.picked][l2] || WL.o[W.picked].en)) || "";
      tutLast = { cid: W.cid, idx: W.idx };
      tutHist.push({ who: "bot", html: `${t.tutWhyLead || "Here's the catch:"} <b>«${escHtml(picked)}»</b> — ${escHtml(WL.b[l2] || WL.b.en)}<br>${t.tutWhyIs || "The answer is"} <b>«${escHtml(right)}»</b><br><button type="button" class="tut-open" data-tutopen="${W.cid}:${W.idx}">${t.tutOpen || "Open this lesson"}</button>` });
      }
    } else {
      tutHist.push({ who: "bot", html: `${t.tutWhyNone || "Answer any lesson question first — then ask me why."}` });
    }
    saveTut(); renderTutor(); return;
  }
  if (/summar|итог|рекап|обзор|выжимк|recap|خلاصه|جمع‌بندی|overview|course/.test(low)) { tutSummary(text); return; }
  if (/^(hi|hello|hey|yo|привет|здравствуй|добрый|سلام|درود)\b/.test(low) || /what can you|что ты умеешь|что умеешь|who are you|кто ты|کی هستی|چیکار|can you do/.test(low)) {
    tutHist.push({ who: "bot", html: `<b>${t.tutHi || "Hi! I'm me&ai."}</b><br>${(t.tutCap || "").replace("{n}", COURSES.length)}` });
    saveTut(); renderTutor(); return;
  }
  const f = tutFind(text);
  if (f) { tutExplainLesson(f.cid, f.idx); return; }
  tutHist.push({ who: "bot", html: `${(t.tutLost || "").replace("{n}", COURSES.length)}` + tutSugHtml() });
  saveTut(); renderTutor();
}
function renderTutor() {
  const box = document.getElementById("tut-msgs");
  if (!box) return;
  const t = tNow();
  if (!tutHist.length) {
    tutHist.push({ who: "bot", html: `<b>${t.tutHi || "Hi! I'm me&ai."}</b><br>${(t.tutCap || "").replace("{n}", COURSES.length)}` });
    saveTut();
  }
  box.innerHTML = tutHist.map((m) => m.who === "me"
    ? `<div class="tut-msg me"><span>${m.html}</span></div>`
    : `<div class="tut-msg bot"><span class="tut-face">${BOT_SVG}</span><span>${m.html}</span></div>`).join("");
  box.scrollTop = box.scrollHeight;
  const ch = document.getElementById("tut-chips");
  if (ch) ch.innerHTML = [t.tutCh1, t.tutCh2, t.tutCh3, t.tutCh4].filter(Boolean).map((c, i) => `<button type="button" class="tut-chip" data-tutchip="${i}">${escHtml(c)}</button>`).join("");
}
document.getElementById("edu-tutor")?.addEventListener("click", (e) => {
  const chip = e.target.closest("[data-tutchip]");
  if (chip) { tg?.HapticFeedback?.impactOccurred?.("light"); tutChip(Number(chip.dataset.tutchip)); return; }
  const pk = e.target.closest("[data-tutpick]");
  if (pk && tutPending) { tg?.HapticFeedback?.impactOccurred?.("light"); tutAnswer(Number(pk.dataset.tutpick)); return; }
  const op = e.target.closest("[data-tutopen]");
  if (op) {
    const parts = (op.dataset.tutopen || "").split(":");
    const cid = parts[0], idx = Number(parts[1]) || 0;
    const dn = eduDone(cid);
    eduTab = "learn";
    tg?.HapticFeedback?.impactOccurred?.("medium");
    if (idx > 0 && !dn.includes(idx - 1)) { openEdu(cid); toast(tNow().lockedT, 2000); }
    else openEduLesson(cid, idx, false);
    document.getElementById("screen-educational")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const tcp = e.target.closest("[data-tutcap]");
  if (tcp) {
    const cid = tcp.dataset.tutcap;
    if (!eduCourse(cid)) return;
    eduTab = "learn";
    tg?.HapticFeedback?.impactOccurred?.("medium");
    openEdu(cid);
    eduView = "capstone";
    eduCapCk = [false, false, false];
    renderEduDetail();
    document.getElementById("screen-educational")?.scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const sg = e.target.closest("[data-tutsug]");
  if (sg) {
    const parts = (sg.dataset.tutsug || "").split(":");
    const cid = parts[0], idx = Number(parts[1]) || 0;
    const t = tNow(), l = langCode();
    const L = (EDU_LESSONS[cid] || [])[idx];
    if (!L) return;
    tutLast = { cid, idx };
    tutHist.push({ who: "bot", html: `<b>${escHtml(L.t[l] || L.t.en)}</b><br>${escHtml(L.b[l] || L.b.en)}<br><button type="button" class="tut-open" data-tutopen="${cid}:${idx}">${t.tutOpen || "Open this lesson"}</button>` });
    saveTut(); renderTutor();
    return;
  }
});
document.getElementById("tut-send")?.addEventListener("click", () => {
  const inp = document.getElementById("tut-in");
  if (!inp) return;
  if (inp.value.trim()) logEv("edu", "tutor_ask", "");
  tutRespond(inp.value);
  inp.value = "";
  inp.focus();
});
document.getElementById("tut-in")?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    const inp = document.getElementById("tut-in");
    if (!inp) return;
    if (inp.value.trim()) logEv("edu", "tutor_ask", "");
    tutRespond(inp.value);
    inp.value = "";
  }
});
eListEl.addEventListener("click", (e) => {
  if (e.target.closest(".enroll")) return;
  const card = e.target.closest(".ecard");
  if (!card || !card.dataset.id) return;
  const cid = card.dataset.id;
  if (window.HelpFyParts && window.HelpFyParts.openCourse && window.HelpFyParts.openCourse(cid)) return;
  openEdu(cid);
});

function uniScore(U) {
  return Math.min(97, 86 + (U.open ? 4 : 0) + (U.sch ? 2 : 0) + (U.tuition % 5));
}
const UNIS = [
  { id: "sechenov", name: "Sechenov University", city: "moscow", subs: ["med"], levels: ["specialist"], tuition: 600000, deadline: "Aug 15", open: true, sch: false, c1: "#1428a0", c2: "#5f8ef7" },
  { id: "rudn", name: "RUDN University", city: "moscow", subs: ["med", "bio", "it"], levels: ["bachelor", "master"], tuition: 450000, deadline: "Jul 30", open: true, sch: true, c1: "#1fb35c", c2: "#5fd490" },
  { id: "kfu", name: "Kazan Federal University", city: "kazan", subs: ["bio", "eng", "it"], levels: ["bachelor", "master"], tuition: 280000, deadline: "Aug 10", open: true, sch: true, c1: "#6f5af0", c2: "#a891ff" },
  { id: "spbu", name: "SPbU", city: "spb", subs: ["med", "econ", "arch"], levels: ["bachelor", "master", "specialist"], tuition: 380000, deadline: "Jul 20", open: true, sch: false, c1: "#d16f08", c2: "#ffb94d" },
  { id: "nsu", name: "Novosibirsk State", city: "novosibirsk", subs: ["it", "eng", "bio"], levels: ["bachelor", "master", "phd"], tuition: 250000, deadline: "Aug 20", open: true, sch: true, c1: "#12a886", c2: "#4ec8a8" },
  { id: "hse", name: "HSE University", city: "moscow", subs: ["econ", "it", "arch"], levels: ["bachelor", "master"], tuition: 520000, deadline: "Jul 10", open: false, sch: false, c1: "#c04a7d", c2: "#e8759d" }
];
/* ---- Floating Ask Helpfy (bottom sheet, built-in assistant) ---- */
function askSubmit(q) {
  const query = String(q || "").trim();
  if (!query) return;
  closeAsk();
  go("home");
  setTimeout(() => {
    const inp = document.getElementById("ask-input");
    if (inp) inp.value = query;
    trySearch();
    document.getElementById("screen-home")?.querySelector(".assist")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, 220);
}
/* the floating assistant wears the same sticker as the profile */
function paintAskSticker() {
  const fabSlot = document.getElementById("ask-fab-stk");
  if (fabSlot) fabSlot.innerHTML = assistMascot("stk-fab");
  const sheetSlot = document.getElementById("ask-sheet-stk");
  if (sheetSlot) sheetSlot.innerHTML = assistMascot("stk-fab");
}
function openAsk() {
  const sh = document.getElementById("ask-sheet");
  if (!sh) return;
  paintAskSticker();
  sh.hidden = false;
  tg?.HapticFeedback?.impactOccurred?.("light");
  setTimeout(() => { try { document.getElementById("ask-mini")?.focus({ preventScroll: true }); } catch (_) {} }, 60);
}
function closeAsk() {
  const sh = document.getElementById("ask-sheet");
  if (sh) sh.hidden = true;
}
document.getElementById("ask-fab")?.addEventListener("click", openAsk);
document.getElementById("ask-back")?.addEventListener("click", closeAsk);
document.getElementById("ask-qs")?.addEventListener("click", (e) => {
  const b = e.target.closest("[data-aq]");
  if (!b) return;
  askSubmit(tNow()["aQ" + b.dataset.aq] || "");
});
document.getElementById("ask-mini-btn")?.addEventListener("click", () => {
  const inp = document.getElementById("ask-mini");
  if (inp && inp.value.trim()) askSubmit(inp.value);
});
/* ---- Document extras: photo upload + "don't have" ---- */
const docPhotos = {};
const missV = (i) => !!(vState.missing && vState.missing[i]);
function docFoot(key, miss) {
  const t = tNow();
  const photo = docPhotos[key];
  return `<div class="adoc-foot">
    ${photo ? `<button class="adoc-thumb" data-unphoto="${key}" aria-label="×"><img src="${photo}" alt=""/></button>` : ""}
    <button class="adoc-up" data-up="${key}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 8h3l2-2.5h6L17 8h3a1.5 1.5 0 0 1 1.5 1.5V18a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V9.5A1.5 1.5 0 0 1 4 8z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="3.2" stroke="currentColor" stroke-width="1.8"/></svg>${t.upPhoto}</button>
    <button class="adoc-no${miss ? " on" : ""}" data-no="${key}">${t.noDoc}</button>
    <input type="file" accept="image/*" data-file="${key}" hidden />
  </div>`;
}
function docFootClick(e, kind) {
  const up = e.target.closest("[data-up]");
  if (up) {
    const wrap = up.closest(".adoc");
    const fi = wrap ? wrap.querySelector("input[data-file]") : null;
    if (fi) fi.click();
    return true;
  }
  const no = e.target.closest("[data-no]");
  if (no) {
    const i = Number(String(no.dataset.no || "").slice(1));
    if (kind === "a") {
      aState.missing = aState.missing || [false, false, false, false, false, false];
      aState.missing[i] = !aState.missing[i];
      if (aState.missing[i]) aState.docs[i] = false;

      vState.missing = vState.missing || [false, false, false, false];
      vState.missing[i] = !vState.missing[i];
      if (vState.missing[i]) vState.docs[i] = false;
      saveVisa();
      renderVPanel();
    }
    tg?.HapticFeedback?.impactOccurred?.("light");
    return true;
  }
  const unp = e.target.closest("[data-unphoto]");
  if (unp) {
    const old = docPhotos[unp.dataset.unphoto];
    if (old) { try { URL.revokeObjectURL(old); } catch (_) {} }
    delete docPhotos[unp.dataset.unphoto];
    renderVPanel();
    return true;
  }
  return false;
}
function docFileChange(e, kind) {
  const fi = e.target.closest("input[data-file]");
  if (!fi || !fi.files || !fi.files[0]) return false;
  const f = fi.files[0];
  if (!String(f.type || "").startsWith("image/")) { toast(tNow().badPhoto, 2200); fi.value = ""; return true; }
  const old = docPhotos[fi.dataset.file];
  if (old) { try { URL.revokeObjectURL(old); } catch (_) {} }
  docPhotos[fi.dataset.file] = URL.createObjectURL(f);
  tg?.HapticFeedback?.notificationOccurred?.("success");
  renderVPanel();
  return true;
}
let aState = { uni: null, docs: [false, false, false, false, false, false], submitted: false, accepted: false, invited: false, dismissed: false };
try {
  const sv = JSON.parse(localStorage.getItem("helpfy_adm") || "null");
  if (sv && (sv.uni === null || UNIS.some((u) => u.id === sv.uni))) aState = Object.assign(aState, sv);
} catch (_) {}
function saveAdm() { try { localStorage.setItem("helpfy_adm", JSON.stringify(aState)); } catch (_) {} }
/* ---- Ask Helpfy sheet wiring lives near the education engine ---- */

function cityLab(k) { return tNow()["city" + k.charAt(0).toUpperCase() + k.slice(1)] || k; }

function uniScore(U) {
  return Math.min(97, 86 + (U.open ? 4 : 0) + (U.sch ? 2 : 0) + (U.tuition % 5));
}
/* ---- Ask Helpfy sheet wiring lives near the education engine ---- */

/* ---- Exchange extras: currency-aware quick amounts + MAX ---- */
const QUICK = { usd: [100, 500, 1000, 5000], eur: [100, 500, 1000, 5000], gbp: [100, 500, 1000, 5000], usdt: [100, 500, 1000, 5000], cny: [500, 1000, 5000, 10000], rub: [1000, 5000, 10000, 50000] };
function qlabel(q, code) { return (q >= 1000 ? (q / 1000) + "K" : q) + " " + code; }
function renderQuick() {
  const wrap = document.getElementById("ord-quick");
  if (!wrap) return;
  const c = CUR_BY[order.cur];
  const list = QUICK[c.id] || [100, 500, 1000, 5000];
  wrap.innerHTML = list.map((q) => `<button class="qchip" data-qty="${q}">${qlabel(q, c.code)}</button>`).join("") + `<button class="qchip" data-qty="max" data-max="${list[list.length - 1]}">MAX</button>`;
}
document.getElementById("ord-quick")?.addEventListener("click", (e) => {
  const b = e.target.closest(".qchip");
  if (!b) return;
  const v = b.dataset.qty === "max" ? parseFloat(b.dataset.max) : parseFloat(b.dataset.qty);
  order.amount = v || 0;
  const input = document.getElementById("ord-amt");
  if (input) input.value = String(v || "");
  renderOrder();
  tg?.HapticFeedback?.impactOccurred?.("light");
});

/* ============ HOME (concierge) ============ */
function hmGreet() {
  const h = new Date().getHours();
  if (h < 5 || h >= 18) return t.hmGe;
  if (h < 12) return t.hmGm;
  return t.hmGa;
}
function renderHome() {
  const g = document.getElementById("hm-greet");
  if (g) g.textContent = hmGreet();
  const n = document.getElementById("hm-homes");
  if (n && typeof LISTINGS !== "undefined") n.textContent = LISTINGS.length;
  renderHomeMarket();
  renderHomeVisa();
  renderSvcLive();
}
/* Live per-card facts, shaped as widget values: a big number + a quiet label */
function svcStatHTML(str) {
  const parts = String(str).split(/\s*\u00b7\s*/).filter(Boolean);
  if (parts.length < 2) return "";
  const cells = [];
  for (let i = 0; i < parts.length; i++) {
    const m = parts[i].match(/(\d[\d.,]*)/);
    if (!m) return "";
    const label = parts[i].replace(m[0], "").replace(/[:\u00b7\s]+/g, " ").trim();
    if (!label) return "";
    cells.push('<span class="sv"><b>' + m[1] + "</b><i>" + label + "</i></span>");
  }
  return cells.join("");
}
function svcPlain(el, str) {
  el.textContent = "";
  const s = document.createElement("span");
  s.className = "svt";
  s.textContent = str;
  el.appendChild(s);
}
function renderSvcLive() {
  const t = tNow();
  try {
    const ex = document.getElementById("svc-live-ex");
    if (ex && typeof rates !== "undefined" && rates.usd) {
      const raw = fmt(rates.usd) + " USD";
      const m = raw.match(/^([\d.,]+)\s+(.+)$/);
      ex.innerHTML = m ? "<b>" + m[1] + "</b><i>" + m[2] + "</i>" : raw;
    }
    const ho = document.getElementById("svc-live-ho");
    if (ho && typeof ROOMMATES !== "undefined" && typeof LISTINGS !== "undefined") {
      const s = (t.svHo || "{n} roommates · {m} homes").replace("{n}", ROOMMATES.length).replace("{m}", LISTINGS.length);
      const h = svcStatHTML(s);
      if (h) ho.innerHTML = h; else svcPlain(ho, s);
    }
    const vi = document.getElementById("svc-live-vi");
    if (vi) {
      const n = (typeof VDATA !== "undefined" && VDATA) ? Object.keys(VDATA).length : 3;
      const label = t.svViL || "visa routes";
      vi.textContent = "";
      const cell = document.createElement("span");
      cell.className = "sv";
      const b = document.createElement("b");
      b.textContent = String(n);
      const i = document.createElement("i");
      i.textContent = label;
      cell.appendChild(b);
      cell.appendChild(i);
      vi.appendChild(cell);
    }
    const ed = document.getElementById("svc-live-ed");
    if (ed && typeof eduStats === "function") {
      const es = eduStats();
      const s = (t.svEd || "{n} lessons · {m} courses").replace("{n}", fmtNum(es.done)).replace("{m}", COURSES.length);
      const h = svcStatHTML(s);
      if (h) ed.innerHTML = h; else svcPlain(ed, s);
    }
  } catch (_) {}
}
document.getElementById("hero-coop")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  logEv("home", "coop_cta", "");
  hxOpenSheet("coop");
});
document.getElementById("hero-support")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  logEv("home", "support_cta", "");
  hxOpenSheet("support");
});
document.getElementById("hero-ask")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  logEv("home", "ask_cta", "");
  const box = document.getElementById("screen-home")?.querySelector(".assist");
  box?.scrollIntoView({ behavior: "smooth", block: "center" });
  setTimeout(() => { try { document.getElementById("ask-input")?.focus({ preventScroll: true }); } catch (_) {} }, 450);
});
function renderHomeMarket() {
  const usd = document.getElementById("hm-usd");
  if (!usd || typeof rates === "undefined") return;
  usd.textContent = fmt(rates.usd);
  const d = deltaCached("usd");
  const dl = document.getElementById("hm-delta");
  if (dl) {
    const up = d.pct >= 0;
    dl.textContent = `${up ? "▲" : "▼"} ${(up ? "+" : "") + d.pct.toFixed(1)}%`;
    dl.style.color = up ? "#1fb35c" : "#e5484d";
  }
  const svg = document.getElementById("hm-spark");
  if (svg) {
    const pts = seriesOf("usd", "1D").filter((_, i) => i % 2 === 0);
    const W = 200, H = 40, P = 3;
    const lo = Math.min(...pts), hi = Math.max(...pts), sp = hi - lo || 1;
    const line = pts.map((v, i) => `${(P + (i / (pts.length - 1)) * (W - P * 2)).toFixed(1)},${(H - P - ((v - lo) / sp) * (H - P * 2)).toFixed(1)}`).join(" ");
    svg.innerHTML = `<polyline points="${line}" fill="none" stroke="#2f6fed" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  try { renderSvcLive(); } catch (_) {}
}
function renderHomeVisa() {
  const dots = document.getElementById("hm-dots");
  const step = document.getElementById("hm-vstep");
  if (!dots || !step) return;
  let cur = 0;
  let label = t.hmVStart;
  if (typeof vState !== "undefined" && vState && vState.track) {
    cur = vState.submitted ? 5 : Math.min(5, (vState.step || 0) + 2);
    label = vState.submitted ? t.hmVReady : (t.hmVStep || "Step {a} of {b}").replace("{a}", cur).replace("{b}", 5);
  }
  [...dots.children].forEach((s, i) => s.classList.toggle("on", i < cur));
  step.textContent = label;
}
document.querySelectorAll(".hm-card").forEach((card) => {
  const act = () => {
    document.querySelector(".hm-cards")?.classList.add("hm-fade");
    card.classList.add("hm-leave");
    tg?.HapticFeedback?.impactOccurred?.("medium");
    setTimeout(() => {
      go(card.dataset.go);
      document.querySelector(".hm-cards")?.classList.remove("hm-fade");
      card.classList.remove("hm-leave");
    }, 190);
  };
  card.addEventListener("click", act);
  card.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
});
document.querySelectorAll(".hm-pill").forEach((p) =>
  p.addEventListener("click", () => { tg?.HapticFeedback?.impactOccurred?.("light"); go(p.dataset.go); })
);
document.getElementById("hm-av")?.addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  go("account");
});

/* ---- Welcome veil: logo + matching world on section entry ---- */
const VEIL = {
  exchange: { cls: "v-ex", cube: "cube-ex", word: "exchangefy" },
  housing: { cls: "v-home", cube: "cube-home", word: "khone va<br>hamkhoone" },
  visa: { cls: "v-visa", cube: "cube-visa", word: "visafy" },
  education: { cls: "v-edu", cube: "cube-edu", word: "educationfy" }
};
let veilBusy = false;
function enterWithVeil(target) {
  const meta = VEIL[target];
  const veil = document.getElementById("veil");
  const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!meta || !veil || reduce || veilBusy) { go(target); return; }
  veilBusy = true;
  const t = tNow();
  veil.className = "veil " + meta.cls;
  const cube = document.getElementById("veil-cube");
  cube.className = "band-cube " + meta.cube + " veil-cube";
  cube.innerHTML = meta.word;
  document.getElementById("veil-title").textContent = (
    { exchange: t.exchangeTitle, housing: t.hamTitle, visa: t.visaTitle, education: t.eduTitle }
  )[target] || target;
  document.getElementById("veil-sub").textContent = (
    { exchange: t.exchangeSub, housing: t.hamSub, visa: t.visaSub, education: t.eduSub }
  )[target] || "";
  veil.hidden = false;
  requestAnimationFrame(() => requestAnimationFrame(() => veil.classList.add("show")));
  tg?.HapticFeedback?.impactOccurred?.("medium");
  setTimeout(() => go(target), 550);
  setTimeout(() => {
    veil.classList.add("leave");
    setTimeout(() => {
      veil.hidden = true;
      veil.classList.remove("show", "leave");
      veilBusy = false;
    }, 380);
  }, 920);
}

/* ============ SPLASH / BOOT ============ */

const splash = document.getElementById("splash");
const app = document.getElementById("app");
const letters = document.querySelectorAll(".splash-word .l");

const LETTER_DELAY = 0.1;
letters.forEach((l, i) => (l.style.animationDelay = `${0.2 + i * LETTER_DELAY}s`));

function enterApp() {
  if (app.classList.contains("ready")) return;
  splash.classList.add("done");
  app.classList.add("ready");
  renderAccChip();
  // New: staggered card entrance
  document.querySelectorAll(".card, .band, .plat-feat, .rate-strip, .hm-card, .hm-quick, .hm-head").forEach((c, i) => {
    setTimeout(() => c.classList.add("show"), 180 + i * 110);
  });
  // New: arrange-in on home screen if .enter-seq exists
  const homeScreen = document.getElementById("screen-home");
  if (homeScreen && homeScreen.classList.contains("enter-seq")) {
    requestAnimationFrame(() => {
      homeScreen.classList.add("arranged");
    });
  }
  tg?.HapticFeedback?.impactOccurred?.("light");
}

setTimeout(enterApp, 1900);
splash.addEventListener("click", enterApp);

/* ---- Morph helper: the tapped card itself expands toward its destination ---- */
function morphCard(el) {
  if (!el || el.classList.contains("morphing")) return;
  el.classList.add("morphing");
  el.addEventListener("animationend", () => el.classList.remove("morphing"), { once: true });
}

/* ---- Home screen entrance: if .enter-seq is present, trigger arrange-in ---- */
if (document.getElementById("screen-home")) {
  const home = document.getElementById("screen-home");
  // Only add the arranged class after first paint so styles cascade
  requestAnimationFrame(() => { if (!home.classList.contains("enter-seq")) home.classList.add("enter-seq"); });
}

/* restore persisted housing filters before the first render (or defaults would overwrite them) */
loadHF();
syncHF();

/* boot i18n after all declarations are in place */
applyLang(saved);

/* growth renders — must run after i18n is applied (labels come from t) */
renderHousing();
renderVTracks();
renderVPanel();
renderCourses();
renderExchange();
renderHome();
renderHomeGreeting();
renderQuiz();
renderEduStats();
renderTutor();
renderOffer();
ensureRates();

/* entry register: guests browse immediately; sign-in is opt-in via the top bar */
