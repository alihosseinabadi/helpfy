const tg = window.Telegram?.WebApp;

if (tg) {
  tg.ready();
  tg.expand();
  tg.disableVerticalSwipes?.();
}

const user = tg?.initDataUnsafe?.user;
const page = document.body.dataset.page;

const PLATS = {
  hamkhoonefy: {
    cat: "housing",
    gradient: "plat-housing",
    accent: "accent-plum",
    icon: '<path d="M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5M9.5 21v-6h5v6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    en: {
      wordmark: "Hamkhoonefy",
      eyebrow: "Housing · Moscow",
      title: "Roommates & verified flats",
      sub: "Filter by budget, metro line and move-in date. AI matches you to your place.",
      feats: [["Verified listings", "Every flat and tenant is checked before it goes live."],
              ["Smart filters", "Budget, metro line and move-in date — exactly your match."],
              ["AI roommate match", "Get matched to compatible roommates instantly."]],
      soon: "Full platform experience is launching soon.",
      footer: "Hamkhoonefy · part of Helpfy"
    },
    ru: {
      wordmark: "Хамхунефи",
      eyebrow: "Жильё · Москва",
      title: "Соседи и проверенные квартиры",
      sub: "Фильтры по бюджету, метро и дате заезда. ИИ подберёт ваше жильё.",
      feats: [["Проверенные объекты", "Квартиры и соседи проходят проверку до публикации."],
              ["Умные фильтры", "Бюджет, линия метро и дата заезда — точно под вас."],
              ["Подбор соседей на ИИ", "Совместимые соседи находятся мгновенно."]],
      soon: "Полная версия платформы скоро.",
      footer: "Хамхунефи · часть Хелпфи"
    },
    fa: {
      wordmark: "هم‌خانه‌فی",
      eyebrow: "مسکن · مسکو",
      title: "هم‌خانه و آپارتمان تأییدشده",
      sub: "فیلتر بر اساس بودجه، خط مترو و تاریخ ورود. هوش مصنوعی شما را به خانه‌تان می‌رساند.",
      feats: [["لیست تأییدشده", "هر آپارتمان و هم‌خانه قبل از انتشار بررسی می‌شود."],
              ["فیلتر هوشمند", "بودجه، خط مترو و تاریخ ورود — دقیقاً برای شما."],
              ["پیشنهاد هم‌خانه با هوش مصنوعی", "هم‌خانه‌های سازگار فوراً پیشنهاد می‌شوند."]],
      soon: "تجربه کامل پلتفرم به‌زودی عرضه می‌شود.",
      footer: "هم‌خانه‌فی · بخشی از هلپفی"
    }
  },
  visafy: {
    cat: "visa",
    gradient: "plat-visa",
    accent: "accent-violet",
    icon: '<path d="M3 11h16l-2-6H6l-3 6Zm0 0v7h2m0 0h14m0 0v-4M6 11v3m12-3v3m-8-6V5c0-1.1.9-2 2-2s2 .9 2 2v3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    en: {
      wordmark: "Visafy",
      eyebrow: "Visas · Russia",
      title: "Student, tour & work visas",
      sub: "Invitations, checklists and timelines — managed end-to-end for Russia.",
      feats: [["Three visa tracks", "Student, tourist and work — each with a step-by-step flow."],
              ["Invitation + checklist", "We prepare the invitation and your full document list."],
              ["Appointment & timing", "Submission slots and clear timelines, tracked for you."]],
      soon: "Full platform experience is launching soon.",
      footer: "Visafy · part of Helpfy"
    },
    ru: {
      wordmark: "Визафи",
      eyebrow: "Визы · Россия",
      title: "Студенческие, туристические и рабочие визы",
      sub: "Приглашения, документы и сроки — всё под ключ для России.",
      feats: [["Три направления", "Студенческая, туристическая и рабочая — пошагово."],
              ["Приглашение и чек-лист", "Готовим приглашение и полный список документов."],
              ["Запись и сроки", "Окна подачи и понятные сроки — всё отслеживается."]],
      soon: "Полная версия платформы скоро.",
      footer: "Визафи · часть Хелпфи"
    },
    fa: {
      wordmark: "ویزافای",
      eyebrow: "ویزا · روسیه",
      title: "ویزای دانشجویی، توریستی و کاری",
      sub: "دعوت‌نامه، مدارک و زمان‌بندی — از ابتدا تا انتها برای روسیه.",
      feats: [["سه مسیر ویزا", "دانشجویی، توریستی و کاری — هر کدام گام‌به‌گام."],
              ["دعوت‌نامه و چک‌لیست", "دعوت‌نامه و فهرست کامل مدارک را آماده می‌کنیم."],
              ["نوبت و زمان‌بندی", "وقت ارسال و زمان‌بندی مشخص، همه پیگیری می‌شود."]],
      soon: "تجربه کامل پلتفرم به‌زودی عرضه می‌شود.",
      footer: "ویزافای · بخشی از هلپفی"
    }
  },
  educational: {
    cat: "education",
    gradient: "plat-education",
    accent: "accent-amber",
    icon: '<path d="M4 18V6l8-4 8 4v12M4 18c0 1.7 3.6 3 8 3s8-1.3 8-3M12 13v3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
    en: {
      wordmark: "Educational",
      eyebrow: "Courses · Russia",
      title: "Language, dentistry & AI-in-Med",
      sub: "Russian and English from A1 to C1, dentistry theory and AI in medicine.",
      feats: [["Language A1–C1", "Russian & English courses, online or in Moscow."],
              ["Dentistry theory", "A full curriculum for future doctors."],
              ["AI in Medicine", "Imaging, diagnostics and hands-on medical AI projects."]],
      soon: "Full platform experience is launching soon.",
      footer: "Educational · part of Helpfy"
    },
    ru: {
      wordmark: "Эдьюкейшнл",
      eyebrow: "Курсы · Россия",
      title: "Языки, стоматология и ИИ в медицине",
      sub: "Русский и английский от A1 до C1, теория стоматологии и ИИ в медицине.",
      feats: [["Языки A1–C1", "Курсы русского и английского — онлайн или в Москве."],
              ["Теория стоматологии", "Полная программа для будущих врачей."],
              ["ИИ в медицине", "Изображения, диагностика и практические проекты."]],
      soon: "Полная версия платформы скоро.",
      footer: "Эдьюкейшнл · часть Хелпфи"
    },
    fa: {
      wordmark: "آموزشی",
      eyebrow: "دوره‌ها · روسیه",
      title: "زبان، دندان‌پزشکی و هوش مصنوعی در پزشکی",
      sub: "روسی و انگلیسی A1 تا C1، تئوری دندان‌پزشکی و هوش مصنوعی در پزشکی.",
      feats: [["زبان A1 تا C1", "دوره‌های روسی و انگلیسی — آنلاین یا در مسکو."],
              ["تئوری دندان‌پزشکی", "برنامه کامل برای پزشکان آینده."],
              ["هوش مصنوعی در پزشکی", "تصویربرداری، تشخیص و پروژه‌های عملی پزشکی."]],
      soon: "تجربه کامل پلتفرم به‌زودی عرضه می‌شود.",
      footer: "آموزشی · بخشی از هلپفی"
    }
  }
};

