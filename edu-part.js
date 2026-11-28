/* ============================================================================
   Helpfy · Project-based learning engine (renderer + state + assistant)
   Renders window.EDU_PARTS (see edu-part-data.js) as a full-screen part view:
     01 Notebook · 02 Learn · 03 Check · 04 Build · 05 References
   Self-contained: own state (localStorage "helpfy_parts"), own styles (edu-part.css).
   ============================================================================ */
(function () {
  "use strict";

  var PARTS = (window.EDU_PARTS || []);
  var SPECS = (window.EDU_PART_SPECS || {});
  if (!PARTS.length) return;
  var BY_ID = {};
  PARTS.forEach(function (p) { BY_ID[p.id] = p; });

  var ACCENT = { ml: "#3a5bd9", business: "#1f8f5c", lang: "#d16f08", med: "#12a886", aimed: "#6f5af0", phys: "#0f766e", eng: "#7c3aed", clin: "#b45309" };

  /* ------------------------------------------------------------------ i18n */
  var CHROME = {
    en: {
      sectionT: "Project-based learning", sectionS: "Understand it, prove it, build it. A complete part — not a quiz.",
      open: "Open part", back: "Back", backCourses: "Back to Courses", pilot: "New",
      v_notebook: "Notebook", v_learn: "Learn", v_check: "Check", v_build: "Build", v_refs: "References",
      competencies: "Competencies you will gain", concepts: "Concepts & terminology", formulas: "Key formulas",
      assumptions: "Assumptions", meaning: "In practice", diagrams: "Diagrams", examples: "Worked examples",
      misconceptions: "Common misconceptions", essential: "Essential for the project", workload: "Workload",
      level: "Level", prereq: "Prerequisites", summaryT: "Overview", goLearn: "Study the material",
      read: "Read", readDone: "Read", markRead: "Mark as read", notes: "My notes", notesPh: "Your notes for this lesson…",
      studyTime: "min", objectives: "Objectives", worked: "Worked example", tradeoffs: "Trade-offs",
      exercises: "Exercises", sources: "Sources", bookmark: "Bookmark",
      checkIntroFallback: "Answer every question. Each explains why.",
      check: "Check", correct: "Correct", wrong: "Not quite", showAnswer: "Show correct answer",
      yourAnswer: "Your answer…", typeNumber: "Type a number", submit: "Submit",
      score: "Score", pass: "Pass", fail: "Below the pass mark — review and retry.", retry: "Retry", passed: "Passed",
      graded: "Graded", formative: "Formative practice",
      project: "The project is the core of this part", deliverables: "Deliverables", requirements: "Requirements & constraints",
      milestones: "Milestones", acceptance: "Acceptance criteria", rubric: "Evaluation rubric", submission: "Submission",
      challenges: "Additional challenges", reflection: "Reflection", evidence: "Evidence (results, numbers, links)",
      evidencePh: "Paste results, numbers or links (20+ characters)…",
      submitProject: "Submit project", resubmit: "Resubmit", submitted: "Submitted · self-assessed", needAll: "Complete every milestone and add evidence (20+ characters) before submitting.",
      selfScore: "Self-score", weight: "Weight", defense: "Written defense", reflectPh: "Explain your decisions, trade-offs, results…",
      assistant: "Project assistant", assistantSub: "Offline tutor — nudges, not answers", askPh: "Ask for a hint or an explanation…",
      send: "Send", hint: "Hint", nextStep: "What's next?", save: "Saved", saved: "Progress saved on this device",
      notFound: "I can help with concepts, milestones and your approach. Try: “explain R²”, “hint for milestone 2”, or “what's next?”.",
      nextDone: "You have finished every step of this part — submit your project and write your reflection.",
      tier_required: "Required", tier_recommended: "Recommended", tier_advanced: "Advanced", open_src: "Open source",
      progress: "Progress", of: "of", markReadAll: "reading"
    },
    ru: {
      sectionT: "Проектное обучение", sectionS: "Понять, доказать, сделать. Полноценная часть — не тест.",
      open: "Открыть часть", back: "Назад", backCourses: "К курсам", pilot: "Новое",
      v_notebook: "Конспект", v_learn: "Материал", v_check: "Проверка", v_build: "Проект", v_refs: "Источники",
      competencies: "Компетенции, которые вы получите", concepts: "Понятия и термины", formulas: "Ключевые формулы",
      assumptions: "Допущения", meaning: "На практике", diagrams: "Схемы", examples: "Примеры",
      misconceptions: "Частые ошибки", essential: "Нужно для проекта", workload: "Нагрузка",
      level: "Уровень", prereq: "Предзнания", summaryT: "Обзор", goLearn: "Изучить материал",
      read: "Читать", readDone: "Прочитано", markRead: "Отметить прочитанным", notes: "Мои заметки", notesPh: "Ваши заметки к уроку…",
      studyTime: "мин", objectives: "Цели", worked: "Разобранный пример", tradeoffs: "Компромиссы",
      exercises: "Упражнения", sources: "Источники", bookmark: "В закладки",
      checkIntroFallback: "Ответьте на все вопросы. Каждый объясняет ответ.",
      check: "Проверить", correct: "Верно", wrong: "Неверно", showAnswer: "Показать ответ",
      yourAnswer: "Ваш ответ…", typeNumber: "Введите число", submit: "Отправить",
      score: "Баллы", pass: "Порог", fail: "Ниже порога — повторите и попробуйте снова.", retry: "Заново", passed: "Пройдено",
      graded: "Оценка", formative: "Тренировка",
      project: "Проект — ядро этой части", deliverables: "Результаты", requirements: "Требования и ограничения",
      milestones: "Этапы", acceptance: "Критерии приёмки", rubric: "Рубрика оценки", submission: "Сдача",
      challenges: "Доп. задания", reflection: "Рефлексия", evidence: "Доказательства (числа, результаты, ссылки)",
      evidencePh: "Вставьте результаты, числа или ссылки (20+ символов)…",
      submitProject: "Отправить проект", resubmit: "Отправить снова", submitted: "Отправлено · самооценка", needAll: "Выполните все этапы и добавьте доказательства (20+ символов).",
      selfScore: "Самооценка", weight: "Вес", defense: "Письменная защита", reflectPh: "Объясните решения, компромиссы, результаты…",
      assistant: "Помощник проекта", assistantSub: "Офлайн-репетитор — подсказки, не ответы", askPh: "Спросите подсказку или объяснение…",
      send: "Отправить", hint: "Подсказка", nextStep: "Что дальше?", save: "Сохранено", saved: "Прогресс сохранён на устройстве",
      notFound: "Я помогу с понятиями, этапами и подходом. Напишите: «объясни R²», «подсказка к этапу 2» или «что дальше?».",
      nextDone: "Вы прошли все шаги — отправьте проект и напишите рефлексию.",
      tier_required: "Обязательно", tier_recommended: "Рекомендуется", tier_advanced: "Продвинутое", open_src: "Открыть",
      progress: "Прогресс", of: "из", markReadAll: "чтение"
    },
    fa: {
      sectionT: "یادگیری پروژه‌محور", sectionS: "بفهم، اثبات کن، بساز. یک بخش کامل — نه یک آزمون.",
      open: "باز کردن بخش", back: "بازگشت", backCourses: "به دوره‌ها", pilot: "جدید",
      v_notebook: "دفترچه", v_learn: "آموزش", v_check: "آزمون", v_build: "پروژه", v_refs: "منابع",
      competencies: "شایستگی‌هایی که کسب می‌کنید", concepts: "مفاهیم و اصطلاحات", formulas: "فرمول‌های کلیدی",
      assumptions: "فرض‌ها", meaning: "در عمل", diagrams: "نمودارها", examples: "مثال‌ها",
      misconceptions: "اشتباهات رایج", essential: "لازم برای پروژه", workload: "حجم کار",
      level: "سطح", prereq: "پیش‌نیاز", summaryT: "مرور", goLearn: "مطالعه مواد",
      read: "خواندن", readDone: "خوانده شد", markRead: "برچسب خوانده‌شده", notes: "یادداشت‌های من", notesPh: "یادداشت شما برای این درس…",
      studyTime: "دقیقه", objectives: "اهداف", worked: "مثال حل‌شده", tradeoffs: "بده‌بستان‌ها",
      exercises: "تمرین‌ها", sources: "منابع", bookmark: "نشانه‌گذاری",
      checkIntroFallback: "به همه پرسش‌ها پاسخ دهید. هرکدام دلیل را توضیح می‌دهد.",
      check: "بررسی", correct: "درست", wrong: "درست نیست", showAnswer: "نمایش پاسخ درست",
      yourAnswer: "پاسخ شما…", typeNumber: "عددی وارد کنید", submit: "ارسال",
      score: "امتیاز", pass: "حد نصاب", fail: "زیر حد نصاب — مرور کنید و دوباره تلاش کنید.", retry: "تلاش دوباره", passed: "قبول",
      graded: "نمره‌دار", formative: "تمرینی",
      project: "پروژه قلب این بخش است", deliverables: "خروجی‌ها", requirements: "الزامات و محدودیت‌ها",
      milestones: "مراحل", acceptance: "معیارهای پذیرش", rubric: "روبریک ارزیابی", submission: "ارسال",
      challenges: "چالش‌های بیشتر", reflection: "تأمل", evidence: "شواهد (نتایج، اعداد، پیوندها)",
      evidencePh: "نتایج، اعداد یا پیوندها را بچسبانید (۲۰+ نویسه)…",
      submitProject: "ارسال پروژه", resubmit: "ارسال دوباره", submitted: "ارسال شد · خودارزیابی", needAll: "همه مراحل را کامل کنید و شواهد (۲۰+ نویسه) بیفزایید.",
      selfScore: "خودارزیابی", weight: "وزن", defense: "دفاع کتبی", reflectPh: "تصمیم‌ها، بده‌بستان‌ها و نتایج را توضیح دهید…",
      assistant: "دستیار پروژه", assistantSub: "مربی آفلاین — راهنمایی، نه پاسخ", askPh: "راهنمایی یا توضیح بخواهید…",
      send: "ارسال", hint: "راهنمایی", nextStep: "بعد چه؟", save: "ذخیره شد", saved: "پیشرفت روی این دستگاه ذخیره شد",
      notFound: "من در مفاهیم، مراحل و رویکرد کمک می‌کنم. بنویسید: «R² را توضیح بده»، «راهنمای مرحله ۲» یا «بعد چه؟».",
      nextDone: "همه گام‌ها را تمام کرده‌اید — پروژه را ارسال و تأمل را بنویسید.",
      tier_required: "الزامی", tier_recommended: "پیشنهادی", tier_advanced: "پیشرفته", open_src: "باز کردن",
      progress: "پیشرفت", of: "از", markReadAll: "خواندن"
    }
  };
  (function tutKeys() {
    var en = {
      tut: "Guided course", road: "Roadmap", roadSub: "Study it part by part, the way you would for an exam — intuition, then mathematics, then practice.",
      startHere: "Start here", openPart: "Study part", continuePart: "Continue", part: "Part", ofParts: "of", sections: "sections",
      yourGoal: "Your goal", remember: "What you should remember", testYourself: "Test yourself",
      testHint: "Don't worry if you get something wrong. Try solving these without looking back at the explanation.",
      qOf: "Question", checkAnswers: "Check my answers", retryQuiz: "Try again", correct: "Correct", notQuite: "Not quite",
      yourScore: "Your score", allCorrect: "Every answer is correct — well done.",
      correction: "Quick correction from Part", youScored: "you scored", theAnswerIs: "the answer is",
      backRoadmap: "Roadmap", notStarted: "Not started", inProgress: "In progress", doneS: "Done", examTrick: "Exam trick",
      important: "Important", note: "Note", workedEx: "Worked example", answer: "Answer", compare: "Compare",
      completion: "Course completion", step: "Step", beginStudy: "Begin studying"
    };
    var ru = {
      tut: "Гид-курс", road: "План", roadSub: "Изучайте по частям, как перед экзаменом: интуиция, затем математика, затем практика.",
      startHere: "Начните здесь", openPart: "Изучить часть", continuePart: "Продолжить", part: "Часть", ofParts: "из", sections: "разделов",
      yourGoal: "Ваша цель", remember: "Что важно запомнить", testYourself: "Проверьте себя",
      testHint: "Не переживайте из-за ошибок. Попробуйте решить, не подглядывая в объяснение.",
      qOf: "Вопрос", checkAnswers: "Проверить ответы", retryQuiz: "Заново", correct: "Верно", notQuite: "Не совсем",
      yourScore: "Ваш результат", allCorrect: "Все ответы верны — отлично.",
      correction: "Быстрая поправка к части", youScored: "ваш результат", theAnswerIs: "верный ответ",
      backRoadmap: "План", notStarted: "Не начато", inProgress: "В процессе", doneS: "Готово", examTrick: "Трюк на экзамене",
      important: "Важно", note: "Заметка", workedEx: "Разобранный пример", answer: "Ответ", compare: "Сравнение",
      completion: "Прогресс курса", step: "Шаг", beginStudy: "Начать изучение"
    };
    var fa = {
      tut: "دوره گام‌به‌گام", road: "نقشه راه", roadSub: "مثل آماده‌سازی برای امتحان بخش‌به‌بخش بخوانید: شهود، سپس ریاضیات، سپس تمرین.",
      startHere: "از اینجا شروع کنید", openPart: "مطالعه بخش", continuePart: "ادامه", part: "بخش", ofParts: "از", sections: "بخش",
      yourGoal: "هدف شما", remember: "آنچه باید به خاطر بسپارید", testYourself: "خود را بیازمایید",
      testHint: "اگر اشتباه شد نگران نباشید. بدون نگاه به توضیح حل کنید.",
      qOf: "پرسش", checkAnswers: "بررسی پاسخ‌ها", retryQuiz: "تلاش دوباره", correct: "درست", notQuite: "درست نیست",
      yourScore: "امتیاز شما", allCorrect: "همه پاسخ‌ها درست است — آفرین.",
      correction: "تصحیح سریع بخش", youScored: "امتیاز شما", theAnswerIs: "پاسخ درست",
      backRoadmap: "نقشه راه", notStarted: "شروع نشده", inProgress: "در جریان", doneS: "انجام شد", examTrick: "ترفند امتحان",
      important: "مهم", note: "یادداشت", workedEx: "مثال حل‌شده", answer: "پاسخ", compare: "مقایسه",
      completion: "پیشرفت دوره", step: "گام", beginStudy: "شروع مطالعه"
    };
    Object.assign(CHROME.en, en); Object.assign(CHROME.ru, ru); Object.assign(CHROME.fa, fa);
    Object.assign(CHROME.en, { answerAll: "Answer every question before checking.", parts: "parts", hubT: "Learning hub", hubS: "A guided, exam-style course and project-based parts." });
    Object.assign(CHROME.ru, { answerAll: "Ответьте на все вопросы перед проверкой.", parts: "частей", hubT: "Учебный центр", hubS: "Гид-курс в формате экзамена и проектные части." });
    Object.assign(CHROME.fa, { answerAll: "پیش از بررسی به همه پرسش‌ها پاسخ دهید.", parts: "بخش", hubT: "مرکز یادگیری", hubS: "یک دوره گام‌به‌گام به‌سبک امتحان و بخش‌های پروژه‌محور." });
    Object.assign(CHROME.en, {
      about: "About", learn: "Learn", tabProject: "Project", mainInfo: "Main info", description: "Description", generalSkills: "General skills",
      statistics: "Statistics", type: "Type", duration: "Duration", xp: "XP", subscription: "Subscription", noPeriod: "No time limit", retries: "Retries",
      courseType: "Course", elements: "elements", participants: "participants", capstone: "Capstone project",
      gitProject: "Your project repository", copyLink: "Copy link", copied: "Link copied", task: "Task", reviews: "Self-review",
      reviewNote: "This build has no server-side review. Use this checklist honestly; it mirrors the peer-review rubric.",
      projectNodeDesc: "Final project — build it after all elements.", goProject: "Go to the capstone project", needProj: "Tick all milestones and add evidence (30+ characters).", backRoad: "Roadmap"
    });
    Object.assign(CHROME.ru, {
      about: "О курсе", learn: "Обучение", tabProject: "Проект", mainInfo: "Основное", description: "Описание", generalSkills: "Общие навыки",
      statistics: "Статистика", type: "Тип", duration: "Длительность", xp: "XP", subscription: "Подписка", noPeriod: "Без ограничения по времени", retries: "Попытки",
      courseType: "Курс", elements: "элементов", participants: "участников", capstone: "Итоговый проект",
      gitProject: "Репозиторий проекта", copyLink: "Копировать ссылку", copied: "Ссылка скопирована", task: "Задание", reviews: "Самооценка",
      reviewNote: "В этой сборке нет серверной проверки. Относитесь к чек-листу честно — он повторяет рубрику взаимной проверки.",
      projectNodeDesc: "Итоговый проект — сделайте его после всех элементов.", goProject: "Перейти к проекту", needProj: "Отметьте все этапы и добавьте доказательства (30+ символов).", backRoad: "План"
    });
    Object.assign(CHROME.fa, {
      about: "درباره", learn: "یادگیری", tabProject: "پروژه", mainInfo: "اطلاعات اصلی", description: "توضیح", generalSkills: "مهارت‌های کلی",
      statistics: "آمار", type: "نوع", duration: "مدت", xp: "XP", subscription: "اشتراک", noPeriod: "بدون محدودیت زمانی", retries: "تلاش‌ها",
      courseType: "دوره", elements: "عنصر", participants: "شرکت‌کننده", capstone: "پروژه پایانی",
      gitProject: "مخزن پروژه شما", copyLink: "کپی پیوند", copied: "پیوند کپی شد", task: "تمرین", reviews: "خودارزیابی",
      reviewNote: "این نسخه بازبینی سمت سرور ندارد. چک‌لیست را صادقانه پر کنید؛ معادل روبریک داوری همتا است.",
      projectNodeDesc: "پروژه نهایی — بعد از همه عناصر انجام دهید.", goProject: "رفتن به پروژه پایانی", needProj: "همه مراحل را تیک بزنید و شواهد (۳۰+ نویسه) بیفزایید.", backRoad: "نقشه راه"
    });
  })();
  function lang() { var l = (document.documentElement.lang || "en").slice(0, 2); return CHROME[l] ? l : (l === "ru" ? "ru" : l === "fa" ? "fa" : "en"); }
  function T(k) { var l = lang(); return (CHROME[l] && CHROME[l][k]) || CHROME.en[k] || k; }
  function loc(o, l) { if (!o) return ""; return o[l] || o.en || ""; }

  /* ----------------------------------------------------------------- math */
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  var CMD = {
    theta: "\u03b8", eta: "\u03b7", nabla: "\u2207", epsilon: "\u03b5", varepsilon: "\u03b5", lambda: "\u03bb", alpha: "\u03b1", beta: "\u03b2", gamma: "\u03b3", mu: "\u03bc", sigma: "\u03c3", phi: "\u03c6", psi: "\u03c8", omega: "\u03c9", rho: "\u03c1", tau: "\u03c4", delta: "\u03b4",
    sum: "\u2211", prod: "\u220f", int: "\u222b", sqrt: "\u221a", infty: "\u221e", partial: "\u2202",
    times: "\u00d7", cdot: "\u00b7", pm: "\u00b1", quad: "\u2009", qquad: "\u2003", space: "\u2009",
    le: "\u2264", ge: "\u2265", ne: "\u2260", neq: "\u2260", approx: "\u2248", sim: "\u223c", simeq: "\u2243", propto: "\u221d", equiv: "\u2261", ll: "\u226a", gg: "\u226b",
    to: "\u2192", rightarrow: "\u2192", leftarrow: "\u2190", leftrightarrow: "\u2194", mapsto: "\u21a6", Rightarrow: "\u21d2", implies: "\u21d2",
    in: "\u2208", notin: "\u2209", subset: "\u2282", subseteq: "\u2286", cup: "\u222a", cap: "\u2229", emptyset: "\u2205", forall: "\u2200", exists: "\u2203",
    ldots: "\u2026", dots: "\u2026", cdots: "\u22ef", angle: "\u2220", perp: "\u22a5", top: "\u22a4", circ: "\u2218", prime: "\u2032",
    R: "\u211d", N: "\u2115", Z: "\u2124", Q: "\u211a", C: "\u2102",
    pct: "%", deg: "\u00b0", mid: "\u2223",
    exp: "exp", log: "log", ln: "ln", max: "max", min: "min", argmax: "arg\u2009max", argmin: "arg\u2009min", softmax: "softmax", tr: "tr", diag: "diag", rank: "rank", Var: "Var", Cov: "Cov", sign: "sgn", dim: "dim", span: "span",
    Sigma: "\u03a3", Theta: "\u0398", Lambda: "\u039b", Phi: "\u03a6", Psi: "\u03a8", Omega: "\u03a9", Delta: "\u0394", Gamma: "\u0393", Pi: "\u03a0", Xi: "\u039e", Upsilon: "\u03a5"
  };
  var CHARS = {
    "R": "\u211d", "N": "\u2115", "Z": "\u2124", "Q": "\u211a", "C": "\u2102",
    "l": "\u2113", "e": "e", "1": "\u0031"
  };
  function readGroup(s, at) {
    if (s[at] !== "{") return null;
    var depth = 0;
    for (var j = at; j < s.length; j++) {
      if (s[j] === "{") depth++;
      else if (s[j] === "}") { depth--; if (depth === 0) return { text: s.slice(at + 1, j), end: j + 1 }; }
    }
    return null;
  }
  function frac(a, b) { return '<span class="mfrac"><span class="mnum">' + a + '</span><span class="mden">' + b + "</span></span>"; }
  function wrapCmd(name, inner) {
    switch (name) {
      case "sqrt": return '<span class="msqrt">\u221a<span class="msqrt-i">' + inner + "</span></span>";
      case "abs": return '<span class="mabs">\u2502' + inner + "\u2502</span>";
      case "vec": case "mathbf": case "bm": return '<span class="mvec">' + inner + "</span>";
      case "hat": return '<span class="mhat">' + inner + "</span>";
      case "bar": case "overline": return '<span class="mover">' + inner + "</span>";
      case "tilde": return '<span class="mtilde">' + inner + "</span>";
      case "bb": return '<span class="mbb">' + (CHARS[inner.trim()] || inner) + "</span>";
      case "text": return '<span class="mtext">' + inner + "</span>";
      case "boxed": return '<span class="mbox">' + inner + "</span>";
      default: return inner;
    }
  }
  function bigOp(name, lo, hi) {
    var sym = { sum: "\u2211", prod: "\u220f", int: "\u222b", oint: "\u222e", lim: "lim" }[name] || "";
    return '<span class="mop"><span class="mop-hi">' + (hi || "") + '</span><span class="mop-sym">' + sym + '</span><span class="mop-lo">' + (lo || "") + "</span></span>";
  }
  function matrix(body) {
    var rows = String(body).split(";").map(function (r) { return r.split(/[,&]/).map(function (c) { return '<span class="mmat-c">' + math(c.trim()) + "</span>"; }); });
    return '<span class="mmat">' + rows.map(function (r) { return '<span class="mmat-r">' + r.join("") + "</span>"; }).join("") + "</span>";
  }
  function math(s) {
    s = String(s);
    var out = "", i = 0;
    while (i < s.length) {
      var c = s[i];
      if (c === "@") {
        if (s.slice(i, i + 2) === "@|") { out += "\u2016"; i += 2; continue; }
        if (s.slice(i, i + 2) === "@/") { out += "/"; i += 2; continue; }
        var m = /^@([a-zA-Z]+)/.exec(s.slice(i));
        if (m) {
          var name = m[1], after = i + m[0].length, g1 = readGroup(s, after);
          if (name === "frac" && g1) { var g2 = readGroup(s, g1.end); if (g2) { out += frac(math(g1.text), math(g2.text)); i = g2.end; continue; } }
          if (name === "mat" && g1) { out += matrix(g1.text); i = g1.end; continue; }
          if ((name === "sum" || name === "prod" || name === "int" || name === "oint" || name === "lim")) {
            var lo = null, hi = null, j = after, sub = readGroup(s, j + 1), sup = null, gl = null, gh = null;
            if (/^_\{/.test(s.slice(j))) { sub = readGroup(s, j + 1); if (sub) { lo = sub.text; j = sub.end; } }
            if (/^\^\{/.test(s.slice(j))) { sup = readGroup(s, j + 1); if (sup) { hi = sup.text; j = sup.end; } }
            if (lo == null && (gl = readGroup(s, j))) { lo = gl.text; j = gl.end; if (gh = readGroup(s, j)) { hi = gh.text; j = gh.end; } }
            out += bigOp(name, lo != null ? math(lo) : "", hi != null ? math(hi) : "");
            i = j; continue;
          }
          if (g1 && (name === "sqrt" || name === "abs" || name === "vec" || name === "mathbf" || name === "bm" || name === "hat" || name === "bar" || name === "overline" || name === "tilde" || name === "bb" || name === "text" || name === "boxed" || name === "operatorname")) {
            out += wrapCmd(name, math(g1.text)); i = g1.end; continue;
          }
          if (CMD[name] != null) { out += CMD[name]; i = after; continue; }
          out += m[0]; i = after; continue;
        }
        out += c; i++; continue;
      }
      if (c === "^" || c === "_") {
        var g = readGroup(s, i + 1);
        if (g) { out += (c === "^" ? "<sup>" : "<sub>") + math(g.text) + (c === "^" ? "</sup>" : "</sub>"); i = g.end; continue; }
      }
      out += (c === "<" ? "\u003c" : c); i++;
    }
    return out;
  }
  function inline(s) { s = esc(s); s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"); return math(s); }
  function md(src) {
    var lines = String(src).split("\n"), out = [], i = 0;
    function isBlank(l) { return /^\s*$/.test(l); }
    while (i < lines.length) {
      var ln = lines[i];
      if (isBlank(ln)) { i++; continue; }
      var h = ln.match(/^(#{2,4})\s+(.*)$/);
      if (h) { var n = h[1].length; out.push("<h" + n + ' class="pt-h pt-h' + n + '">' + inline(h[2]) + "</h" + n + ">"); i++; continue; }
      if (/^\s*[-*]\s+/.test(ln)) { var ul = []; while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { ul.push("<li>" + inline(lines[i].replace(/^\s*[-*]\s+/, "")) + "</li>"); i++; } out.push('<ul class="pt-ul">' + ul.join("") + "</ul>"); continue; }
      if (/^\s*\d+\.\s+/.test(ln)) { var ol = []; while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) { ol.push("<li>" + inline(lines[i].replace(/^\s*\d+\.\s+/, "")) + "</li>"); i++; } out.push('<ol class="pt-ol">' + ol.join("") + "</ol>"); continue; }
      var para = [];
      while (i < lines.length && !isBlank(lines[i]) && !/^(#{2,4})\s+/.test(lines[i]) && !/^\s*[-*]\s+/.test(lines[i]) && !/^\s*\d+\.\s+/.test(lines[i])) { para.push(lines[i]); i++; }
      out.push('<p class="pt-p">' + para.map(inline).join("<br>") + "</p>");
    }
    return out.join("");
  }

  /* ---------------------------------------------------------------- state */
  var SKEY = "helpfy_parts";
  var store = {};
  try { store = JSON.parse(localStorage.getItem(SKEY) || "{}") || {}; } catch (_) { store = {}; }
  function persist() { try { localStorage.setItem(SKEY, JSON.stringify(store)); } catch (_) {} }
  function def() { return { view: "notebook", visited: {}, read: {}, notes: {}, check: { answers: {}, done: false, score: 0 }, milestones: {}, rubric: {}, evidence: "", reflection: {}, defense: {}, submit: { ts: 0 }, hints: {}, chat: [], bookmark: false }; }
  function S(pid) {
    if (!store[pid]) store[pid] = def();
    var s = store[pid];
    s.visited = s.visited || {}; s.read = s.read || {}; s.notes = s.notes || {}; s.check = s.check || { answers: {}, done: false, score: 0 };
    s.check.answers = s.check.answers || {}; s.milestones = s.milestones || {}; s.rubric = s.rubric || {}; s.reflection = s.reflection || {}; s.defense = s.defense || {}; s.hints = s.hints || {}; s.chat = s.chat || []; s.submit = s.submit || { ts: 0 };
    return s;
  }

  function progress(p) {
    var s = S(p.id);
    var nb = s.visited.notebook ? 8 : 0;
    var nl = p.lessons.length, rd = p.lessons.filter(function (L) { return s.read[L.id]; }).length;
    var learn = nl ? (rd / nl) * 30 : 30;
    var chk = s.check.done ? 22 : 0;
    var nm = p.project.milestones.length, md = p.project.milestones.filter(function (_, k) { return s.milestones[k]; }).length;
    var build = nm ? (md / nm) * 25 : 25;
    var sub = s.submit.ts ? 15 : 0;
    return { pct: Math.round(nb + learn + chk + build + sub), read: rd, lessons: nl, ms: md, milestones: nm, checkDone: s.check.done, submitted: !!s.submit.ts };
  }
  function masteryOf(p, compId) {
    var s = S(p.id), qs = p.check.questions.filter(function (q) { return q.obj === compId; });
    if (!qs.length) return "none";
    var ans = qs.map(function (q) { return s.check.answers[q.id]; }).filter(Boolean);
    if (!ans.length) return "none";
    var ok = ans.filter(function (a) { return a.ok; }).length;
    if (ok === qs.length) return "mastered";
    if (ok > 0) return "demonstrated";
    return "practice";
  }

  /* ----------------------------------------------------------- grade logic */
  function norm(s) { return String(s == null ? "" : s).toLowerCase().replace(/[’']/g, "").replace(/[.,;:!?()]/g, " ").replace(/\s+/g, " ").trim(); }
  function grade(q, resp) {
    if (q.type === "calc") {
      var v = parseFloat(String(resp).replace(",", "."));
      return { ok: isFinite(v) && Math.abs(v - q.answer) <= (q.tol || 0), empty: resp === "" || resp == null };
    }
    if (q.type === "mc" || q.type === "scenario" || q.type === "trace" || q.type === "evidence") {
      return { ok: Number(resp) === q.answer, empty: resp === "" || resp == null };
    }
    // short
    var txt = norm(resp);
    if (txt.length < 3) return { ok: false, empty: true };
    var hit = (q.keywords || []).some(function (k) { return txt.indexOf(norm(k)) >= 0; });
    return { ok: hit, empty: false };
  }

  /* ------------------------------------------------------------- assistant */
  function assistantReply(p, text) {
    var t = norm(text);
    var s = S(p.id);
    // milestone hint
    var mh = t.match(/(?:milestone|step|phase|\u044d\u0442\u0430\u043f|\u0634\u0645\u0627\u0631\u0647)\s*(\d)/);
    if (/hint|\u043f\u043e\u0434\u0441\u043a\u0430\u0437|\u0631\u0627\u0647\u0646\u0645\u0627/.test(t) || mh) {
      var idx = mh ? (parseInt(mh[1], 10) - 1) : null;
      if (idx == null || !(idx >= 0)) idx = firstOpenMilestone(p);
      var hs = (p.assistant.milestoneHints || {})[String(idx)] || [];
      if (hs.length) {
        var lvl = (s.hints[idx] || 0);
        if (lvl >= hs.length) return { text: "That is every hint I will give for milestone " + (idx + 1) + " — the next move is yours. Tell me what you tried and I will review your approach.", chip: "Review my approach" };
        s.hints[idx] = lvl + 1;
        return { text: "Milestone " + (idx + 1) + " — hint " + (lvl + 1) + "/" + hs.length + "\n" + hs[lvl], hint: { idx: idx, level: lvl + 1 } };
      }
    }
    // next step
    if (/next|what.*now|\u0447\u0442\u043e \u0434\u0430\u043b\u044c\u0448|\u0628\u0639\u062f/.test(t)) {
      var m = nextStep(p);
      return { text: m };
    }
    // explain / search
    var hit = search(p, t);
    if (hit) return { text: hit };
    return { text: T("notFound") };
  }
  function firstOpenMilestone(p) {
    var s = S(p.id), i = 0;
    for (; i < p.project.milestones.length; i++) if (!s.milestones[i]) return i;
    return 0;
  }
  function nextStep(p) {
    var g = progress(p);
    if (!g.read || g.read < g.lessons * 0.5) return "Read at least half the lessons first — the project references them. Start with “" + p.lessons[0].title + "”.";
    if (!g.checkDone) return "You have read enough — take the Check to reveal gaps before you build.";
    if (g.ms < g.milestones) return "You are on milestone " + (g.ms + 1) + " of " + g.milestones + ". Ask me for a hint on it, or tick it once you can show the evidence.";
    if (!g.submitted) return "All milestones done. Write your evidence, tick the rubric, then submit — and do not skip the reflection.";
    return T("nextDone");
  }
  function search(p, t) {
    var best = null, nb = p.notebook;
    (nb.concepts || []).forEach(function (c) { if (t.indexOf(norm(c.term)) >= 0 || norm(c.term).indexOf(t) >= 0) best = best || { h: c.term, b: c.def }; });
    (nb.formulas || []).forEach(function (f) { if (t.indexOf(norm(f.name)) >= 0) best = best || { h: f.name, b: f.math + " — " + f.meaning }; });
    p.lessons.forEach(function (L) { if (t.indexOf(norm(L.title)) >= 0) best = best || { h: L.title, b: L.worked }; });
    if (best) return best.h + "\n" + stripMath(best.b);
    return null;
  }
  function stripMath(s) { return String(s).replace(/@([a-zA-Z]+)\{([^{}]*)\}/g, function (m, c, a) { return a; }).replace(/@([a-zA-Z]+)/g, function (m, n) { return CMD[n] || ""; }).replace(/[@{}]/g, "").replace(/\s+/g, " ").trim(); }

  /* ================================================================ render */
  var root, launchEl;
  var cur = null;

  function chipRow(list, cls) { return '<div class="pt-chips ' + (cls || "") + '">' + list.map(function (x) { return '<span class="pt-chip">' + inline(x) + "</span>"; }).join("") + "</div>"; }

  function launcher() {
    var cards = [];
    COURSES.forEach(function (c) {
      var g = tutProgress(c), sp = SPECS[c.spec] || {};
      cards.push('<button type="button" class="pt-lcard tt-course" data-ttopen="' + c.id + '" style="--pt-accent:' + (ACCENT[c.spec] || "#3a5bd9") + '">' +
        '<span class="pt-lcard-top"><span class="pt-code">' + esc(c.code) + '</span><span class="pt-badge">' + T("tut") + "</span></span>" +
        '<span class="pt-lcard-t">' + esc(loc(c.title, lang())) + "</span>" +
        '<span class="pt-lcard-sub">' + esc(loc(sp.label, lang()) || c.spec) + " \u00b7 " + c.parts.length + " " + T("parts") + " \u00b7 " + esc(loc(c.workload, lang())) + "</span>" +
        '<span class="pt-lcard-bar"><i style="width:' + g.pct + '%"></i></span>' +
        '<span class="pt-lcard-foot"><span class="pt-lcard-open">' + T("beginStudy") + ' \u203a</span><span class="pt-lcard-pct">' + g.pct + "%</span></span>" +
        "</button>");
    });
    cards = cards.concat(PARTS.map(function (p) {
      var g = progress(p), sp = SPECS[p.spec] || {};
      return '<button type="button" class="pt-lcard" data-ptopen="' + p.id + '" style="--pt-accent:' + (ACCENT[p.spec] || "#3a5bd9") + '">' +
        '<span class="pt-lcard-top"><span class="pt-code">' + esc(p.code) + '</span><span class="pt-badge">' + T("pilot") + "</span></span>" +
        '<span class="pt-lcard-t">' + esc(loc(p.title, lang())) + "</span>" +
        '<span class="pt-lcard-sub">' + esc(loc(sp.label, lang()) || p.spec) + " \u00b7 " + esc(loc(p.level, lang())) + " \u00b7 " + esc(loc(p.workload, lang())) + "</span>" +
        '<span class="pt-lcard-bar"><i style="width:' + g.pct + '%"></i></span>' +
        '<span class="pt-lcard-foot"><span class="pt-lcard-open">' + T("open") + ' \u203a</span><span class="pt-lcard-pct">' + g.pct + "%</span></span>" +
        "</button>";
    }));
    return '<section class="pt-launch" id="pt-launch"><div class="pt-launch-head"><h2 class="h-sec">' + T("hubT") + '</h2><p class="pt-launch-sub">' + T("hubS") + "</p></div><div class=\"pt-lcards\">" + cards.join("") + "</div></section>";
  }
  function renderLaunch() { if (launchEl) launchEl.innerHTML = launcher(); }

  /* --- notebook -------------------------------------------------------- */
  function viewNotebook(p) {
    var nb = p.notebook, l = lang(), h = [];
    h.push('<section class="pt-sec pt-sum"><p class="pt-lead">' + esc(loc(p.summary, l)) + "</p>");
    h.push('<div class="pt-meta4"><span>📐 ' + esc(loc(p.level, l)) + '</span><span>⏱ ' + esc(loc(p.workload, l)) + '</span><span>🎯 ' + p.competencies.length + " " + T("competencies").toLowerCase() + "</span></div>");
    h.push('</section>');
    h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("competencies") + '</h3><div class="pt-comps">' + p.competencies.map(function (c) {
      var m = masteryOf(p, c.id);
      return '<div class="pt-comp pt-m-' + m + '"><span class="pt-comp-ck">' + (m === "mastered" ? "✓" : m === "demonstrated" ? "\u25d1" : m === "practice" ? "\u25cb" : "\u00b7") + '</span><span class="pt-comp-id">' + c.id + '</span><span class="pt-comp-t">' + inline(c.en) + "</span></div>";
    }).join("") + "</div></section>");
    h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("concepts") + '</h3><dl class="pt-concepts">' + nb.concepts.map(function (c) { return "<dt>" + inline(c.term) + "</dt><dd>" + inline(c.def) + "</dd>"; }).join("") + "</dl></section>");
    h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("formulas") + '</h3><div class="pt-cards">' + nb.cards.map(function (c) {
      return '<div class="pt-fcard"><span class="pt-fk">' + esc(c.k) + '</span><span class="pt-fmath">' + math(esc(c.math)) + "</span><span class=\"pt-fnote\">" + inline(loc(c.note, l)) + "</span></div>";
    }).join("") + "</div>");
    h.push('<div class="pt-formulas">' + nb.formulas.map(function (f, k) {
      return '<details class="pt-formula"' + (k === 0 ? " open" : "") + '><summary><span class="pt-fname">' + inline(f.name) + '</span><span class="pt-fmath-inline">' + math(esc(f.math)) + "</span></summary>" +
        '<div class="pt-fbody"><div class="pt-fsym"><span class="pt-flab">' + T("assumptions") + "</span><p>" + inline(f.assumptions) + '</p></div>' +
        '<ul class="pt-legend">' + (f.symbols || []).map(function (s) { return "<li><code>" + esc(s.s) + "</code> " + inline(s.d) + "</li>"; }).join("") + "</ul>" +
        '<div class="pt-fsym"><span class="pt-flab">' + T("meaning") + "</span><p>" + inline(f.meaning) + "</p></div></div></details>";
    }).join("") + "</div></section>");
    if (nb.diagrams && nb.diagrams.length) {
      h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("diagrams") + '</h3><div class="pt-diagrams">' + nb.diagrams.map(function (d) {
        return '<figure class="pt-fig"><div class="pt-svg">' + d.svg + '</div><figcaption>' + inline(d.caption) + "</figcaption></figure>";
      }).join("") + "</div></section>");
    }
    h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("examples") + '</h3><div class="pt-examples">' + nb.examples.map(function (e) { return '<div class="pt-ex"><b>' + inline(e.t) + "</b><p>" + inline(e.d) + "</p></div>"; }).join("") + "</div></section>");
    h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("misconceptions") + '</h3><div class="pt-mis">' + nb.misconceptions.map(function (m) { return '<div class="pt-misitem"><p class="pt-misq">' + inline(m.q) + '</p><p class="pt-misa">' + inline(m.a) + "</p></div>"; }).join("") + "</div></section>");
    h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("essential") + '</h3>' + chipRow(nb.essential.map(function (x) { return x.replace(/^C\d+\s/, "").replace(/^B\d+\s/, ""); }), "pt-essential") + "</section>");
    h.push('<div class="pt-cta"><button type="button" class="pt-btn" data-ptview="learn">' + T("goLearn") + " \u203a</button></div>");
    return h.join("");
  }

  /* --- learn ----------------------------------------------------------- */
  function viewLearn(p) {
    var s = S(p.id), l = lang();
    return p.lessons.map(function (L, i) {
      var open = s.read["__open"] === L.id || (!s.read[L.id] && i === firstUnreadOf(p));
      return '<details class="pt-lesson" data-lesson="' + L.id + '"' + (open ? " open" : "") + '><summary><span class="pt-lnum">' + (i + 1) + '</span><span class="pt-ltitle">' + inline(L.title) + '</span><span class="pt-lck' + (s.read[L.id] ? " on" : "") + '">' + (s.read[L.id] ? "✓" : "") + "</span></summary>" +
        '<div class="pt-lbody">' +
        '<div class="pt-lobj"><span class="pt-flab">' + T("objectives") + '</span><ul class="pt-ul">' + (L.objectives || []).map(function (o) { return "<li>" + inline(o) + "</li>"; }).join("") + "</ul></div>" +
        '<div class="pt-md">' + md(L.body || "") + "</div>" +
        (L.worked ? '<div class="pt-worked"><span class="pt-flab">' + T("worked") + '</span><p>' + inline(L.worked) + "</p></div>" : "") +
        (L.tradeoffs ? '<div class="pt-twocol"><div><span class="pt-flab">' + T("tradeoffs") + '</span><ul class="pt-ul">' + L.tradeoffs.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul></div><div><span class=\"pt-flab\">" + T("misconceptions") + '</span><ul class="pt-ul">' + (L.misconceptions || []).map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul></div></div>" : "") +
        (L.exercises ? '<div class="pt-exr"><span class="pt-flab">' + T("exercises") + '</span><ol class="pt-ol">' + L.exercises.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ol></div>" : "") +
        (L.sources && L.sources.length ? '<div class="pt-lsrc"><span class="pt-flab">' + T("sources") + "</span> " + L.sources.map(function (id) { var r = findRef(p, id); return r ? '<a class="pt-srclink" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.org) + "</a>" : ""; }).join(" ") + "</div>" : "") +
        '<div class="pt-lnote"><label class="pt-flab">' + T("notes") + '</label><textarea data-note="' + L.id + '" placeholder="' + T("notesPh") + '">' + esc(s.notes[L.id] || "") + "</textarea></div>" +
        '<button type="button" class="pt-btn ' + (s.read[L.id] ? "ghost" : "") + '" data-markread="' + L.id + '">' + (s.read[L.id] ? T("readDone") + " ✓" : T("markRead")) + "</button>" +
        "</div></details>";
    }).join("");
  }
  function firstUnreadOf(p) { var s = S(p.id), i = 0; for (; i < p.lessons.length; i++) if (!s.read[p.lessons[i].id]) return i; return -1; }
  function findRef(p, id) { return (p.refs || []).find(function (r) { return refId(r) === id; }); }
  function refId(r) { return (r.org + " " + r.title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24); }

  /* --- check ----------------------------------------------------------- */
  function viewCheck(p) {
    var s = S(p.id), l = lang();
    var qs = p.check.questions;
    var total = qs.length, correct = qs.filter(function (q) { return s.check.answers[q.id] && s.check.answers[q.id].ok; }).length;
    var passMark = Math.ceil(total * 0.7);
    var h = [];
    h.push('<div class="pt-check-head"><p class="pt-lead">' + inline(p.check.intro || T("checkIntroFallback")) + "</p>");
    h.push('<div class="pt-scorebar"><span class="pt-scorebar-fill" style="width:' + Math.round((correct / total) * 100) + '%"></span><span class="pt-scorebar-t">' + T("score") + " " + correct + " / " + total + " · " + T("pass") + " " + passMark + "</span></div></div>");
    h.push('<div class="pt-qs">' + qs.map(function (q, i) {
      var a = s.check.answers[q.id] || {};
      var ans = a.resp;
      var isChoice = q.type === "mc" || q.type === "scenario" || q.type === "trace" || q.type === "evidence";
      var opts = "";
      if (isChoice) {
        opts = '<div class="pt-opts">' + q.options.map(function (o, k) {
          var cls = "pt-opt";
          if (a.checked) { if (k === q.answer) cls += " ok"; else if (k === Number(ans)) cls += " bad"; }
          return '<button type="button" class="' + cls + '" data-ptopt="' + q.id + ":" + k + '"' + (a.checked ? " disabled" : "") + '><span class="pt-optk">' + String.fromCharCode(65 + k) + "</span><span>" + inline(loc(o, l)) + "</span></button>";
        }).join("") + "</div>";
      } else if (q.type === "calc") {
        opts = '<div class="pt-inputrow"><input class="pt-in" inputmode="decimal" data-ptin="' + q.id + '" placeholder="' + T("typeNumber") + '" value="' + (ans != null && ans !== "" ? esc(ans) : "") + '"' + (a.checked ? " disabled" : "") + '><button type="button" class="pt-btn sm" data-ptcheck="' + q.id + '"' + (a.checked ? " disabled" : "") + ">" + T("check") + "</button></div>";
      } else {
        opts = '<div class="pt-inputrow col"><textarea class="pt-in" data-ptin="' + q.id + '" placeholder="' + T("yourAnswer") + '"' + (a.checked ? " disabled" : "") + ">" + (ans ? esc(ans) : "") + '</textarea><button type="button" class="pt-btn sm" data-ptcheck="' + q.id + '"' + (a.checked ? " disabled" : "") + ">" + T("check") + "</button></div>";
      }
      var feed = "";
      if (a.checked) feed = '<div class="pt-feed ' + (a.ok ? "ok" : "bad") + '"><b>' + (a.ok ? T("correct") + " ✓" : T("wrong")) + "</b><p>" + inline(q.explain) + "</p>" + (!a.ok && isChoice ? '<button type="button" class="pt-link" data-ptshow="' + q.id + '">' + T("showAnswer") + "</button>" : "") + "</div>";
      var traceWrap = q.type === "trace" ? '<pre class="pt-trace">' + esc(q.prompt) + "</pre>" : '<p class=\"pt-qp\">' + inline(q.prompt) + "</p>";
      return '<article class="pt-q ' + (a.checked ? (a.ok ? "done" : "wrong") : "") + '"><div class="pt-qh"><span class="pt-qn">' + (i + 1) + '</span><span class="pt-qtype">' + q.type + "</span><span class=\"pt-qobj\">" + q.obj + "</span>" + (q.type === "calc" || q.type === "short" ? "" : "") + "</div>" + traceWrap + opts + feed + "</article>";
    }).join("") + "</div>");
    if (s.check.done) {
      var ok = s.check.score >= passMark;
      h.push('<div class="pt-checkresult ' + (ok ? "ok" : "bad") + '"><b>' + (ok ? T("passed") + " ✓" : T("fail")) + "</b><p>" + T("score") + ": " + s.check.score + " / " + total + " · " + T("pass") + " " + passMark + '</p><button type="button" class="pt-btn ghost sm" data-ptretry="1">' + T("retry") + "</button></div>");
      h.push('<div class="pt-cta"><button type="button" class="pt-btn" data-ptview="build">' + T("v_build") + " \u203a</button></div>");
    } else {
      h.push('<div class="pt-cta"><button type="button" class="pt-btn" data-ptfinish="1">' + T("submit") + " " + T("check") + "</button></div>");
    }
    return h.join("");
  }

  /* --- build ----------------------------------------------------------- */
  function viewBuild(p) {
    var s = S(p.id), l = lang(), pr = p.project;
    var msDone = pr.milestones.filter(function (_, k) { return s.milestones[k]; }).length;
    var evidenceOk = (s.evidence || "").trim().length >= 20;
    var canSubmit = msDone === pr.milestones.length && evidenceOk;
    var h = [];
    h.push('<section class="pt-sec pt-proj-stmt"><h3 class="pt-sh">' + T("project") + '</h3><p class="pt-lead">' + inline(pr.statement) + "</p></section>");
    h.push('<section class="pt-sec pt-grid2"><div class="pt-box"><span class="pt-flab">' + T("deliverables") + '</span><ul class="pt-ul">' + pr.deliverables.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + '</ul></div><div class="pt-box"><span class="pt-flab">' + T("requirements") + '</span><ul class="pt-ul">' + pr.requirements.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul></div></section>");
    h.push('<section class="pt-sec"><span class="pt-flab">' + T("prereq") + "</span> " + chipRow(pr.prereqs, "pt-prereq") + "</section>");
    h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("milestones") + ' <span class="pt-count">' + msDone + "/" + pr.milestones.length + '</span></h3><ol class="pt-ms">' + pr.milestones.map(function (m, k) {
      var on = s.milestones[k];
      return '<li class="pt-msi' + (on ? " on" : "") + '"><label class="pt-msck"><input type="checkbox" data-ptms="' + k + '"' + (on ? " checked" : "") + '><span class="pt-msbox"></span></label><div class="pt-mstx"><b>' + inline(m.t) + '</b><span class="pt-msv">' + inline(m.verify) + '</span></div><button type="button" class="pt-hintbtn" data-pthint="' + k + '">' + T("hint") + "</button></li>";
    }).join("") + "</ol></section>");
    h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("acceptance") + '</h3><ul class="pt-ul pt-accept">' + pr.acceptance.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul></section>");
    h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("rubric") + '</h3><table class="pt-rubric"><thead><tr><th>' + T("rubric") + "</th><th>" + T("weight") + "</th></tr></thead><tbody>" + pr.rubric.map(function (r) {
      return "<tr><td><b>" + inline(r.dim) + "</b><span class=\"pt-rub-ev\">" + inline(r.evidence) + '</span><span class="pt-rub-fail">✕ ' + inline(r.fail) + "</span></td><td class=\"pt-rub-w\">" + r.w + "%</td></tr>";
    }).join("") + "</tbody></table></section>");
    h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("evidence") + '</h3><textarea class="pt-in pt-evidence" data-ptevidence placeholder="' + T("evidencePh") + '">' + esc(s.evidence || "") + "</textarea></section>");
    if (s.submit.ts) h.push('<div class="pt-submitted"><b>' + T("submitted") + "</b><span>" + new Date(s.submit.ts).toLocaleString() + "</span></div>");
    h.push('<div class="pt-cta"><button type="button" class="pt-btn" data-ptsubmit="1"' + (canSubmit ? "" : " disabled") + ">" + (s.submit.ts ? T("resubmit") : T("submitProject")) + "</button>" + (!canSubmit ? '<span class="pt-need">' + T("needAll") + "</span>" : "") + "</div>");
    h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("reflection") + '</h3><div class="pt-reflect">' + pr.reflection.map(function (q, k) {
      return '<div class="pt-field"><label>' + inline(q) + '</label><textarea class="pt-in" data-ptrefl="' + k + '" placeholder="' + T("reflectPh") + '">' + esc(s.reflection[k] || "") + "</textarea></div>";
    }).join("") + "</div></section>");
    if (pr.challenges) h.push('<section class="pt-sec"><h3 class="pt-sh">' + T("challenges") + '</h3><ul class="pt-ul pt-chal">' + pr.challenges.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul></section>");
    h.push(assistantPanel(p));
    return h.join("");
  }
  function assistantPanel(p) {
    var s = S(p.id);
    var msgs = s.chat.map(function (m) { return '<div class="pt-msg ' + m.who + '"><div class="pt-bub">' + md(m.text) + "</div></div>"; }).join("");
    if (!s.chat.length) msgs = '<div class="pt-msg bot"><div class="pt-bub">' + md(p.assistant.start) + "</div></div>";
    return '<section class="pt-sec pt-assistant"><h3 class="pt-sh">' + T("assistant") + ' <span class="pt-asub">' + T("assistantSub") + "</span></h3>" +
      '<div class="pt-msgs">' + msgs + "</div>" +
      '<div class="pt-chips pt-suggest">' +
      '<button type="button" class="pt-chip" data-ptask="' + T("nextStep") + '">' + T("nextStep") + "</button>" +
      '<button type="button" class="pt-chip" data-ptask="hint for milestone ' + (firstOpenMilestone(p) + 1) + '">' + T("hint") + " " + (firstOpenMilestone(p) + 1) + "</button>" +
      '<button type="button" class="pt-chip" data-ptask="explain the loss function">explain MSE</button>' +
      "</div>" +
      '<div class="pt-inputrow"><input class="pt-in" data-ptchat placeholder="' + T("askPh") + '"><button type="button" class="pt-btn sm" data-ptsend="1">' + T("send") + "</button></div></section>";
  }

  /* --- refs ------------------------------------------------------------ */
  function viewRefs(p) {
    var l = lang();
    var order = { required: 0, recommended: 1, advanced: 2 };
    var refs = p.refs.slice().sort(function (a, b) { return (order[a.tier] || 0) - (order[b.tier] || 0); });
    return '<section class="pt-sec"><h3 class="pt-sh">' + T("v_refs") + '</h3><div class="pt-refs">' + refs.map(function (r) {
      return '<div class="pt-ref pt-tier-' + r.tier + '"><span class="pt-reftier">' + T("tier_" + r.tier) + '</span><a class="pt-reft" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.title) + "</a>" +
        '<span class="pt-refmeta">' + esc(r.org) + " · " + esc(r.section) + " · " + esc(r.type) + (r.date ? " · " + esc(r.date) : "") + "</span>" +
        '<p class="pt-refwhy">' + inline(r.why) + '</p><a class="pt-reflink" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + T("open_src") + " \u2197</a></div>";
    }).join("") + "</div></section>";
  }

  /* --- shell ----------------------------------------------------------- */
  var VIEWS = ["notebook", "learn", "check", "build", "refs"];
  function renderBody(p) {
    switch (S(p.id).view) {
      case "learn": return viewLearn(p);
      case "check": return viewCheck(p);
      case "build": return viewBuild(p);
      case "refs": return viewRefs(p);
      default: return viewNotebook(p);
    }
  }
  function renderPart(p) {
    var s = S(p.id), g = progress(p), l = lang();
    var sp = SPECS[p.spec] || {};
    var nav = VIEWS.map(function (v) {
      return '<button type="button" class="pt-navb' + (s.view === v ? " on" : "") + '" data-ptview="' + v + '">' + T("v_" + v) + "</button>";
    }).join("");
    var body = renderBody(p);
    root.style.setProperty("--pt-accent", ACCENT[p.spec] || "#3a5bd9");
    root.setAttribute("dir", document.documentElement.dir === "rtl" ? "rtl" : "ltr");
    root.innerHTML =
      '<div class="pt-top">' +
      '<button type="button" class="pt-back" data-ptclose="1" aria-label="' + T("back") + '"><svg viewBox="0 0 24 24" fill="none"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<div class="pt-headtx"><span class="pt-crumb"><span class="pt-code">' + esc(p.code) + "</span> · " + esc(loc(sp.label, l) || p.spec) + "</span><b class=\"pt-htitle\">" + esc(loc(p.title, l)) + '</b></div>' +
      '<span class="pt-ring" style="--p:' + g.pct + '"><i>' + g.pct + "%</i></span>" +
      "</div>" +
      '<nav class="pt-nav">' + nav + "</nav>" +
      '<div class="pt-body" id="pt-body">' + body + "</div>";
  }

  /* ------------------------------------------------------------- actions */
  function openPart(id) {
    var p = BY_ID[id]; if (!p) return;
    cur = p; S(id).visited.notebook = true; persist();
    root.hidden = false;
    document.documentElement.classList.add("pt-lock");
    renderPart(p);
    root.scrollTop = 0;
  }
  function closePart() {
    root.hidden = true; cur = null;
    document.documentElement.classList.remove("pt-lock");
    renderLaunch();
  }
  function setView(v) { if (!cur) return; S(cur.id).view = v; persist(); renderPart(cur); root.scrollTop = v === "notebook" ? 0 : root.scrollTop; if (v === "learn" || v === "check" || v === "build") root.querySelector(".pt-nav").scrollIntoView({ block: "start" }); }
  function reBody() { if (cur) { var sc = root.scrollTop; renderPart(cur); root.scrollTop = sc; } }

  function onRootClick(e) {
    if (curTut) { onTutClick(e); return; }
    if (!cur) return;
    var t = e.target;
    var el = function (sel) { return t.closest(sel); };
    if (el("[data-ptclose]")) { closePart(); return; }
    var vb = el("[data-ptview]"); if (vb) { setView(vb.dataset.ptview); return; }
    var opt = el("[data-ptopt]");
    if (opt) {
      var parts = opt.dataset.ptopt.split(":"), qid = parts[0], k = Number(parts[1]);
      var q = cur.check.questions.find(function (x) { return x.id === qid; });
      var g = grade(q, k); var s = S(cur.id);
      s.check.answers[qid] = { resp: k, checked: true, ok: g.ok };
      persist(); reBody(); return;
    }
    var chk = el("[data-ptcheck]");
    if (chk) {
      var id = chk.dataset.ptcheck;
      var inp = root.querySelector('[data-ptin="' + id + '"]');
      var qq = cur.check.questions.find(function (x) { return x.id === id; });
      var gg = grade(qq, inp ? inp.value : "");
      if (gg.empty) { if (inp) inp.focus(); return; }
      S(cur.id).check.answers[id] = { resp: inp.value, checked: true, ok: gg.ok };
      persist(); reBody(); return;
    }
    var show = el("[data-ptshow]");
    if (show) { var qq2 = cur.check.questions.find(function (x) { return x.id === show.dataset.ptshow; }); S(cur.id).check.answers[show.dataset.ptshow] = Object.assign(S(cur.id).check.answers[show.dataset.ptshow] || {}, { checked: true, revealed: true }); persist(); reBody(); return; }
    if (el("[data-ptfinish]")) {
      var s2 = S(cur.id), qs = cur.check.questions;
      var correct = qs.filter(function (q) { return s2.check.answers[q.id] && s2.check.answers[q.id].ok; }).length;
      if (correct < qs.length) { toastLite(T("check") + ": " + correct + "/" + qs.length); reBody(); return; }
      s2.check.done = true; s2.check.score = correct; persist(); reBody(); return;
    }
    if (el("[data-ptretry]")) { var s3 = S(cur.id); s3.check = { answers: {}, done: false, score: 0 }; persist(); reBody(); return; }
    var mr = el("[data-markread]");
    if (mr) { var lid = mr.dataset.markread, ss = S(cur.id); ss.read[lid] = !ss.read[lid]; persist(); reBody(); toastLite(ss.read[lid] ? T("readDone") : T("read")); return; }
    var hb = el("[data-pthint]");
    if (hb) { askAssistant("hint for milestone " + (Number(hb.dataset.pthint) + 1)); return; }
    var ask = el("[data-ptask]"); if (ask) { askAssistant(ask.dataset.ptask); return; }
    if (el("[data-ptsend]")) { var ci = root.querySelector("[data-ptchat]"); if (ci && ci.value.trim()) { askAssistant(ci.value.trim()); } return; }
    if (el("[data-ptsubmit]")) {
      var s4 = S(cur.id);
      if (s4.submit.ts) { toastLite(T("saved")); }
      s4.submit = { ts: Date.now() }; persist(); reBody(); return;
    }
  }
  function onRootInput(e) {
    var t = e.target, id = t.dataset;
    if (curTut) { onTutInput(e); return; }
    if (!cur) return;
    var s = S(cur.id);
    if (id.note != null) { s.notes[id.note] = t.value; persist(); }
    else if (id.ptevidence != null) { s.evidence = t.value; persist(); }
    else if (id.ptrefl != null) { s.reflection[id.ptrefl] = t.value; persist(); }
    else if (id.ptin != null) { /* keep in input until check */ }
  }
  function onRootChange(e) {
    var t = e.target;
    if (curTut) { onTutChange(e); return; }
    if (!cur) return;
    if (t.dataset.ptms != null) { var s = S(cur.id); s.milestones[t.dataset.ptms] = t.checked; persist(); reBody(); }
  }
  function askAssistant(text) {
    var p = cur, s = S(p.id);
    s.chat.push({ who: "me", text: text });
    var r = assistantReply(p, text);
    s.chat.push({ who: "bot", text: r.text });
    if (s.chat.length > 24) s.chat = s.chat.slice(-24);
    persist(); reBody();
    var box = root.querySelector(".pt-msgs"); if (box) box.scrollTop = box.scrollHeight;
  }
  var toastT;
  function toastLite(msg) {
    var el = root.querySelector(".pt-toast");
    if (!el) { el = document.createElement("div"); el.className = "pt-toast"; root.appendChild(el); }
    el.textContent = msg; el.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove("on"); }, 1800);
  }

  /* ============================================================ tutorial */
  var COURSES = (window.EDU_COURSES || []);
  var curTut = null;
  var TKEY = "helpfy_tut_courses";
  var tstore = {};
  try { tstore = JSON.parse(localStorage.getItem(TKEY) || "{}") || {}; } catch (_) { tstore = {}; }
  if (typeof tstore !== "object" || Array.isArray(tstore)) tstore = {};
  function tpersist() { try { localStorage.setItem(TKEY, JSON.stringify(tstore)); } catch (_) {} }
  function TS(cid) { if (!tstore[cid]) tstore[cid] = { view: "about", el: 0, elOpen: false, quiz: {}, proj: { ms: {}, reviews: {}, evidence: "", submit: 0 } }; var s = tstore[cid]; s.quiz = s.quiz || {}; s.proj = s.proj || { ms: {}, reviews: {}, evidence: "", submit: 0 }; if (s.el == null) s.el = 0; return s; }
  function tutProgress(c) { var s = TS(c.id); var total = c.parts.length + 1; var done = c.parts.filter(function (p) { var q = s.quiz[p.id]; return q && q.checked; }).length; if (s.proj && s.proj.submit) done++; return { done: done, total: total, pct: Math.round((100 * done) / total) }; }

  function block(b, ctx) {
    if (b == null) return "";
    if (typeof b === "string") return '<p class="tt-p">' + inline(b) + "</p>";
    if (b.lead != null) return '<p class="tt-lead">' + inline(b.lead) + "</p>";
    if (b.p != null) return '<p class="tt-p">' + inline(b.p) + "</p>";
    if (b.sub != null) return '<h4 class="tt-sub">' + inline(b.sub) + "</h4>";
    if (b.h != null) return '<h3 class="tt-h">' + inline(b.h) + "</h3>";
    if (b.ul) return '<ul class="tt-ul">' + b.ul.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul>";
    if (b.ol) return '<ol class="tt-ol">' + b.ol.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ol>";
    if (b.math != null) return '<div class="tt-math' + (b.box ? " box" : "") + '">' + math(esc(b.math)) + "</div>";
    if (b.callout) return ttCallout(b.callout);
    if (b.note != null) return '<p class="tt-aside">' + inline(b.note) + "</p>";
    if (b.table) return ttTable(b.table);
    if (b.compare) return ttCompare(b.compare);
    if (b.ex) return ttExample(b.ex);
    if (b.bars) return ttBars(b.bars);
    if (b.fig) return ttFig(b.fig);
    if (b.svg) return ttFig({ svg: b.svg, caption: b.caption });
    if (b.code != null) return '<pre class="tt-code">' + esc(b.code) + "</pre>";
    if (b.chips) return '<div class="tt-chips-wrap"><span class="pt-flab">' + inline(b.chips.t || "") + "</span>" + chipRow(b.chips.items) + "</div>";
    if (b.blocks) return b.blocks.map(function (x) { return block(x, ctx); }).join("");
    return "";
  }
  function blk(b, ctx) { return Array.isArray(b) ? b.map(function (x) { return block(x, ctx); }).join("") : '<p class="tt-p">' + inline(b) + "</p>"; }
  function ttCallout(c) {
    var k = c.k || "note";
    var lbl = { trick: T("examTrick"), important: T("important"), note: T("note"), remember: T("remember") }[k] || T("note");
    return '<div class="tt-callout k-' + k + '"><span class="tt-clbl">' + esc(c.title || lbl) + '</span><div class="tt-cbody">' + blk(c.body) + "</div></div>";
  }
  function ttTable(t) {
    var head = t.head ? "<thead><tr>" + t.head.map(function (x) { return "<th>" + inline(x) + "</th>"; }).join("") + "</tr></thead>" : "";
    var body = "<tbody>" + t.rows.map(function (r) { return "<tr>" + r.map(function (x) { return "<td>" + inline(x) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody>";
    return '<div class="tt-tablewrap"><table class="tt-table">' + head + body + "</table>" + (t.caption ? '<p class="tt-cap">' + inline(t.caption) + "</p>" : "") + "</div>";
  }
  function ttCompare(c) {
    function side(s, cls) { return '<div class="tt-cmp ' + cls + '"><b>' + inline(s.t) + '</b><ul class="tt-ul">' + (s.items || []).map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul></div>"; }
    return '<div class="tt-compare">' + side(c.left, "l") + side(c.right, "r") + "</div>";
  }
  function ttExample(e) {
    return '<div class="tt-ex"><span class="tt-clbl">' + esc(e.t || T("workedEx")) + '</span><div class="tt-exb">' + blk(e.body) + "</div>" + (e.result ? '<div class="tt-exres">' + math(esc(e.result)) + "</div>" : "") + "</div>";
  }
  function ttBars(b) {
    var max = Math.max.apply(null, b.items.map(function (x) { return x.v; })) || 1;
    var rows = b.items.map(function (x) {
      var w = Math.max(4, Math.round(100 * Math.pow(x.v / max, 0.22)));
      return '<div class="tt-bar"><span class="tt-bark">' + esc(x.k) + '</span><span class="tt-bartrack"><i style="width:' + w + '%"></i></span><span class="tt-barval">' + esc(x.label != null ? x.label : x.v) + "</span></div>";
    }).join("");
    return '<div class="tt-bars"><b class="tt-barst">' + inline(b.title || "") + '</b><div class="tt-barsw">' + rows + "</div>" + (b.note ? '<p class="tt-cap">' + inline(b.note) + "</p>" : "") + "</div>";
  }
  function ttFig(f) {
    return '<figure class="tt-fig"><div class="tt-figsvg">' + f.svg + "</div>" + (f.caption ? '<figcaption class="tt-cap">' + inline(f.caption) + "</figcaption>" : "") + "</figure>";
  }
  function renderQuiz(part, s) {
    var q = part.quiz; if (!q) return "";
    var st = s.quiz[part.id] || { answers: {} }; st.answers = st.answers || {};
    var n = q.questions.length, h = [];
    h.push('<section class="tt-quiz" id="tt-quiz"><h3 class="pt-sh">' + T("testYourself") + "</h3>");
    h.push('<p class="tt-aside">' + (q.intro ? inline(q.intro) : T("testHint")) + "</p>");
    q.questions.forEach(function (qu, i) {
      var a = st.answers[i];
      h.push('<article class="tt-q' + (st.checked ? (a === qu.answer ? " ok" : " bad") : "") + '">');
      h.push('<div class="tt-qh"><span class="tt-qn">' + (i + 1) + '</span><span class="tt-qlbl">' + T("qOf") + " " + (i + 1) + " " + T("of") + " " + n + "</span></div>");
      h.push('<p class="tt-qp">' + inline(qu.q) + "</p>");
      h.push('<div class="pt-opts">' + qu.options.map(function (o, k) {
        var cls = "pt-opt";
        if (st.checked) { if (k === qu.answer) cls += " ok"; else if (k === a) cls += " bad"; }
        return '<button type="button" class="' + cls + '" data-ttq="' + part.id + ":" + i + ":" + k + '"' + (st.checked ? " disabled" : "") + '><span class="pt-optk">' + String.fromCharCode(65 + k) + "</span><span>" + inline(o) + "</span></button>";
      }).join("") + "</div>");
      if (st.checked) h.push('<div class="pt-feed ' + (a === qu.answer ? "ok" : "bad") + '"><b>' + (a === qu.answer ? T("correct") + " \u2713" : T("notQuite")) + "</b><p>" + inline(qu.explain || "") + "</p></div>");
      h.push("</article>");
    });
    if (!st.checked) {
      h.push('<div class="pt-cta"><button type="button" class="pt-btn" data-ttcheck="' + part.id + '">' + T("checkAnswers") + "</button></div>");
    } else {
      var cor = q.questions.filter(function (qu, i) { return st.answers[i] === qu.answer; }).length, ok = cor === n;
      h.push('<div class="pt-checkresult ' + (ok ? "ok" : "bad") + '"><b>' + (ok ? T("allCorrect") + " \u2713" : T("yourScore") + ": " + cor + " / " + n) + '</b><button type="button" class="pt-btn ghost sm" data-ttretry="' + part.id + '">' + T("retryQuiz") + "</button></div>");
    }
    return h.join("") + "</section>";
  }
  function correctionBanner(c, idx) {
    if (idx <= 0) return "";
    var prev = c.parts[idx - 1], s = TS(c.id), st = s.quiz[prev.id];
    if (!st || !st.checked) return "";
    var qs = prev.quiz.questions, n = qs.length;
    var cor = qs.filter(function (qu, i) { return st.answers[i] === qu.answer; }).length;
    if (cor === n) return '<div class="tt-corrections ok"><b>' + T("correction") + " " + prev.n + ": " + T("youScored") + " " + cor + " / " + n + ".</b></div>";
    var lines = qs.map(function (qu, i) { return st.answers[i] === qu.answer ? null : (T("qOf") + " " + (i + 1) + " \u2014 " + T("theAnswerIs") + ": " + inline(qu.options[qu.answer]) + ". " + (qu.fix ? inline(qu.fix) : "")); }).filter(Boolean);
    return '<div class="tt-corrections"><b>' + T("correction") + " " + prev.n + ": " + T("youScored") + " " + cor + " / " + n + ".</b><ul class=\"tt-ul\">" + lines.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>";
  }
  function elementStatus(c, i) { var q = TS(c.id).quiz[c.parts[i].id]; return q && q.checked ? "done" : (q && q.answers && Object.keys(q.answers).length ? "prog" : ""); }
  function elDone(c, i) { var q = TS(c.id).quiz[c.parts[i].id]; return !!(q && q.checked); }
  function skillPct(c, sk) {
    var els = sk.elements || []; if (!els.length) return 0;
    return Math.round((100 * els.filter(function (i) { return elDone(c, i); }).length) / els.length);
  }
  function metaRow(icon, label, value) { return '<div class="tt-mrow"><span class="tt-mk">' + icon + '</span><span class="tt-ml">' + esc(label) + '</span><span class="tt-mv">' + value + "</span></div>"; }

  /* -------- About -------- */
  function renderAbout(c) {
    var info = c.info || {}, h = [];
    h.push('<div class="tt-hero"><span class="tt-eyebrow">' + esc(c.code) + " \u00b7 " + T("courseType") + "</span>");
    h.push('<h2 class="tt-courset">' + esc(loc(c.title, lang())) + "</h2>");
    h.push('<p class="tt-lead">' + esc(loc(c.summary, lang())) + "</p>");
    h.push('<div class="pt-meta4"><span>\uD83C\uDF93 ' + esc(loc(c.level, lang())) + '</span><span>\u23F1 ' + esc(loc(c.workload, lang())) + '</span><span>\uD83E\uDDE9 ' + c.parts.length + " " + T("elements") + '</span><span>\u2B50 ' + (info.xp || 0) + " XP</span></div>");
    h.push('<div class="pt-cta"><button type="button" class="pt-btn" data-ttview="learn">' + T("beginStudy") + " \u203a</button></div></div>");
    h.push('<section class="tt-sec"><h3 class="tt-cardh">' + T("mainInfo") + "</h3>");
    h.push('<div class="tt-card"><span class="tt-flab">' + T("description") + '</span><p class="tt-p">' + inline(loc(c.description, lang())) + "</p></div>");
    if (info.skills && info.skills.length) {
      h.push('<div class="tt-card"><span class="tt-flab">' + T("generalSkills") + "</span>");
      info.skills.forEach(function (sk) {
        h.push('<div class="tt-skill"><span class="tt-skilln">' + esc(loc(sk.name, lang())) + '</span><span class="tt-skillx">+' + sk.xp + '</span><span class="tt-skillbar"><i style="width:' + skillPct(c, sk) + '%"></i></span></div>');
      });
      h.push("</div>");
    }
    h.push("</section>");
    if (info.stats && info.stats.length) h.push('<section class="tt-sec"><h3 class="tt-cardh">' + T("statistics") + '</h3><div class="tt-stats">' + info.stats.map(function (st) { return '<div class="tt-stat"><b>' + esc(st.v) + "</b><span>" + inline(st.k) + "</span></div>"; }).join("") + "</div></section>");
    h.push('<section class="tt-sec"><div class="tt-side">' +
      metaRow("\uD83D\uDCD8", T("type"), esc(loc(info.type, lang()) || T("courseType"))) +
      metaRow("\u23F1", T("duration"), esc(loc(c.workload, lang()))) +
      metaRow("\u2B50", T("xp"), String(info.xp || 0)) +
      metaRow("\u2705", T("subscription"), esc(T("noPeriod"))) +
      metaRow("\uD83D\uDD01", T("retries"), "\u221E") +
      metaRow("\uD83C\uDF93", T("level"), esc(loc(c.level, lang()))) +
      "</div></section>");
    return h.join("");
  }

  /* -------- Learn : roadmap -------- */
  function renderRoad(c) {
    var s = TS(c.id), h = [], pj = s.proj && s.proj.submit;
    h.push('<h3 class="tt-cardh">' + T("road") + '</h3>');
    h.push('<p class="tt-aside">' + T("roadSub") + "</p>");
    h.push('<ol class="tt-road">' + c.parts.map(function (p, i) {
      var st = elementStatus(c, i);
      var tag = st === "done" ? '<span class="tt-rdone">\u2713</span>' : (i === 0 && !st ? '<span class="tt-rstart">' + T("startHere") + "</span>" : "");
      return '<li class="tt-ri ' + st + '"><button type="button" class="tt-rbtn" data-ttel="' + i + '"><span class="tt-rn">' + (i + 1) + '</span><span class="tt-rtx"><b>' + inline(p.title) + '</b><span class="tt-rd">' + inline(c.roadmap[i] ? c.roadmap[i].d : "") + "</span></span>" + tag + "</button></li>";
    }).join("") + "</ol>");
    h.push('<ol class="tt-road tt-road-pj"><li class="tt-ri ' + (pj ? "done" : "cap") + '"><button type="button" class="tt-rbtn" data-ttview="project"><span class="tt-rn">\u2691</span><span class="tt-rtx"><b>' + T("capstone") + ": " + inline(c.project.title) + '</b><span class="tt-rd">' + T("projectNodeDesc") + "</span></span>" + (pj ? '<span class="tt-rdone">\u2713</span>' : '<span class="tt-rstart">' + T("tabProject") + "</span>") + "</button></li></ol>");
    h.push('<div class="pt-cta"><button type="button" class="pt-btn" data-ttel="' + (s.el != null ? s.el : 0) + '">' + T("beginStudy") + " \u203a</button></div>");
    return h.join("");
  }

  /* -------- Learn : element -------- */
  function renderElement(c, idx) {
    var s = TS(c.id), p = c.parts[idx], h = [];
    h.push('<button type="button" class="tt-backroad" data-ttlearn="1">\u2190 ' + T("backRoad") + "</button>");
    h.push('<div class="tt-part-head"><span class="tt-partn">' + T("part") + " " + p.n + ' <span class="tt-ofof">/ ' + c.parts.length + '</span></span><h2 class="tt-partt">' + inline(p.title) + "</h2>");
    if (p.goal) h.push('<p class="tt-goal"><b>' + T("yourGoal") + ":</b> " + inline(p.goal) + "</p>");
    h.push("</div>");
    var corr = correctionBanner(c, idx); if (corr) h.push(corr);
    p.sections.forEach(function (sec) {
      h.push('<section class="tt-sec"><h3 class="tt-sech"><span class="tt-secnum">' + esc(sec.num) + "</span>" + inline(sec.title) + "</h3>" + blk(sec.blocks, c) + "</section>");
    });
    if (p.remember && p.remember.length) h.push('<div class="tt-remember"><b>' + T("remember") + '</b><ul class="tt-ul">' + p.remember.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul></div>");
    h.push(renderQuiz(p, s));
    if (idx < c.parts.length - 1) h.push('<div class="pt-cta"><button type="button" class="pt-btn" data-ttel="' + (idx + 1) + '">' + T("continuePart") + ": " + T("part") + " " + c.parts[idx + 1].n + " \u203a</button></div>");
    else h.push('<div class="pt-cta"><button type="button" class="pt-btn" data-ttview="project">' + T("goProject") + " \u203a</button></div>");
    return h.join("");
  }
  function renderLearn(c) { var s = TS(c.id); return s.elOpen ? renderElement(c, s.el != null ? s.el : 0) : renderRoad(c); }

  /* -------- Project (capstone) -------- */
  function renderProject(c) {
    var s = TS(c.id), pj = c.project, st = s.proj = s.proj || { ms: {}, reviews: {}, evidence: "", submit: 0 }, h = [];
    var msDone = pj.milestones.filter(function (_, k) { return st.ms[k]; }).length;
    var evOk = (st.evidence || "").trim().length >= 30;
    var canSubmit = msDone === pj.milestones.length && evOk;
    h.push('<div class="tt-part-head"><span class="tt-partn">' + T("capstone") + '</span><h2 class="tt-partt">' + inline(pj.title) + "</h2></div>");
    h.push('<div class="tt-card tt-git"><span class="tt-flab">' + T("gitProject") + '</span><div class="tt-gitrow"><code class="tt-giturl">' + esc(pj.git) + '</code><button type="button" class="tt-gbtn" data-ttcopy="' + esc(pj.git) + '">' + T("copyLink") + "</button></div>" + (pj.gitNote ? '<p class="tt-cap">' + inline(pj.gitNote) + "</p>" : "") + "</div>");
    h.push('<section class="tt-sec"><h3 class="tt-cardh">' + T("task") + "</h3>" + blk(pj.statement, c) + "</section>");
    if (pj.deliverables) h.push('<section class="tt-sec"><h3 class="tt-cardh">' + T("deliverables") + '</h3><ul class="tt-ul">' + pj.deliverables.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul></section>");
    h.push('<section class="tt-sec"><h3 class="tt-cardh">' + T("milestones") + ' <span class="pt-count">' + msDone + "/" + pj.milestones.length + '</span></h3><ol class="pt-ms">' + pj.milestones.map(function (m, k) {
      var on = st.ms[k];
      return '<li class="pt-msi' + (on ? " on" : "") + '"><label class="pt-msck"><input type="checkbox" data-ttms="' + k + '"' + (on ? " checked" : "") + '><span class="pt-msbox"></span></label><div class="pt-mstx"><b>' + inline(m.t) + '</b><span class="pt-msv">' + inline(m.verify) + "</span></div></li>";
    }).join("") + "</ol></section>");
    if (pj.acceptance) h.push('<section class="tt-sec"><h3 class="tt-cardh">' + T("acceptance") + '</h3><ul class="tt-ul">' + pj.acceptance.map(function (x) { return "<li>" + inline(x) + "</li>"; }).join("") + "</ul></section>");
    if (pj.rubric) h.push('<section class="tt-sec"><h3 class="tt-cardh">' + T("rubric") + '</h3><table class="pt-rubric"><tbody>' + pj.rubric.map(function (r) { return "<tr><td><b>" + inline(r.dim) + '</b><span class="pt-rub-ev">' + inline(r.evidence) + "</span></td><td class=\"pt-rub-w\">" + r.w + "%</td></tr>"; }).join("") + "</tbody></table></section>");
    if (pj.reviews) h.push('<section class="tt-sec"><h3 class="tt-cardh">' + T("reviews") + '</h3><p class="tt-aside">' + T("reviewNote") + '</p><div class="tt-review">' + pj.reviews.map(function (r, k) {
      var on = st.reviews[k];
      return '<label class="tt-rev' + (on ? " on" : "") + '"><input type="checkbox" data-ttrev="' + k + '"' + (on ? " checked" : "") + '><span class="tt-revbox"></span><span>' + inline(r) + "</span></label>";
    }).join("") + "</div></section>");
    h.push('<section class="tt-sec"><h3 class="tt-cardh">' + T("evidence") + '</h3><textarea class="pt-in pt-evidence" data-ttpev placeholder="' + T("evidencePh") + '">' + esc(st.evidence || "") + "</textarea></section>");
    if (st.submit) h.push('<div class="pt-submitted"><b>' + T("submitted") + "</b><span>" + new Date(st.submit).toLocaleString() + "</span></div>");
    h.push('<div class="pt-cta"><button type="button" class="pt-btn" data-ttsubmit="1"' + (canSubmit ? "" : " disabled") + ">" + (st.submit ? T("resubmit") : T("submitProject")) + "</button>" + (!canSubmit ? '<span class="pt-need">' + T("needProj") + "</span>" : "") + "</div>");
    return h.join("");
  }

  function renderCourse(c) {
    var s = TS(c.id), g = tutProgress(c), sp = SPECS[c.spec] || {};
    root.style.setProperty("--pt-accent", ACCENT[c.spec] || "#3a5bd9");
    root.setAttribute("dir", document.documentElement.dir === "rtl" ? "rtl" : "ltr");
    var nav = [["about", T("about")], ["learn", T("learn")], ["project", T("tabProject")]].map(function (v) {
      return '<button type="button" class="pt-navb' + (s.view === v[0] ? " on" : "") + '" data-ttview="' + v[0] + '">' + v[1] + "</button>";
    }).join("");
    var body = s.view === "learn" ? renderLearn(c) : (s.view === "project" ? renderProject(c) : renderAbout(c));
    root.innerHTML = '<div class="pt-top">' +
      '<button type="button" class="pt-back" data-ptclose="1" aria-label="' + T("back") + '"><svg viewBox="0 0 24 24" fill="none"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<div class="pt-headtx"><span class="pt-crumb"><span class="pt-code">' + esc(c.code) + "</span> \u00b7 " + esc(loc(sp.label, lang()) || c.spec) + '</span><b class="pt-htitle">' + esc(loc(c.title, lang())) + '</b></div>' +
      '<span class="pt-ring" style="--p:' + g.pct + '"><i>' + g.pct + "%</i></span>" +
      "</div>" +
      '<nav class="pt-nav">' + nav + "</nav>" +
      '<div class="pt-body" id="pt-body">' + body + "</div>";
  }
  function openCourse(id) { var c = COURSES.filter(function (x) { return x.id === id; })[0]; if (!c) return false; curTut = c; root.hidden = false; document.documentElement.classList.add("pt-lock"); renderCourse(c); root.scrollTop = 0; return true; }
  function closeTut() { root.hidden = true; curTut = null; document.documentElement.classList.remove("pt-lock"); renderLaunch(); }
  function setTutView(v) { if (!curTut) return; var s = TS(curTut.id); s.view = v; if (v === "learn") s.elOpen = false; tpersist(); renderCourse(curTut); root.scrollTop = 0; }
  function openElement(i) { if (!curTut) return; var s = TS(curTut.id); s.view = "learn"; s.el = i; s.elOpen = true; tpersist(); renderCourse(curTut); root.scrollTop = 0; }
  function reCourse() { if (!curTut) return; var sc = root.scrollTop; renderCourse(curTut); root.scrollTop = sc; }
  function onTutClick(e) {
    var t = e.target, el = function (sel) { return t.closest(sel); };
    if (el("[data-ptclose]")) { closeTut(); return; }
    var v = el("[data-ttview]"); if (v) { setTutView(v.dataset.ttview); return; }
    if (el("[data-ttlearn]")) { setTutView("learn"); return; }
    var ep = el("[data-ttel]"); if (ep) { openElement(Number(ep.dataset.ttel)); return; }
    var ob = el("[data-ttq]");
    if (ob) {
      var pp = ob.dataset.ttq.split(":"), pid = pp[0], qi = Number(pp[1]), k = Number(pp[2]);
      var s = TS(curTut.id), st = s.quiz[pid] || (s.quiz[pid] = { answers: {}, checked: false });
      if (st.checked) return; st.answers[qi] = k; tpersist(); reCourse(); return;
    }
    var cb = el("[data-ttcheck]");
    if (cb) {
      var pid2 = cb.dataset.ttcheck, s2 = TS(curTut.id), st2 = s2.quiz[pid2] || (s2.quiz[pid2] = { answers: {} });
      var part = curTut.parts.filter(function (x) { return x.id === pid2; })[0], un = 0;
      part.quiz.questions.forEach(function (qu, i) { if (st2.answers[i] == null) un++; });
      if (un) { toastLite(T("answerAll")); return; }
      st2.checked = true; tpersist(); reCourse(); return;
    }
    var rb = el("[data-ttretry]"); if (rb) { var pid3 = rb.dataset.ttretry, s3 = TS(curTut.id); s3.quiz[pid3] = { answers: {}, checked: false }; tpersist(); reCourse(); return; }
    var cp = el("[data-ttcopy]"); if (cp) { try { navigator.clipboard.writeText(cp.dataset.ttcopy); } catch (_) {} toastLite(T("copied")); return; }
    if (el("[data-ttsubmit]")) { var s4 = TS(curTut.id); s4.proj = s4.proj || {}; s4.proj.submit = Date.now(); tpersist(); reCourse(); return; }
  }
  function onTutInput(e) { if (!curTut) return; var t = e.target; if (t.dataset && t.dataset.ttpev != null) { var s = TS(curTut.id); s.proj = s.proj || {}; s.proj.evidence = t.value; tpersist(); refreshTutSubmit(); } }
  function refreshTutSubmit() {
    if (!curTut) return;
    var s = TS(curTut.id), pj = curTut.project;
    var msDone = pj.milestones.filter(function (_, k) { return s.proj.ms[k]; }).length;
    var ok = msDone === pj.milestones.length && (s.proj.evidence || "").trim().length >= 30;
    var btn = root.querySelector("[data-ttsubmit]"); if (btn) btn.disabled = !ok;
    var need = root.querySelector(".pt-need"); if (need && ok) need.remove();
  }
  function onTutChange(e) {
    if (!curTut) return; var t = e.target, s = TS(curTut.id); s.proj = s.proj || { ms: {}, reviews: {} };
    if (t.dataset.ttms != null) { s.proj.ms[t.dataset.ttms] = t.checked; tpersist(); reCourse(); }
    else if (t.dataset.ttrev != null) { s.proj.reviews[t.dataset.ttrev] = t.checked; tpersist(); var lb = t.closest(".tt-rev"); if (lb) lb.classList.toggle("on", t.checked); }
  }

  /* ----------------------------------------------------------- bootstrap */
  function mount() {
    // launcher inside the Learn pane
    var learn = document.getElementById("edu-learn");
    if (learn && !document.getElementById("pt-launch")) {
      launchEl = document.createElement("div");
      launchEl.id = "pt-launch";
      learn.insertBefore(launchEl, learn.firstChild);
      renderLaunch();
      launchEl.addEventListener("click", function (e) { var b = e.target.closest("[data-ptopen]"); if (b) openPart(b.dataset.ptopen); var c = e.target.closest("[data-ttopen]"); if (c) openCourse(c.dataset.ttopen); });
    }
    // overlay
    if (!document.getElementById("pt-root-overlay")) {
      root = document.createElement("div");
      root.id = "pt-root-overlay";
      root.className = "pt-root";
      root.hidden = true;
      document.body.appendChild(root);
      root.addEventListener("click", onRootClick);
      root.addEventListener("input", onRootInput);
      root.addEventListener("change", onRootChange);
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (cur) closePart(); else if (curTut) closeTut(); } });
    } else { root = document.getElementById("pt-root-overlay"); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
  // re-render chrome on language change
  new MutationObserver(function () { renderLaunch(); if (cur) { var sc = root.scrollTop; renderPart(cur); root.scrollTop = sc; } else if (curTut) { var sc2 = root.scrollTop; renderCourse(curTut); root.scrollTop = sc2; } }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] });

  // public
  window.HelpFyParts = { open: openPart, close: closePart, openCourse: openCourse, progress: function (id) { return BY_ID[id] ? progress(BY_ID[id]) : null; } };
})();
