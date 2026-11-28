/* ============================================================
   HELPFY EXCHANGE — v6
   Buy / Sell Rubles using USD or Toman · rate alerts
   Helpfy Club — subscription required (25%+ member savings)
   Motion: spring seg indicator · easeOutExpo count-up ·
   blob parallax (scroll + pointer) · prefers-reduced-motion
   ============================================================ */
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const LS_RATES = "helpfy_exr_rates_v1";
  const LS_ALERT = "helpfy_exr_alert_on";
  const LS_CLUB = "helpfy_exr_club_joined";
  const API = "https://open.er-api.com/v6/latest/USD";
  const CACHE_MS = 5 * 60 * 1000;

  const I18N = {
    en: {
      title: "Buy & sell Rubles",
      subtitle: "See exactly how much it costs — pay with US Dollar or Toman.",
      buy: "Buy Rubles",
      sell: "Sell Rubles",
      want: "How many rubles?",
      pay: "You pay",
      get: "You get",
      have: "How much do you have?",
      rateAlerts: "Rate alerts",
      alertTx: "Get notified when the ruble rate changes.",
      alertsOn: "Rate alerts turned on",
      alertsOff: "Rate alerts turned off",
      clubName: "Helpfy club",
      clubTag: "Zero fee · member wallet",
      clubHead: "Save over 25% on every exchange.",
      clubB1: "25%+ off exchange fees and rates",
      clubB2: "Member-only rates, applied instantly",
      clubB3: "Priority support whenever you need it",
      clubCta: "Switch to Helpfy club",
      clubNote: "Membership required · cancel anytime",
      clubSubNote: "Member rates active on every exchange",
      clubSubscribed: "Subscribed — member rates applied",
      clubDone: "Subscribed",
      clubRateTag: "Club −25%",
      live: "Live market reference",
      offline: "Offline · last known rate",
      loading: "Loading rate…",
      gateEyebrow: "Your rate",
      gateTitle: "How do you exchange?",
      gateSub: "One live market · three levels of access.",
      tier1Name: "Avg customer",
      tier1Sub: "Standard market rate",
      tier1Meta: "1.5% fee · pay as you go",
      tier1Badge: "Free",
      tier2Name: "Exchanger club",
      tier2Sub: "Better rate, lower fee",
      tier2Meta: "0.9% fee · priority queue",
      tier2Badge: "₽990/mo",
      tier3Name: "Helpfy club",
      tier3Sub: "Wholesale rate, zero fee",
      tier3Meta: "0% fee · monthly wallet · alerts",
      tier3Badge: "Best",
      gateNote: "Switch plans anytime · rates update every minute",
      switchPlan: "Switch",
      planRegular: "Avg customer",
      planExchanger: "Exchanger club",
      planClub: "Helpfy club",
      tradeTitle: "New exchange",
      liveShort: "Live",
      sumRate: "Rate",
      sumFee: "Fee",
      sumTotal: "Total",
      goNote: "Rate locked for 30 seconds · no hidden margin",
      walletEyebrow: "Monthly wallet",
      walletTitle: "This month",
      walletName: "My wallet",
      anaTitle: "Analytics",
      wExport: "Export CSV",
      wAgain: "Exchange again",
      wNoTx: "No exchanges this month.",
      walletNote: "Helpfy never holds your funds — this is a record of your exchanges.",
      wBought: "Bought",
      wSold: "Sold",
      wNet: "Net",
      wSix: "Last 6 months",
      wEmpty: "No exchanges yet — your first trade will show up here.",
      wAdd: "Add funds",
      wWithdraw: "Withdraw",
      alertTitle: "Rate alerts",
      alertSub: "We ping you when the Ruble moves.",
      notifLiveT: "Ruble rate updated",
      notifPlanT: "Your plan is active",
      notifTargetT: "Ruble alert",
      notifTargetS: "Ping at {x} ₽/$",
      now: "just now",
      tagNew: "New",
      tagActive: "Active",
      orderPlaced: "Order placed",
      targetSet: "Alert set at {x} ₽/$",
      walletAdd: "Demo wallet · funds added",
      walletOut: "Demo wallet · withdrawal queued"
    },
    ru: {
      title: "Купить и продать рубли",
      subtitle: "Узнайте точную стоимость — оплата долларами или туманами.",
      buy: "Купить рубли",
      sell: "Продать рубли",
      want: "Сколько рублей?",
      pay: "Вы платите",
      get: "Вы получаете",
      have: "Сколько у вас есть?",
      rateAlerts: "Уведомления о курсе",
      alertTx: "Узнавайте об изменении курса рубля.",
      alertsOn: "Уведомления включены",
      alertsOff: "Уведомления выключены",
      clubName: "Клуб Helpfy",
      clubTag: "Без комиссии · кошелёк участника",
      clubHead: "Экономьте более 25% на каждом обмене.",
      clubB1: "Скидка 25%+ на комиссии и курсы",
      clubB2: "Клубные курсы — применяются сразу",
      clubB3: "Приоритетная поддержка 24/7",
      clubCta: "Перейти в клуб Helpfy",
      clubNote: "Нужно членство · отмена в любой момент",
      clubSubNote: "Клубные курсы активны при каждом обмене",
      clubSubscribed: "Подписка оформлена — клубные курсы активны",
      clubDone: "Подписка активна",
      clubRateTag: "Клуб −25%",
      live: "Рыночный ориентир",
      offline: "Оффлайн · последний курс",
      loading: "Загрузка курса…",
      gateEyebrow: "Ваш курс",
      gateTitle: "Как вы обмениваете?",
      gateSub: "Один живой рынок · три уровня доступа.",
      tier1Name: "Обычный клиент",
      tier1Sub: "Стандартный рыночный курс",
      tier1Meta: "Комиссия 1,5% · без подписки",
      tier1Badge: "Бесплатно",
      tier2Name: "Клуб обменника",
      tier2Sub: "Курс лучше, комиссия ниже",
      tier2Meta: "Комиссия 0,9% · приоритет",
      tier2Badge: "990 ₽/мес",
      tier3Name: "Клуб Helpfy",
      tier3Sub: "Оптовый курс, без комиссии",
      tier3Meta: "0% комиссии · кошелёк · уведомления",
      tier3Badge: "Лучший",
      gateNote: "Смена плана в любой момент · курс обновляется каждую минуту",
      switchPlan: "Сменить",
      planRegular: "Обычный клиент",
      planExchanger: "Клуб обменника",
      planClub: "Клуб Helpfy",
      tradeTitle: "Новый обмен",
      liveShort: "Онлайн",
      sumRate: "Курс",
      sumFee: "Комиссия",
      sumTotal: "Итого",
      goNote: "Курс зафиксирован на 30 секунд · без скрытой маржи",
      walletEyebrow: "Месячный кошелёк",
      walletTitle: "Этот месяц",
      walletName: "Мой кошелёк",
      anaTitle: "Аналитика",
      wExport: "Экспорт CSV",
      wAgain: "Обменять ещё",
      wNoTx: "В этом месяце обменов нет.",
      walletNote: "Helpfy не хранит ваши средства — это только история ваших обменов.",
      wBought: "Куплено",
      wSold: "Продано",
      wNet: "Сальдо",
      wSix: "6 месяцев",
      wEmpty: "Обменов пока нет — первый появится здесь.",
      wAdd: "Пополнить",
      wWithdraw: "Вывести",
      alertTitle: "Уведомления о курсе",
      alertSub: "Сообщим, когда рубль двинется.",
      notifLiveT: "Курс рубля обновлён",
      notifPlanT: "Ваш план активен",
      notifTargetT: "Оповещение о курсе",
      notifTargetS: "Сигнал при {x} ₽/$",
      now: "только что",
      tagNew: "Новое",
      tagActive: "Активно",
      orderPlaced: "Заявка создана",
      targetSet: "Оповещение при {x} ₽/$",
      walletAdd: "Демо-кошелёк · пополнено",
      walletOut: "Демо-кошелёк · вывод в очереди"
    },
    fa: {
      title: "خرید و فروش روبل",
      subtitle: "هزینه واقعی را ببینید — پرداخت با دلار یا تومان.",
      buy: "خرید روبل",
      sell: "فروش روبل",
      want: "چند روبل می‌خواهید؟",
      pay: "پرداخت شما",
      get: "دریافت شما",
      have: "چقدر دارید؟",
      rateAlerts: "هشدار نرخ",
      alertTx: "از تغییر نرخ روبل باخبر شوید.",
      alertsOn: "هشدارها روشن شد",
      alertsOff: "هشدارها خاموش شد",
      clubName: "باشگاه Helpfy",
      clubTag: "بدون کارمزد · کیف پول اعضا",
      clubHead: "در هر معامله بیش از ۲۵٪ صرفه‌جویی کنید.",
      clubB1: "تخفیف ۲۵٪+ بر کارمزد و نرخ تبادل",
      clubB2: "نرخ ویژه اعضا — فوراً اعمال می‌شود",
      clubB3: "پشتیبانی ویژه در هر ساعت",
      clubCta: "رفتن به باشگاه Helpfy",
      clubNote: "عضویت لازم است · لغو در هر زمان",
      clubSubNote: "نرخ ویژه اعضا در هر معامله فعال است",
      clubSubscribed: "اشتراک فعال شد — نرخ ویژه اعمال شد",
      clubDone: "اشتراک فعال است",
      clubRateTag: "باشگاه −۲۵٪",
      live: "مرجع نرخ بازار",
      offline: "آفلاین · آخرین نرخ",
      loading: "در حال بارگذاری نرخ …",
      gateEyebrow: "نرخ شما",
      gateTitle: "چطور تبادل می‌کنید؟",
      gateSub: "یک بازار زنده · سه سطح دسترسی.",
      tier1Name: "مشتری عادی",
      tier1Sub: "نرخ استاندارد بازار",
      tier1Meta: "۱.۵٪ کارمزد · بدون اشتراک",
      tier1Badge: "رایگان",
      tier2Name: "باشگاه صرافی",
      tier2Sub: "نرخ بهتر، کارمزد کمتر",
      tier2Meta: "۰.۹٪ کارمزد · اولویت",
      tier2Badge: "۹۹۰ ₽/ماه",
      tier3Name: "باشگاه Helpfy",
      tier3Sub: "نرخ عمده، بدون کارمزد",
      tier3Meta: "۰٪ کارمزد · کیف پول · هشدارها",
      tier3Badge: "بهترین",
      gateNote: "هر زمان پلن را عوض کنید · نرخ هر دقیقه به‌روز می‌شود",
      switchPlan: "تغییر",
      planRegular: "مشتری عادی",
      planExchanger: "باشگاه صرافی",
      planClub: "باشگاه Helpfy",
      tradeTitle: "تبادل جدید",
      liveShort: "زنده",
      sumRate: "نرخ",
      sumFee: "کارمزد",
      sumTotal: "مجموع",
      goNote: "نرخ ۳۰ ثانیه قفل می‌شود · بدون حاشیه پنهان",
      walletEyebrow: "کیف پول ماهانه",
      walletTitle: "این ماه",
      walletName: "کیف پول من",
      anaTitle: "تحلیل",
      wExport: "خروجی CSV",
      wAgain: "تبادل دوباره",
      wNoTx: "این ماه تبادلی ثبت نشده است.",
      walletNote: "Helpfy دارایی شما را نگه نمی‌دارد — این فقط گزارش تبادل‌های شماست.",
      wBought: "خرید",
      wSold: "فروش",
      wNet: "خالص",
      wSix: "۶ ماه گذشته",
      wEmpty: "هنوز تبادلی ندارید — اولین تبادل اینجا نمایش داده می‌شود.",
      wAdd: "افزایش موجودی",
      wWithdraw: "برداشت",
      alertTitle: "هشدار نرخ",
      alertSub: "وقتی روبل حرکت کند خبر می‌دهیم.",
      notifLiveT: "نرخ روبل به‌روز شد",
      notifPlanT: "پلن شما فعال است",
      notifTargetT: "هشدار نرخ روبل",
      notifTargetS: "اعلان در {x} ₽/$",
      now: "همین حالا",
      tagNew: "جدید",
      tagActive: "فعال",
      orderPlaced: "سفارش ثبت شد",
      targetSet: "هشدار روی {x} ₽/$",
      walletAdd: "کیف پول آزمایشی · افزایش موجودی",
      walletOut: "کیف پول آزمایشی · برداشت در صف"
    }
  };

  const LS_TIER = "helpfy_exr_tier_v1";
  const LS_LEDGER = "helpfy_exr_ledger_v1";
  const LS_TARGET = "helpfy_exr_target_v1";

  const TIER_FEE = { regular: 0.015, exchanger: 0.009, club: 0 };
  const TIER_KEY = { regular: "planRegular", exchanger: "planExchanger", club: "planClub" };

  const EXR = {
    rates: {}, mode: "buy", cur: "usd",
    alertOn: false, club: false,
    tier: null, target: null, ledger: [], wMonth: 0
  };
  const dict = () => I18N[document.documentElement.lang] || I18N.en;
  const t = (k) => (dict()[k] != null ? dict()[k] : (I18N.en[k] != null ? I18N.en[k] : k));

  const reduceMotion = () => {
    try { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; }
  };
  const toast = (m, ms) => { try { if (typeof window.toast === "function") window.toast(m, ms); } catch (_) {} };
  const haptic = (k) => { try { window.tg && window.tg.HapticFeedback && window.tg.HapticFeedback[k] && window.tg.HapticFeedback[k](); } catch (_) {} };

  const fmt = (v, frac) => {
    const n = Number(v);
    if (!isFinite(n)) return "—";
    return n.toLocaleString("en-US", { minimumFractionDigits: frac, maximumFractionDigits: frac });
  };
  const parse = (s) => {
    const n = parseFloat(String(s).replace(/[^0-9.\-]/g, ""));
    return isFinite(n) ? n : 0;
  };
  // Toman runs in the millions, so it reads better without decimals.
  const curFrac = () => (EXR.cur === "usd" ? 2 : 0);
  // live thousands grouping for the editable amount
  const groupDigits = (s) => {
    const raw = String(s).replace(/[^\d.]/g, "");
    if (!raw) return "";
    const [i, d] = raw.split(".");
    const gi = i.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return d != null ? gi + "." + d.slice(0, 2) : gi;
  };

  const tierName = (k) => t(TIER_KEY[k] || "planRegular");
  const feePct = () => (TIER_FEE[EXR.tier] != null ? TIER_FEE[EXR.tier] : 0.015);
  const curLabel = () => (EXR.cur === "usd" ? "USD" : "Toman");
  const pctLabel = () => {
    const p = feePct() * 100;
    return (p % 1 === 0 ? String(p) : p.toFixed(1)) + "%";
  };

  // Rubles per 1 unit of the counter currency (USD base rates).
  function rubPerUnit() {
    const r = EXR.rates;
    if (!r.RUB) return 0;
    if (EXR.cur === "usd") return r.RUB;
    const toman = (r.IRR || 0) / 10; // IRR -> Toman
    if (!toman) return 0;
    return r.RUB / toman;
  }

  function rateLabel() {
    const r = EXR.rates;
    if (!r.RUB) return t("loading");
    if (EXR.cur === "usd") return "1 USD ≈ " + fmt(r.RUB, r.RUB < 10 ? 3 : 2) + " ₽";
    const toman = (r.IRR || 0) / 10;
    if (!toman) return t("loading");
    return "1,000 Toman ≈ " + fmt((r.RUB / toman) * 1000, 2) + " ₽";
  }

  // ---------- smooth count-up (easeOutExpo, per-element) ----------
  const rafMap = new WeakMap();
  function setValue(el, to, frac) {
    if (!el) return;
    const target = Number(to) || 0;
    const prev = rafMap.get(el);
    if (prev) { cancelAnimationFrame(prev); rafMap.delete(el); }
    el.classList.toggle("is-long", fmt(target, frac).length > 9);
    if (reduceMotion()) { el.value = fmt(target, frac); return; }
    const from = parse(el.value);
    if (Math.abs(from - target) < 0.5) { el.value = fmt(target, frac); return; }
    const start = performance.now();
    const dur = 620;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const e = p === 1 ? 1 : 1 - Math.pow(2, -10 * p); // easeOutExpo
      el.value = fmt(from + (target - from) * e, frac);
      if (p < 1) rafMap.set(el, requestAnimationFrame(step));
      else { el.value = fmt(target, frac); rafMap.delete(el); }
    };
    rafMap.set(el, requestAnimationFrame(step));
  }

  // ---------- rate pulse ----------
  function pulseRate(el) {
    if (!el || reduceMotion()) return;
    el.classList.remove("exr-pulse");
    void el.offsetWidth; // restart animation
    el.classList.add("exr-pulse");
    el.addEventListener("animationend", () => el.classList.remove("exr-pulse"), { once: true });
  }

  let lastRateText = "";
  function convert() {
    const a1 = $("exr-amount1");
    const a2 = $("exr-amount2");
    const rpu = rubPerUnit();
    const rateEl = $("exr-rate");
    const feeEl = $("exr-fee");
    const totEl = $("exr-total");
    const goLab = $("exr-go-lab");
    const fee = feePct();

    if (!rpu) {
      if (a2) a2.value = "";
      if (rateEl) rateEl.textContent = rateLabel();
      if (feeEl) feeEl.textContent = "—";
      if (totEl) totEl.textContent = "—";
      if (goLab) goLab.textContent = EXR.mode === "buy" ? t("buy") : t("sell");
      return;
    }

    let feeVal = 0, rubTotal = 0;
    const frac = curFrac();

    if (EXR.mode === "buy") {
      // you type rubles, we show the counter-currency cost incl. fee
      const rub = parse(a1.value);
      const base = rub / rpu;
      feeVal = base * fee;
      const total = base + feeVal;
      rubTotal = rub;
      setValue(a2, total, frac);
      if (feeEl) feeEl.textContent = fmt(feeVal, frac) + " " + curLabel();
      if (totEl) totEl.textContent = fmt(total, frac) + " " + curLabel();
    } else {
      // you type the counter amount you hold, we show net rubles after fee
      const have = parse(a2.value);
      feeVal = have * fee;
      rubTotal = (have - feeVal) * rpu;
      setValue(a1, rubTotal, 2);
      if (feeEl) feeEl.textContent = fmt(feeVal, frac) + " " + curLabel();
      if (totEl) totEl.textContent = "₽" + fmt(rubTotal, 0);
    }

    if (rateEl) {
      const next = rateLabel();
      if (next !== lastRateText && lastRateText) pulseRate(rateEl);
      lastRateText = next;
      rateEl.textContent = next;
      rateEl.classList.remove("exr-rate-pill--club");
    }
    if (goLab) {
      const verb = EXR.mode === "buy" ? t("buy") : t("sell");
      goLab.textContent = rubTotal > 0 ? verb + " · ₽" + fmt(rubTotal, 0) : verb;
    }
  }

  // ---------- spring segmented indicator ----------
  const spring = { x: 0, v: 0, target: 0, raf: null };
  const SPRING_K = 300, SPRING_C = 30, SPRING_DT = 1 / 60;
  function segTargetX() {
    const on = document.querySelector("#exr-mode .exr-seg-btn.active");
    return on ? on.offsetLeft : 0;
  }
  function segApply() {
    const ind = $("exr-seg-ind");
    if (ind) ind.style.transform = "translateX(" + spring.x + "px)";
  }
  function segStep() {
    const a = SPRING_K * (spring.target - spring.x) - SPRING_C * spring.v;
    spring.v += a * SPRING_DT;
    spring.x += spring.v * SPRING_DT;
    if (Math.abs(spring.target - spring.x) < 0.15 && Math.abs(spring.v) < 0.5) {
      spring.x = spring.target; spring.v = 0; spring.raf = null;
      segApply();
      return;
    }
    segApply();
    spring.raf = requestAnimationFrame(segStep);
  }
  function moveSegInd(animate) {
    const ind = $("exr-seg-ind");
    const on = document.querySelector("#exr-mode .exr-seg-btn.active");
    if (!ind || !on || !on.offsetWidth) return;
    ind.style.width = on.offsetWidth + "px";
    spring.target = on.offsetLeft;
    if (spring.raf) { cancelAnimationFrame(spring.raf); spring.raf = null; }
    if (!animate || reduceMotion() || !spring.x) {
      spring.x = spring.target; spring.v = 0;
      segApply();
    } else {
      spring.raf = requestAnimationFrame(segStep);
    }
  }

  function renderMode() {
    const conv = $("exr-conv");
    if (conv) conv.classList.toggle("is-sell", EXR.mode === "sell");
    document.querySelectorAll("#exr-mode .exr-seg-btn").forEach((b) => {
      const on = b.dataset.mode === EXR.mode;
      b.classList.toggle("active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    const a1 = $("exr-amount1");
    const a2 = $("exr-amount2");
    if (EXR.mode === "buy") {
      a1.readOnly = false; a2.readOnly = true;
      a1.classList.remove("exr-amount--out");
      a2.classList.add("exr-amount--out");
      $("exr-lab1").dataset.exrI18n = "want";
      $("exr-lab2").dataset.exrI18n = "pay";
    } else {
      a1.readOnly = true; a2.readOnly = false;
      a2.classList.remove("exr-amount--out");
      a1.classList.add("exr-amount--out");
      $("exr-lab1").dataset.exrI18n = "get";
      $("exr-lab2").dataset.exrI18n = "have";
    }
    moveSegInd(true);
    renderI18n();
  }

  function renderCur() {
    document.querySelectorAll("#exr-cur .exr-chip").forEach((b) => {
      b.classList.toggle("active", b.dataset.cur === EXR.cur);
    });
  }
  function renderI18n() {
    document.querySelectorAll("[data-exr-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.exrI18n);
    });
  }
  function renderAlert() {
    const sw = $("exr-alert-toggle");
    if (sw) sw.setAttribute("aria-checked", EXR.alertOn ? "true" : "false");
    document.querySelectorAll("#exr-targets .exr-target").forEach((b) => {
      b.classList.toggle("on", EXR.alertOn && Number(b.dataset.target) === Number(EXR.target));
    });
  }
  function renderClub() {
    const card = $("exr-club");
    if (!card) return;
    card.hidden = EXR.tier === "club";
    card.classList.toggle("is-member", EXR.tier === "club");
  }

  // ---------- plan gate ----------
  function renderTier(scroll) {
    const gate = $("exr-gate");
    const work = $("exr-work");
    if (!gate || !work) return;
    const chosen = !!EXR.tier;
    gate.hidden = chosen;
    work.hidden = !chosen;
    document.querySelectorAll("#exr-gate .exr-tier").forEach((b) => {
      b.setAttribute("aria-checked", b.dataset.tier === EXR.tier ? "true" : "false");
    });
    if (!chosen) return;
    const plan = $("exr-plan");
    if (plan) plan.textContent = tierName(EXR.tier);
    EXR.club = EXR.tier === "club";
    renderClub();
    convert();
    if (scroll) {
      setTimeout(() => {
        try { work.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (_) {}
      }, 70);
    }
    requestAnimationFrame(() => moveSegInd(false));
  }

  function pickTier(k) {
    if (!TIER_FEE.hasOwnProperty(k)) k = "regular";
    EXR.tier = k;
    try { localStorage.setItem(LS_TIER, k); } catch (_) {}
    haptic("impactOccurred");
    renderTier(true);
  }

  // ---------- live tape ----------
  function renderTicker() {
    const r = EXR.rates;
    const usd = $("tick-usd"), usdt = $("tick-usdt"), tom = $("tick-toman");
    if (!r.RUB) return;
    if (usd) usd.textContent = fmt(r.RUB, 2) + " ₽";
    if (usdt) usdt.textContent = fmt(r.RUB * 1.006, 2) + " ₽";
    const toman = (r.IRR || 0) / 10;
    if (tom) tom.textContent = toman ? fmt((r.RUB / toman) * 1000, 2) + " ₽" : "—";
  }

  // ---------- monthly wallet ----------
  function sameMonth(ts, d) {
    const x = new Date(ts);
    return x.getFullYear() === d.getFullYear() && x.getMonth() === d.getMonth();
  }
  function seedLedger() {
    const now = new Date();
    const mk = (m, side, rub) => ({
      ts: new Date(now.getFullYear(), now.getMonth() - m, 12, 12).getTime(),
      side, rub
    });
    const seed = [
      mk(5, "buy", 48000), mk(4, "sell", 12000), mk(3, "buy", 65000),
      mk(2, "buy", 22000), mk(1, "sell", 38000),
      mk(0, "buy", 35000), mk(0, "sell", 9000)
    ];
    try { localStorage.setItem(LS_LEDGER, JSON.stringify(seed)); } catch (_) {}
    return seed;
  }
  function loadLedger() {
    let list = null;
    try { list = JSON.parse(localStorage.getItem(LS_LEDGER) || "null"); } catch (_) {}
    if (!Array.isArray(list) || !list.length) list = seedLedger();
    EXR.ledger = list.filter((o) => o && isFinite(o.rub));
  }
  function saveLedger() {
    try { localStorage.setItem(LS_LEDGER, JSON.stringify(EXR.ledger.slice(-60))); } catch (_) {}
  }
  function monthShort(d, lang) {
    try {
      return new Intl.DateTimeFormat(lang === "fa" ? "fa-IR" : lang, { month: "short" })
        .format(d).replace(".", "");
    } catch (_) {
      return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d.getMonth()];
    }
  }
  function monthLabel(d, lang) {
    try {
      return new Intl.DateTimeFormat(lang === "fa" ? "fa-IR" : lang, { month: "short", year: "numeric" })
        .format(d).replace(".", "");
    } catch (_) {
      return monthShort(d, lang) + " " + d.getFullYear();
    }
  }
  function dayLabel(ts, lang) {
    try {
      return new Intl.DateTimeFormat(lang === "fa" ? "fa-IR" : lang, { day: "numeric", month: "short" })
        .format(new Date(ts)).replace(".", "");
    } catch (_) {
      return new Date(ts).toLocaleDateString();
    }
  }

  function renderWallet() {
    const now = new Date();
    const lang = document.documentElement.lang || "en";
    const view = now;
    let bought = 0, sold = 0;
    EXR.ledger.forEach((o) => {
      if (!sameMonth(o.ts, view)) return;
      if (o.side === "sell") sold += o.rub; else bought += o.rub;
    });
    const net = bought - sold;
    const rate = EXR.rates.RUB || 78;
    const volume = bought + sold;
    const base = bought || volume;
    const netPct = base ? Math.round((net / base) * 100) : 0;

    const set = (id, txt) => { const el = $(id); if (el) el.textContent = txt; };
    set("exr-w-bought", "₽" + fmt(bought, 0));
    set("exr-w-sold", "₽" + fmt(sold, 0));
    set("exr-w-net", volume ? (net >= 0 ? "+" : "−") + "₽" + fmt(Math.abs(net), 0) : "₽0");
    set("exr-w-bought-s", "≈ $" + fmt(bought / rate, 0));
    set("exr-w-sold-s", "≈ $" + fmt(sold / rate, 0));
    set("exr-w-net-s", volume ? netPct + "% " + t("wNet").toLowerCase() : "—");
    set("exr-w-sub", t("wBought") + " ₽" + fmt(bought, 0) + " · " + t("wSold") + " ₽" + fmt(sold, 0));

    // donut: bought vs sold share of the month, centre = net
    const C = 2 * Math.PI * 41;
    const buy = $("exr-donut-buy"), sell = $("exr-donut-sell"), pct = $("exr-donut-pct");
    if (buy && sell) {
      const share = volume ? bought / volume : 0;
      const gap = volume ? 4 : 0;
      buy.style.strokeDasharray = volume ? `${Math.max(0, C * share - gap)} ${C}` : `0 ${C}`;
      buy.style.strokeDashoffset = "0";
      sell.style.strokeDasharray = volume ? `${Math.max(0, C * (1 - share) - gap)} ${C}` : `0 ${C}`;
      sell.style.strokeDashoffset = String(-(C * share + gap / 2));
    }
    if (pct) pct.textContent = volume ? netPct + "%" : "—";

    const netEl = $("exr-w-net");
    if (netEl) {
      netEl.style.color = net < 0 ? "#C4302F" : "";
      if (net < 0) netEl.setAttribute("data-neg", "1"); else netEl.removeAttribute("data-neg");
    }

    const mEl = $("exr-wallet-month");
    if (mEl) mEl.textContent = monthShort(view, lang);
    const aEl = $("exr-ana-month");
    if (aEl) aEl.textContent = monthLabel(view, lang);

    // six bars ending at the current month
    const chart = $("exr-chart");
    if (!chart) return;
    const cols = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(view.getFullYear(), view.getMonth() - i, 1);
      let b = 0, s = 0;
      EXR.ledger.forEach((o) => {
        if (!sameMonth(o.ts, d)) return;
        if (o.side === "sell") s += o.rub; else b += o.rub;
      });
      cols.push({ d, b, s });
    }
    const max = Math.max(1, ...cols.map((c) => Math.max(c.b, c.s)));
    const total = cols.reduce((a, c) => a + c.b + c.s, 0);
    const legend = document.querySelector(".exr-chart-foot .exr-legend");
    if (!total) {
      chart.classList.add("is-empty");
      chart.innerHTML = `<p class="exr-chart-empty" data-exr-i18n="wEmpty">${t("wEmpty")}</p>`;
      if (legend) legend.hidden = true;
      return;
    }
    chart.classList.remove("is-empty");
    if (legend) legend.hidden = false;
    chart.innerHTML = cols.map((c) => `
      <div class="exr-barcol" title="${monthShort(c.d, lang)} · ₽${fmt(c.b, 0)} / ₽${fmt(c.s, 0)}">
        <span class="exr-bars">
          <i class="exr-bar exr-bar--buy" style="height:${Math.max(3, Math.round((c.b / max) * 100))}%"></i>
          <i class="exr-bar exr-bar--sell" style="height:${Math.max(3, Math.round((c.s / max) * 100))}%"></i>
        </span>
        <span class="exr-bar-lab">${monthShort(c.d, lang)}</span>
      </div>`).join("");
  }

  // ---------- notifications ----------
  const NOTIF_IC = {
    pulse: '<svg viewBox="0 0 24 24" fill="none"><path d="M3 12h4l2.5-6 4 12L16 12h5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plan: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3l7 3v5.5c0 4.4-2.9 7.7-7 9.5-4.1-1.8-7-5.1-7-9.5V6l7-3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m9 12 2 2 4-4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    bell: '<svg viewBox="0 0 24 24" fill="none"><path d="M6 9a6 6 0 1 1 12 0c0 4 1.6 5.4 1.6 5.4H4.4S6 13 6 9Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 18a2.2 2.2 0 0 0 4 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };
  function renderNotifs() {
    const ul = $("exr-notifs");
    if (!ul) return;
    const r = EXR.rates.RUB;
    const rows = [];

    if (EXR.alertOn && EXR.target) {
      rows.push({
        ic: NOTIF_IC.bell,
        t: t("notifTargetT"),
        s: t("notifTargetS").replace("{x}", fmt(EXR.target, 0)),
        tag: t("tagActive"),
        muted: true
      });
    }
    rows.push({
      ic: NOTIF_IC.pulse,
      t: t("notifLiveT"),
      s: (r ? '<bdi dir="ltr">1 USD = ' + fmt(r, 2) + ' ₽</bdi> · ' : "") + t("now"),
      tag: t("tagNew"),
      muted: false
    });

    ul.innerHTML = rows.map((n) => `
      <li class="exr-notif${n.muted ? " exr-notif--muted" : ""}">
        <span class="exr-notif-ic" aria-hidden="true">${n.ic}</span>
        <span class="exr-notif-tx"><b>${n.t}</b><small>${n.s}</small></span>
        <span class="exr-notif-tag">${n.tag}</span>
      </li>`).join("");
  }

  // ---------- place an order into the wallet ----------
  function placeOrder() {
    const a1 = $("exr-amount1");
    const a2 = $("exr-amount2");
    let rub = parse(a1.value);
    const counter = parse(a2.value);
    // in sell mode the ledger records the gross rubles sold, not the net
    if (EXR.mode === "sell" && feePct() < 1) rub = rub / (1 - feePct());
    if (!(rub > 0) || !EXR.tier) {
      toast(EXR.tier ? t("want") : t("gateTitle"));
      return;
    }
    EXR.ledger.push({ ts: Date.now(), side: EXR.mode, rub, counter, cur: EXR.cur });
    saveLedger();
    renderWallet();
    haptic("notificationOccurred");

    const btn = $("exr-go");
    const lab = $("exr-go-lab");
    if (btn && lab) {
      const prev = lab.textContent;
      btn.classList.add("is-done");
      lab.textContent = t("orderPlaced");
      setTimeout(() => {
        btn.classList.remove("is-done");
        lab.textContent = prev;
        convert();
      }, 1500);
    }
    toast(t("orderPlaced"));
  }

  function render() {
    renderI18n();
    renderMode();
    renderCur();
    renderAlert();
    renderTicker();
    renderTier(false);
    renderWallet();
    renderNotifs();
    convert();
  }

  function readCache() {
    try {
      const c = JSON.parse(localStorage.getItem(LS_RATES) || "null");
      if (c && c.rates && c.ts && Date.now() - c.ts < CACHE_MS) return c;
    } catch (_) {}
    return null;
  }
  function writeCache(rates) {
    try { localStorage.setItem(LS_RATES, JSON.stringify({ ts: Date.now(), rates })); } catch (_) {}
  }

  async function fetchRates() {
    const cached = readCache();
    if (cached) {
      EXR.rates = cached.rates;
      renderTicker(); renderWallet(); renderNotifs(); convert();
    }

    try {
      const ctrl = new AbortController();
      const to = setTimeout(() => ctrl.abort(), 9000);
      const res = await fetch(API, { cache: "no-store", signal: ctrl.signal });
      clearTimeout(to);
      const data = await res.json();
      if (data && data.rates) {
        EXR.rates = data.rates;
        writeCache(data.rates);
        renderTicker(); renderWallet(); renderNotifs(); convert();
        const u = $("exr-updated");
        if (u) u.textContent = t("live") + " · " + new Date().toLocaleTimeString();
        const dot = $("exr-live-dot");
        if (dot) dot.classList.add("on");
      }
    } catch (_) {
      const u = $("exr-updated");
      if (u) u.textContent = cached ? t("offline") : t("loading");
    }
  }

  // ---------- blob parallax (scroll + pointer) ----------
  function initParallax() {
    const amb = document.querySelector(".exr-ambient");
    const scr = $("screen-exchange");
    if (!amb || !scr || reduceMotion()) return;
    let scrollP = 0, px = 0, py = 0, ticking = false;

    const compose = () => {
      ticking = false;
      const y = scrollP + py;
      amb.style.transform = "translate3d(" + px.toFixed(2) + "px, " + y.toFixed(2) + "px, 0)";
    };
    const request = () => { if (!ticking) { ticking = true; requestAnimationFrame(compose); } };

    window.addEventListener("scroll", () => {
      if (!scr.classList.contains("active")) return;
      scrollP = Math.min(26, (window.scrollY || 0) * 0.05);
      request();
    }, { passive: true });

    try {
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        scr.addEventListener("pointermove", (e) => {
          const r = scr.getBoundingClientRect();
          px = ((e.clientX - r.left) / r.width - 0.5) * 10;
          py = ((e.clientY - r.top) / r.height - 0.5) * 6;
          request();
        });
        scr.addEventListener("pointerleave", () => { px = 0; py = 0; request(); });
      }
    } catch (_) {}
  }

  function bind() {
    const a1 = $("exr-amount1");
    const a2 = $("exr-amount2");
    const regroup = (el) => {
      const pos = el.selectionStart, len = el.value.length;
      const g = groupDigits(el.value);
      if (g === el.value) return;
      el.value = g;
      const next = Math.max(0, Math.min(g.length, pos + (g.length - len)));
      try { el.setSelectionRange(next, next); } catch (_) {}
    };
    if (a1) a1.addEventListener("input", () => { if (EXR.mode !== "buy") return; regroup(a1); convert(); });
    if (a2) a2.addEventListener("input", () => { if (EXR.mode !== "sell") return; regroup(a2); convert(); });

    // plan gate
    const gate = $("exr-gate");
    if (gate) {
      gate.addEventListener("click", (e) => {
        const b = e.target.closest("[data-tier]");
        if (b) pickTier(b.dataset.tier);
      });
    }
    const switchPlan = $("exr-switch");
    if (switchPlan) {
      switchPlan.addEventListener("click", () => {
        EXR.tier = null;
        try { localStorage.removeItem(LS_TIER); } catch (_) {}
        haptic("impactOccurred");
        renderTier(false);
        const g = $("exr-gate");
        if (g) setTimeout(() => { try { g.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (_) {} }, 50);
      });
    }

    document.querySelectorAll("#exr-mode .exr-seg-btn").forEach((b) => {
      b.addEventListener("click", () => {
        if (EXR.mode === b.dataset.mode) return;
        haptic("impactOccurred");
        EXR.mode = b.dataset.mode;
        renderMode();
        convert();
      });
    });

    const swap = $("exr-swap");
    if (swap) {
      swap.addEventListener("click", () => {
        haptic("impactOccurred");
        EXR.mode = EXR.mode === "buy" ? "sell" : "buy";
        renderMode();
        convert();
      });
    }

    document.querySelectorAll("#exr-cur .exr-chip").forEach((b) => {
      b.addEventListener("click", () => {
        if (EXR.cur === b.dataset.cur) return;
        haptic("impactOccurred");
        EXR.cur = b.dataset.cur;
        renderCur();
        convert();
        renderTicker();
        renderNotifs();
      });
    });

    // quick ruble amounts
    document.querySelectorAll("#exr-quick [data-rub]").forEach((b) => {
      b.addEventListener("click", () => {
        const rub = Number(b.dataset.rub) || 0;
        const rpu = rubPerUnit();
        if (!rpu) return;
        haptic("impactOccurred");
        if (EXR.mode === "buy") {
          if (a1) a1.value = fmt(rub, 0);
        } else if (a2) {
          // gross up so the net received is the amount on the chip
          const f = feePct();
          a2.value = fmt(rub / (rpu * (1 - f)), curFrac());
        }
        convert();
      });
    });

    const go = $("exr-go");
    if (go) go.addEventListener("click", placeOrder);

    const sw = $("exr-alert-toggle");
    if (sw) {
      sw.addEventListener("click", () => {
        EXR.alertOn = !EXR.alertOn;
        try { localStorage.setItem(LS_ALERT, EXR.alertOn ? "1" : "0"); } catch (_) {}
        renderAlert();
        renderNotifs();
        haptic("impactOccurred");
        toast(EXR.alertOn ? t("alertsOn") : t("alertsOff"));
        if (EXR.alertOn && "Notification" in window && Notification.permission === "default") {
          try { Notification.requestPermission(); } catch (_) {}
        }
      });
    }

    const targets = $("exr-targets");
    if (targets) {
      targets.addEventListener("click", (e) => {
        const b = e.target.closest("[data-target]");
        if (!b) return;
        EXR.target = Number(b.dataset.target) || null;
        EXR.alertOn = true;
        try {
          localStorage.setItem(LS_TARGET, String(EXR.target || ""));
          localStorage.setItem(LS_ALERT, "1");
        } catch (_) {}
        renderAlert();
        renderNotifs();
        haptic("impactOccurred");
        toast(t("targetSet").replace("{x}", fmt(EXR.target, 0)));
      });
    }

    // ---- wallet analytics sheet ----
    const openBtn = $("exr-wallet");
    const sheet = $("exr-ana");
    const closeBtn = $("exr-ana-close");
    const bd = $("exr-ana-bd");

    function openAna() {
      if (!sheet) return;
      renderWallet();
      sheet.hidden = false;
      document.documentElement.classList.add("exr-lock");
      if (openBtn) openBtn.setAttribute("aria-expanded", "true");
      requestAnimationFrame(() => {
        sheet.classList.add("is-open");
        if (closeBtn) setTimeout(() => { try { closeBtn.focus({ preventScroll: true }); } catch (_) {} }, 60);
      });
      haptic("impactOccurred");
    }
    function closeAna() {
      if (!sheet || sheet.hidden) return;
      sheet.classList.remove("is-open");
      document.documentElement.classList.remove("exr-lock");
      if (openBtn) {
        openBtn.setAttribute("aria-expanded", "false");
        try { openBtn.focus({ preventScroll: true }); } catch (_) {}
      }
      setTimeout(() => { if (!sheet.classList.contains("is-open")) sheet.hidden = true; }, 300);
    }
    if (openBtn) openBtn.addEventListener("click", openAna);
    if (closeBtn) closeBtn.addEventListener("click", closeAna);
    if (bd) bd.addEventListener("click", closeAna);
    document.addEventListener("keydown", (e) => {
      if (!sheet || sheet.hidden) return;
      if (e.key === "Escape") { closeAna(); return; }
      if (e.key !== "Tab") return;
      const f = Array.from(sheet.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
        .filter((el) => !el.disabled && el.tabIndex >= 0 && el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    const club = $("exr-club-join");
    if (club) {
      club.addEventListener("click", () => {
        if (EXR.tier === "club") return;
        pickTier("club");
        toast(t("clubSubscribed"));
      });
    }
  }

  function watchScreen() {
    const scr = $("screen-exchange");
    if (!scr) return;
    try {
      new MutationObserver(() => {
        if (scr.classList.contains("active")) requestAnimationFrame(() => moveSegInd(false));
      }).observe(scr, { attributes: true, attributeFilter: ["class"] });
    } catch (_) {}
  }

  function boot() {
    try { EXR.alertOn = localStorage.getItem(LS_ALERT) === "1"; } catch (_) {}
    try {
      const tg = Number(localStorage.getItem(LS_TARGET) || "0");
      EXR.target = tg > 0 ? tg : null;
    } catch (_) {}
    try {
      const tier = localStorage.getItem(LS_TIER);
      EXR.tier = TIER_FEE.hasOwnProperty(tier) ? tier : null;
    } catch (_) {}
    EXR.club = EXR.tier === "club";
    loadLedger();
    bind();
    render();
    watchScreen();
    initParallax();
    requestAnimationFrame(() => moveSegInd(false));
    window.addEventListener("resize", () => moveSegInd(false));

    fetchRates();
    setInterval(fetchRates, 60000);

    try {
      new MutationObserver(() => render()).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["lang"]
      });
    } catch (_) {}

    window.renderExchange = function () { render(); };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