const PLAT = PLATS[page];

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

/* ============ i18n ============ */
let t = Object.assign({}, PLAT.en);
function applyLang(code) {
  t = PLAT[code] || PLAT.en;
  const doc = document.documentElement;
  doc.dir = code === "fa" ? "rtl" : "ltr";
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
  const feats = document.querySelectorAll(".plat-feat b");
  const featsS = document.querySelectorAll(".plat-feat span");
  (t.feats || []).forEach((f, i) => {
    if (feats[i]) feats[i].textContent = f[0];
    if (featsS[i]) featsS[i].textContent = f[1];
  });
  try { localStorage.setItem("helpfy_lang", code); } catch (_) {}
}
applyLang((() => { try { return localStorage.getItem("helpfy_lang") || "en"; } catch (_) { return "en"; } })());

document.querySelectorAll(".lang-btn").forEach((btn) =>
  btn.addEventListener("click", () => {
    tg?.HapticFeedback?.impactOccurred?.("light");
    applyLang(btn.dataset.lang);
  })
);

document.getElementById("back-btn").addEventListener("click", () => {
  tg?.HapticFeedback?.impactOccurred?.("light");
  window.location.href = "index.html";
});

/* ============ Splash ============ */
const splash = document.getElementById("splash");
const app = document.getElementById("app");
const letters = document.querySelectorAll(".splash-word .l");
const reflect = document.querySelector(".splash-reflect");
const LETTER_DELAY = 0.09;
letters.forEach((l, i) => (l.style.animationDelay = `${0.2 + i * LETTER_DELAY}s`));
reflect?.classList.add("line");

function enterApp() {
  if (app.classList.contains("ready")) return;
  splash.classList.add("done");
  app.classList.add("ready");
  document.querySelectorAll(".plat-feat").forEach((c, i) => {
    setTimeout(() => c.classList.add("show"), 160 + i * 110);
  });
  tg?.HapticFeedback?.impactOccurred?.("light");
}
setTimeout(enterApp, 1950);
splash.addEventListener("click", enterApp);

/* ============ Shared agentic memory ============ */
function recordVisit() {
  try {
    const m = JSON.parse(localStorage.getItem("helpfy_mem") || "{}");
    m.visits = m.visits || {};
    const cat = PLAT.cat;
    m.visits[cat] = (m.visits[cat] || 0) + 1;
    m.lastPlat = cat;
    m.lastKey = cat === "housing" ? "housing_roommate" : cat === "visa" ? "visa_student" : "education_russian";
    m.ts = Date.now();
    localStorage.setItem("helpfy_mem", JSON.stringify(m));
  } catch (_) {}
}
recordVisit();