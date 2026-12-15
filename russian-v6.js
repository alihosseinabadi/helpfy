/* ==========================================================================
   HELPFY — RUSSIAN PRACTICE V6
   --------------------------------------------------------------------------
   A dating-style practice flow inside the Courses tab. The old course catalog
   stays in the DOM (hidden) so no existing JS hook breaks, but the user only
   sees: build a card -> find a level-matched partner -> like -> prep note ->
   guided chat. Everything is local; no backend, no payments, no secrets.
   ========================================================================== */
(function () {
  "use strict";

  const root = document.getElementById("ru6-root");
  if (!root) return;

  const KEY = "helpfy_ru6";
  const LV = ["A1", "A2", "B1", "B2"];
  const GOALS = ["travel", "work", "study", "friends"];
  const TOPICS = ["intro", "cafe", "metro", "flat", "work", "weekend"];
  const E = (fn) => (typeof fn === "function" ? fn : (s) => String(s == null ? "" : s));
  const esc = E(window.escHtml);

  /* ---------- tiny bilingual helper: ru / translit / english ---------- */
  function w(ru, tr, en) { return { ru, tr, en }; }

  /* ---------- UI strings ---------- */
  const T = {
    en: {
      kicker: "Russian · practice", title: "Speak Russian.",
      sub: "Find a partner at your level, get a prep note, then talk.", tab: "Practice",
      homeTitle: "Russianfy", homeSub: "Speak with a partner, not a textbook.",
      myCard: "Your practice card", edit: "Edit", build: "Build my card",
      level: "Level", goal: "Why you're learning", topics: "Talk about",
      chooseLevel: "Your level", chooseGoal: "Why are you learning Russian?",
      chooseTopics: "Pick topics you want to talk about", saveCard: "Save my card",
      cardHint: "We match by level first, then goal and topics.",
      lv0: "Just starting", lv1: "Simple talks", lv2: "Keep a chat going", lv3: "Confident",
      gTravel: "Travel", gWork: "Work", gStudy: "Study", gFriends: "Friends",
      tIntro: "Introductions", tCafe: "At the café", tMetro: "Metro",
      tFlat: "Home", tWork: "Work", tWeekend: "Weekend",
      deck: "Tonight's partners", deckSub: "Near your level",
      sample: "Sample partners for the beta — live matching arrives with the app.",
      wants: "Wants to talk about", voice: "Voice line", pass: "Pass", like: "Like",
      match: "It's mutual!", matchSub: "You and {n} are matched to practise Russian.",
      start: "Start talking", later: "Keep looking", matches: "Your matches",
      noMatches: "Like a partner to see them here.", emptyDeck: "That's everyone for now",
      again: "See partners again", near: "near your level",
      prep: "Before you speak", topicToday: "Today's topic", grammar: "Grammar today",
      words: "Words today", phrase: "Phrase of the day", drill: "Quick drill",
      reveal: "Show answer", startChat: "Start the conversation", openChat: "Open chat",
      back: "Back", send: "Send", typeRu: "Write in Russian…",
      hint: "Tap a phrase", tipLatin: "Try Russian — tap a phrase below.",
      tipShort: "A little longer — use one of today's words.",
      wrap: "Nicely done", wrapSub: "You practised", nextTopic: "Next topic",
      saved: "Saved on this device", practice: "practice", speaking: "Speaking now",
      tutSub: "Ask about Russian grammar, words and phrases.", tutPh: "Ask about Russian…",
      listen: "Listen", dictate: "Speak", dictating: "Listening…"
    },
    ru: {
      kicker: "Русский · практика", title: "Говори по-русски.",
      sub: "Найди партнёра по уровню, прочитай заметку и начни разговор.", tab: "Практика",
      homeTitle: "Russianfy", homeSub: "Разговор с партнёром, а не учебник.",
      myCard: "Твоя карточка", edit: "Изменить", build: "Создать карточку",
      level: "Уровень", goal: "Зачем учишь", topics: "Темы",
      chooseLevel: "Твой уровень", chooseGoal: "Зачем ты учишь русский?",
      chooseTopics: "Выбери темы для разговора", saveCard: "Сохранить карточку",
      cardHint: "Сначала подбираем по уровню, потом по цели и темам.",
      lv0: "Начинаю", lv1: "Простые разговоры", lv2: "Поддерживаю диалог", lv3: "Уверенно",
      gTravel: "Путешествия", gWork: "Работа", gStudy: "Учёба", gFriends: "Общение",
      tIntro: "Знакомство", tCafe: "В кафе", tMetro: "Метро",
      tFlat: "Дом", tWork: "Работа", tWeekend: "Выходные",
      deck: "Партнёры на сегодня", deckSub: "По твоему уровню",
      sample: "Демо-партнёры для беты — живой подбор появится вместе с приложением.",
      wants: "Хочет поговорить о", voice: "Голосовая фраза", pass: "Пропустить", like: "Нравится",
      match: "Взаимно!", matchSub: "Ты и {n} собрались практиковать русский.",
      start: "Начать разговор", later: "Смотреть дальше", matches: "Твои пары",
      noMatches: "Нажми «Нравится» — пара появится здесь.", emptyDeck: "Пока все просмотрены",
      again: "Показать снова", near: "по уровню",
      prep: "Перед разговором", topicToday: "Тема дня", grammar: "Грамматика дня",
      words: "Слова дня", phrase: "Фраза дня", drill: "Быстрое задание",
      reveal: "Показать ответ", startChat: "Начать диалог", openChat: "Открыть чат",
      back: "Назад", send: "Отправить", typeRu: "Напиши по-русски…",
      hint: "Нажми фразу", tipLatin: "Попробуй по-русски — нажми фразу ниже.",
      tipShort: "Чуть длиннее — используй слово из заметки.",
      wrap: "Отлично", wrapSub: "Ты потренировал", nextTopic: "Другая тема",
      saved: "Сохранено на устройстве", practice: "практика", speaking: "Разговор",
      tutSub: "Спроси о грамматике, словах и фразах.", tutPh: "Спроси о русском…",
      listen: "Послушать", dictate: "Говорить", dictating: "Слушаю…"
    },
    fa: {
      kicker: "روسی · تمرین", title: "روسی حرف بزن.",
      sub: "همسطح خودت را پیدا کن، یادداشت بخوان، سپس صحبت کن.", tab: "تمرین",
      homeTitle: "Russianfy", homeSub: "گفتگو با همدم، نه کتاب درسی.",
      myCard: "کارت تمرین تو", edit: "ویرایش", build: "ساخت کارت",
      level: "سطح", goal: "هدف از یادگیری", topics: "موضوعات",
      chooseLevel: "سطح تو", chooseGoal: "چرا روسی میآموزی؟",
      chooseTopics: "موضوعاتی را که میخواهی دربارهاش صحبت کنی انتخاب کن", saveCard: "ذخیره کارت",
      cardHint: "اول بر اساس سطح، سپس هدف و موضوعات همخوانی میکنیم.",
      lv0: "تازه شروع", lv1: "گفتگوهای ساده", lv2: "ادامه مکالمه", lv3: "با اطمینان",
      gTravel: "سفر", gWork: "کار", gStudy: "تحصیل", gFriends: "دوستی",
      tIntro: "آشنایی", tCafe: "در کافه", tMetro: "مترو",
      tFlat: "خانه", tWork: "کار", tWeekend: "آخر هفته",
      deck: "همراهان امروز", deckSub: "همسطح تو",
      sample: "همراهان نمونه برای بتا — همخوانی واقعی با انتشار برنامه میآید.",
      wants: "دوست دارد درباره", voice: "جمله صوتی", pass: "رد", like: "پسند",
      match: "دوطرفه!", matchSub: "تو و {n} قرار است روسی تمرین کنید.",
      start: "شروع گفتگو", later: "ادامه جستجو", matches: "همخوانیهای تو",
      noMatches: "روی پسند بزن تا اینجا نمایان شوند.", emptyDeck: "فعلاً تمام شد",
      again: "دوباره نمایش بده", near: "همسطح",
      prep: "پیش از صحبت", topicToday: "موضوع امروز", grammar: "دستور امروز",
      words: "واژههای امروز", phrase: "جمله امروز", drill: "تمرین کوتاه",
      reveal: "نمایش پاسخ", startChat: "شروع مکالمه", openChat: "باز کردن چت",
      back: "بازگشت", send: "ارسال", typeRu: "به روسی بنویس…",
      hint: "روی جمله بزن", tipLatin: "به روسی تلاش کن — جملهای از پایین انتخاب کن.",
      tipShort: "کمی طولانیتر — از واژههای امروز استفاده کن.",
      wrap: "خوب شد", wrapSub: "تمرین کردی", nextTopic: "موضوع بعدی",
      saved: "روی دستگاه ذخیره شد", practice: "تمرین", speaking: "در حال صحبت",
      tutSub: "درباره دستور، واژهها و جملهها بپرس.", tutPh: "درباره روسی بپرس…",
      listen: "گوش دهید", dictate: "صحبت کنید", dictating: "در حال گوش دادن…"
    }
  };

  const TOPIC_NAMES = {
    intro: { en: "Introductions", ru: "Знакомство", fa: "آشنایی" },
    cafe: { en: "At the café", ru: "В кафе", fa: "در کافه" },
    metro: { en: "Metro", ru: "Метро", fa: "مترو" },
    flat: { en: "Home", ru: "Дом", fa: "خانه" },
    work: { en: "Work", ru: "Работа", fa: "کار" },
    weekend: { en: "Weekend", ru: "Выходные", fa: "آخر هفته" }
  };

  /* ---------- lesson packs: grammar, words, phrase, drill, dialogue ---------- */
  const PACKS = {
    intro: {
      gram: w("Привет — друзьям, Здравствуйте — вежливо. Меня зовут… — меня зовут Анна.", "Privet — friends, Zdravstvuyte — formal. Menya zovut… — my name is…", "Privet is for friends, Zdravstvuyte is formal. Меня зовут = my name is."),
      words: [w("привет", "privet", "hi"), w("меня зовут", "menya zovut", "my name is"), w("как дела?", "kak dela?", "how are you?"), w("из", "iz", "from"), w("очень приятно", "ochen priyatno", "nice to meet you")],
      phrase: w("Меня зовут Анна. Очень приятно!", "Menya zovut Anna. Ochen priyatno!", "My name is Anna. Nice to meet you!"),
      drill: { q: w("Как сказать «Меня зовут Маша»?", "How do you say 'My name is Masha'?", "How do you say 'My name is Masha'?"), a: w("Меня зовут Маша.", "Menya zovut Masha.", "My name is Masha.") },
      stages: [
        { ask: w("Привет! Меня зовут Лена. Как тебя зовут?", "Privet! Menya zovut Lena. Kak tebya zovut?", "Hi! My name is Lena. What's your name?"), key: ["зовут", "меня", "я ", "имя"], reply: w("Очень приятно! Откуда ты?", "Ochen priyatno! Ot-kuda ty?", "Nice to meet you! Where are you from?"), say: w("Меня зовут Анна.", "Menya zovut Anna.", "My name is Anna.") },
        { ask: w("Откуда ты?", "Ot-kuda ty?", "Where are you from?"), key: ["из", "я из", "иран", "росси", "москв"], reply: w("Классно! Ты здесь учишься?", "Klassno! Ty zdes uchishsya?", "Cool! Do you study here?"), say: w("Я из Ирана.", "Ya iz Irana.", "I am from Iran.") },
        { ask: w("Чем ты занимаешься?", "Chem ty zanimaeshsya?", "What do you do?"), key: ["работаю", "учусь", "студент", "учиться"], reply: w("Интересно! Давай практиковаться вместе.", "Interesno! Davay praktikovat'sya vmeste.", "Interesting! Let's practise together."), say: w("Я учусь.", "Ya uchus.", "I study.") }
      ]
    },
    cafe: {
      gram: w("Я хочу + существительное: я хочу кофе. «Пожалуйста» — вежливо. «Сколько стоит?» — вопрос о цене.", "Ya khochu + noun: ya khochu kofe. Pozhaluysta is polite. Skolko stoit? asks the price.", "Я хочу + noun = I want… Add пожалуйста to be polite. Сколько стоит? asks the price."),
      words: [w("кофе", "kofe", "coffee"), w("чай", "chay", "tea"), w("пожалуйста", "pozhaluysta", "please"), w("сколько стоит?", "skolko stoit?", "how much?"), w("счёт", "schyot", "the bill")],
      phrase: w("Я хочу чай, пожалуйста.", "Ya khochu chay, pozhaluysta.", "I want tea, please."),
      drill: { q: w("Спроси цену: «Сколько…?»", "Ask the price: 'Skolko…?'", "Ask the price in Russian."), a: w("Сколько стоит?", "Skolko stoit?", "How much is it?") },
      stages: [
        { ask: w("Здравствуйте! Что вы хотите?", "Zdravstvuyte! Chto vy khotite?", "Hello! What would you like?"), key: ["хочу", "кофе", "чай", "мне"], reply: w("Хорошо. С сахаром?", "Khorosho. S sakharom?", "Good. With sugar?"), say: w("Я хочу кофе, пожалуйста.", "Ya khochu kofe, pozhaluysta.", "I want coffee, please.") },
        { ask: w("С сахаром или без?", "S sakharom ili bez?", "With sugar or without?"), key: ["сахар", "без", "да", "нет", "пожалуйста"], reply: w("Понял! Ещё что-нибудь?", "Ponyal! Eshcho chto-nibud?", "Got it! Anything else?"), say: w("Без сахара, пожалуйста.", "Bez sakhara, pozhaluysta.", "Without sugar, please.") },
        { ask: w("Сколько стоит ваш кофе?", "Skolko stoit vash kofe?", "How much is your coffee?"), key: ["стоит", "рубл", "сто", "двести"], reply: w("Сто рублей. Приятного аппетита!", "Sto rubley. Priyatnogo apetita!", "One hundred rubles. Enjoy!"), say: w("Сто рублей?", "Sto rubley?", "One hundred rubles?") }
      ]
    },
    metro: {
      gram: w("«Где находится…?» — где что-то находится. «Прямо / налево / направо» — направления.", "Gde nakhoditsya…? asks where something is. Pryamo / nalevo / napravo are directions.", "Где находится…? = where is…? Прямо / налево / направо = straight / left / right."),
      words: [w("метро", "metro", "metro"), w("станция", "stantsiya", "station"), w("где", "gde", "where"), w("налево", "nalevo", "left"), w("прямо", "pryamo", "straight")],
      phrase: w("Где находится станция метро?", "Gde nakhoditsya stantsiya metro?", "Where is the metro station?"),
      drill: { q: w("Как спросить «Где метро»?", "How do you ask 'Where is the metro'?", "How do you ask 'Where is the metro'?"), a: w("Где метро?", "Gde metro?", "Where is the metro?") },
      stages: [
        { ask: w("Извините, где ближайшая станция метро?", "Izvinite, gde blizhayshaya stantsiya metro?", "Excuse me, where is the nearest metro station?"), key: ["метро", "станц", "где", "прямо", "налев"], reply: w("Спасибо! Идите прямо.", "Spasibo! Idite pryamo.", "Thanks! Go straight."), say: w("Метро прямо?", "Metro pryamo?", "Is the metro straight ahead?") },
        { ask: w("Какой поезд идёт в центр?", "Kakoy poezd idyot v tsentr?", "Which train goes to the centre?"), key: ["поезд", "центр", "лини", "зелён"], reply: w("Зелёная линия. Садитесь сюда.", "Zelyonaya liniya. Sadites' syuda.", "The green line. Get in here."), say: w("Зелёная линия, спасибо.", "Zelyonaya liniya, spasibo.", "The green line, thank you.") },
        { ask: w("Здесь выход?", "Zdes vykhod?", "Is this the exit?"), key: ["выход", "да", "нет", "здесь"], reply: w("Да, следующая остановка. Удачи!", "Da, sleduyushchaya ostanovka. Udachi!", "Yes, next stop. Good luck!"), say: w("Да, спасибо.", "Da, spasibo.", "Yes, thank you.") }
      ]
    },
    flat: {
      gram: w("«Я живу в…» — где ты живёшь. «Мне нравится…» — что тебе нравится. «Сколько комнат?» — вопрос о квартире.", "Ya zhivu v… says where you live. Mne nravitsya… says what you like. Skolko komnat? asks about rooms.", "Я живу в… = I live in… Мне нравится… = I like… Сколько комнат? = how many rooms?"),
      words: [w("квартира", "kvartira", "flat"), w("комната", "komnata", "room"), w("живу", "zhivu", "I live"), w("аренда", "arenda", "rent"), w("нравится", "nravitsya", "I like")],
      phrase: w("Мне нравится эта квартира.", "Mne nravitsya eta kvartira.", "I like this flat."),
      drill: { q: w("Скажи «Мне нравится комната».", "Say 'I like the room'.", "Say 'I like the room' in Russian."), a: w("Мне нравится комната.", "Mne nravitsya komnata.", "I like the room.") },
      stages: [
        { ask: w("Расскажи, где ты живёшь?", "Rasskazhi, gde ty zhivyosh?", "Tell me, where do you live?"), key: ["живу", "квартир", "дом", "город", "в "], reply: w("Классно! Сколько комнат?", "Klassno! Skolko komnat?", "Nice! How many rooms?"), say: w("Я живу в квартире.", "Ya zhivu v kvartire.", "I live in a flat.") },
        { ask: w("Сколько комнат в твоей квартире?", "Skolko komnat v tvoyey kvartire?", "How many rooms are in your flat?"), key: ["одна", "две", "три", "комнат"], reply: w("Неплохо! А какая цена?", "Neplokho! A kakaya tsena?", "Not bad! And what's the price?"), say: w("Две комнаты.", "Dve komnaty.", "Two rooms.") },
        { ask: w("Тебе нравится твоя квартира?", "Tebe nravitsya tvoya kvartira?", "Do you like your flat?"), key: ["нравится", "да", "нет", "люблю"], reply: w("Я тоже люблю свою квартиру. До встречи!", "Ya tozhe lyublyu svoyu kvartiru. Do vstrechi!", "I love my flat too. See you!"), say: w("Да, мне нравится.", "Da, mne nravitsya.", "Yes, I like it.") }
      ]
    },
    work: {
      gram: w("«Я работаю в офисе / с людьми». «Чем ты занимаешься?» — что ты делаешь.", "Ya rabotayu v ofise / s lyudmi. Chem ty zanimaeshsya? asks what you do.", "Я работаю в… = I work in… Чем ты занимаешься? = What do you do?"),
      words: [w("работаю", "rabotayu", "I work"), w("офис", "ofis", "office"), w("команда", "komanda", "team"), w("проект", "proekt", "project"), w("интересно", "interesno", "interesting")],
      phrase: w("Я работаю в команде.", "Ya rabotayu v komande.", "I work in a team."),
      drill: { q: w("Дополни: Я ___ в офисе.", "Complete: Ya ___ v ofise.", "Complete: I ___ in an office."), a: w("Я работаю в офисе.", "Ya rabotayu v ofise.", "I work in an office.") },
      stages: [
        { ask: w("Чем ты занимаешься?", "Chem ty zanimaeshsya?", "What do you do?"), key: ["работаю", "учусь", "проект", "команда"], reply: w("Звучит интересно! Где ты работаешь?", "Zvuchit interesno! Gde ty rabotaesh?", "Sounds interesting! Where do you work?"), say: w("Я работаю в команде.", "Ya rabotayu v komande.", "I work in a team.") },
        { ask: w("Тебе нравится твоя работа?", "Tebe nravitsya tvoya rabota?", "Do you like your work?"), key: ["нравится", "да", "нет", "интересно", "люблю"], reply: w("Понимаю! Расскажи о проекте.", "Ponimayu! Rasskazhi o proekte.", "I see! Tell me about a project."), say: w("Да, мне интересно.", "Da, mne interesno.", "Yes, it's interesting.") },
        { ask: w("Какой у тебя проект сейчас?", "Kakoy u tebya proekt seychas?", "What project are you working on now?"), key: ["проект", "делаю", "работаю", "срок"], reply: w("Круто! Удачи с проектом.", "Kruto! Udachi s proektom.", "Cool! Good luck with the project."), say: w("Я делаю проект.", "Ya delayu proekt.", "I'm doing a project.") }
      ]
    },
    weekend: {
      gram: w("«Я буду + глагол» — план: я буду гулять. «В субботу» — когда. «Давай встретимся!» — приглашение.", "Ya budu + verb is a plan: ya budu gulyat'. V subbotu says when. Davay vstrechtsya! is an invitation.", "Я буду + verb = I will… В субботу = on Saturday. Давай встретимся! = let's meet."),
      words: [w("выходные", "vykhodnye", "weekend"), w("суббота", "subbota", "Saturday"), w("буду", "budu", "I will"), w("встретимся", "vstretsimsya", "let's meet"), w("гулять", "gulyat'", "to walk")],
      phrase: w("Давай встретимся в субботу!", "Davay vstretsimsya v subbotu!", "Let's meet on Saturday!"),
      drill: { q: w("Скажи «Я буду гулять».", "Say 'I will walk'.", "Say 'I will walk' in Russian."), a: w("Я буду гулять.", "Ya budu gulyat'.", "I will walk.") },
      stages: [
        { ask: w("Что ты делаешь в выходные?", "Chto ty delayesh v vykhodnye?", "What do you do on weekends?"), key: ["буду", "гулять", "кино", "дома", "отдыхать"], reply: w("Здорово! Давай встретимся.", "Zdorovo! Davay vstretsimsya.", "Great! Let's meet."), say: w("Я буду гулять.", "Ya budu gulyat'.", "I will walk.") },
        { ask: w("Когда тебе удобно встретиться?", "Kogda tebe udobno vstrettsya?", "When is it convenient to meet?"), key: ["суббот", "воскресень", "завтра", "вечер"], reply: w("Договорились! Где встретимся?", "Dogovorilis'! Gde vstretsimsya?", "Agreed! Where shall we meet?"), say: w("В субботу вечером.", "V subbotu vecherom.", "On Saturday evening.") },
        { ask: w("Где встретимся?", "Gde vstretsimsya?", "Where shall we meet?"), key: ["кафе", "парк", "метро", "центр"], reply: w("Отлично! До субботы.", "Otlichno! Do subboty.", "Perfect! See you Saturday."), say: w("В кафе у метро.", "V kafe u metro.", "At the café by the metro.") }
      ]
    }
  };

  /* ---------- practice partners (sample profiles for the beta) ---------- */
  const PARTNERS = [
    { id: "p1", name: "Lena", city: { en: "Moscow", ru: "Москва", fa: "مسکو" }, lv: 1, goal: "friends", topics: ["intro", "cafe"], tone: "rose", shape: 1, line: w("Привет! Давай познакомимся.", "Privet! Davay poznakomimsya.", "Hi! Let's get to know each other.") },
    { id: "p2", name: "Timur", city: { en: "Kazan", ru: "Казань", fa: "قازان" }, lv: 2, goal: "work", topics: ["work", "metro"], tone: "ocean", shape: 0, line: w("Я работаю в IT. А ты?", "Ya rabotayu v IT. A ty?", "I work in IT. And you?") },
    { id: "p3", name: "Sofia", city: { en: "St Petersburg", ru: "Санкт-Петербург", fa: "سنپترزبورگ" }, lv: 0, goal: "study", topics: ["intro", "metro"], tone: "lilac", shape: 2, line: w("Я учусь в университете.", "Ya uchus v universitete.", "I study at university.") },
    { id: "p4", name: "Artyom", city: { en: "Sochi", ru: "Сочи", fa: "سوچی" }, lv: 3, goal: "travel", topics: ["weekend", "cafe"], tone: "sage", shape: 3, line: w("Я люблю путешествовать. Ты?", "Ya lyublyu puteshestvovat'. Ty?", "I love travelling. You?") },
    { id: "p5", name: "Mira", city: { en: "Moscow", ru: "Москва", fa: "مسکو" }, lv: 1, goal: "work", topics: ["flat", "work"], tone: "clay", shape: 2, line: w("Я снимаю квартиру рядом с метро.", "Ya snimayu kvartiry ryadom s metro.", "I rent a flat near the metro.") },
    { id: "p6", name: "Daniil", city: { en: "Novosibirsk", ru: "Новосибирск", fa: "نووسیبیرسک" }, lv: 2, goal: "friends", topics: ["weekend", "intro"], tone: "sand", shape: 0, line: w("В выходные я гуляю в парке.", "V vykhodnye ya gulyayu v parke.", "On weekends I walk in the park.") },
    { id: "p7", name: "Nina", city: { en: "Yekaterinburg", ru: "Екатеринбург", fa: "یکاترینبورگ" }, lv: 0, goal: "study", topics: ["cafe", "intro"], tone: "slate", shape: 1, line: w("Здравствуйте! Я хочу чай.", "Zdravstvuyte! Ya khochu chay.", "Hello! I want tea.") },
    { id: "p8", name: "Kirill", city: { en: "Moscow", ru: "Москва", fa: "مسکو" }, lv: 3, goal: "work", topics: ["flat", "metro"], tone: "stone", shape: 3, line: w("Давай обсудим город и работу.", "Davay obsudim gorod i rabotu.", "Let's talk about the city and work.") }
  ];

  /* ---------- state ---------- */
  const fresh = () => ({ done: false, level: 1, goal: "friends", topics: ["intro", "cafe"], idx: 0, passed: [], likes: {}, matches: {}, chats: {} });
  let S = fresh();
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch (_) {}
  S.matches = S.matches || {};
  let lang = (document.documentElement.lang || "en").slice(0, 2);
  if (!T[lang]) lang = "en";
  let view = S.done ? "feed" : "setup";   // setup | feed | prep | chat
  let chatId = null;
  let overlay = null;         // {type:'match', id}
  let revealed = false;

  /* speech: listen to Russian, and dictate a reply. Both are optional —
     if the WebView has no speech engine, the buttons simply do not appear. */
  const TTS = typeof window.speechSynthesis === "object" && typeof window.SpeechSynthesisUtterance === "function";
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  let rec = null, dictating = false;
  const speakerIcon = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 9.5h3.5L13 5v14l-4.5-4.5H5v-5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  const micIcon = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" stroke-width="1.8"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  function speak(text) {
    if (!TTS || !text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new window.SpeechSynthesisUtterance(text);
      u.lang = "ru-RU"; u.rate = .92; u.pitch = 1;
      window.speechSynthesis.speak(u);
    } catch (_) {}
  }
  function dictate() {
    if (!SR) return;
    if (dictating) { if (rec) { try { rec.stop(); } catch (_) {} } return; }
    try {
      rec = new SR();
      rec.lang = "ru-RU"; rec.continuous = false; rec.interimResults = false;
      rec.onresult = (e) => {
        const txt = e.results && e.results[0] && e.results[0][0] ? e.results[0][0].transcript : "";
        const input = document.getElementById("ru6-in");
        if (input && txt) { input.value = txt; input.focus(); }
      };
      rec.onend = () => { dictating = false; const b = root.querySelector('[data-ru6="dictate"]'); if (b) { b.classList.remove("on"); b.setAttribute("aria-label", t("dictate")); } };
      rec.onerror = () => { dictating = false; const b = root.querySelector('[data-ru6="dictate"]'); if (b) b.classList.remove("on"); };
      dictating = true;
      const b = root.querySelector('[data-ru6="dictate"]');
      if (b) { b.classList.add("on"); b.setAttribute("aria-label", t("dictating")); }
      rec.start();
    } catch (_) { dictating = false; }
  }

  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} }
  function t(k, vars) {
    let s = (T[lang] || T.en)[k] || T.en[k] || k;
    if (vars) Object.keys(vars).forEach((x) => { s = s.split("{" + x + "}").join(vars[x]); });
    return s;
  }
  function loc(x) { return (x && (x[lang] || x.en)) || ""; }
  function lvName(i) { return t("lv" + i); }
  function goalName(g) { return t("g" + g.charAt(0).toUpperCase() + g.slice(1)); }
  function topicName(k) { return loc(TOPIC_NAMES[k]) || k; }
  function showTr() { return lang !== "ru"; }
  function av(name, tone, shape, cls) {
    if (typeof window.stickerAvatar !== "function") return `<span class="ru6-av ${cls||""}"></span>`;
    return window.stickerAvatar(name, cls || "", { tone: tone || "graphite", shape: Number.isInteger(shape) ? shape : 0 });
  }
  function escv(v) { return esc(v); }

  /* ---------- ranking ---------- */
  function ranked() {
    const li = LV.indexOf(S.level) < 0 ? 1 : Number(S.level);
    return PARTNERS.map((p) => {
      const d = Math.abs(p.lv - li);
      let sc = d === 0 ? 3 : d === 1 ? 1 : -3;
      if (p.goal === S.goal) sc += 2;
      p.topics.forEach((x) => { if (S.topics.indexOf(x) >= 0) sc += 1; });
      return { p, sc };
    }).filter((x) => x.sc > -3).sort((a, b) => b.sc - a.sc || a.p.name.localeCompare(b.p.name)).map((x) => x.p);
  }
  function partner(id) { return PARTNERS.filter((x) => x.id === id)[0]; }

  /* ---------- chrome (hero, tab, home card) ---------- */
  function paintChrome() {
    const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    set("ru6-hero-kicker", t("kicker"));
    set("ru6-hero-title", t("title"));
    set("ru6-hero-sub", t("sub"));
    set("ru6-tab-learn", t("tab"));
    const tab = document.querySelector('[data-i18n="tabEdu"]');
    if (tab) { tab.removeAttribute("data-i18n"); tab.textContent = "Russian"; }
    const ht = document.querySelector('[data-i18n="eduTitle"]');
    if (ht) { ht.removeAttribute("data-i18n"); ht.textContent = t("homeTitle"); }
    const hs = document.querySelector('[data-i18n="eduSub"]');
    if (hs) { hs.removeAttribute("data-i18n"); hs.textContent = t("homeSub"); }
    const ts = document.querySelector('[data-i18n="tutSub"]');
    if (ts) { ts.removeAttribute("data-i18n"); ts.textContent = t("tutSub"); }
    const tp = document.querySelector('[data-i18n-ph="tutPh"]');
    if (tp) { tp.removeAttribute("data-i18n-ph"); tp.placeholder = t("tutPh"); }
  }

  /* ---------- shared bits ---------- */
  function chipRow(items, chosen, attr, cls) {
    return items.map(([k, label]) => `<button type="button" class="ru6-chip${chosen.indexOf(k) >= 0 ? " on" : ""}" ${attr}="${escv(k)}" aria-pressed="${chosen.indexOf(k) >= 0}">${escv(label)}</button>`).join("");
  }
  function badge(txt) { return `<span class="ru6-badge">${escv(txt)}</span>`; }
  function topicChips(list) { return list.map((k) => `<span class="ru6-tchip">${escv(topicName(k))}</span>`).join(""); }

  /* ---------- setup card ---------- */
  function setupView() {
    const levelOpts = LV.map((l, i) => [i, l + " · " + lvName(i)]);
    const goalOpts = GOALS.map((g) => [g, goalName(g)]);
    const topicOpts = TOPICS.map((k) => [k, topicName(k)]);
    return `<div class="ru6-card ru6-setup">
      <div class="ru6-sec-h"><b>${escv(t("build"))}</b><span class="ru6-silver" aria-hidden="true">H</span></div>
      <p class="ru6-lead">${escv(t("cardHint"))}</p>
      <div class="ru6-fld"><span class="ru6-lab">${escv(t("chooseLevel"))}</span>
        <div class="ru6-chips">${levelOpts.map(([i, l]) => `<button type="button" class="ru6-chip${Number(S.level) === i ? " on" : ""}" data-ru6-level="${i}" aria-pressed="${Number(S.level) === i}">${escv(l)}</button>`).join("")}</div>
      </div>
      <div class="ru6-fld"><span class="ru6-lab">${escv(t("chooseGoal"))}</span>
        <div class="ru6-chips">${chipRow(goalOpts, [S.goal], "data-ru6-goal", "goal")}</div>
      </div>
      <div class="ru6-fld"><span class="ru6-lab">${escv(t("chooseTopics"))}</span>
        <div class="ru6-chips">${chipRow(topicOpts, S.topics, "data-ru6-topic", "topic")}</div>
      </div>
      <button type="button" class="ru6-cta" data-ru6="save-card">${escv(t("saveCard"))}</button>
      <p class="ru6-note">${escv(t("saved"))}</p>
    </div>`;
  }

  /* ---------- my card strip ---------- */
  function myCard() {
    return `<div class="ru6-my">
      <span class="ru6-my-av">${av("me", "lilac", 2, "stk-me")}</span>
      <span class="ru6-my-tx"><b>${escv(t("myCard"))}</b><i>${escv(LV[Number(S.level)] + " · " + goalName(S.goal) + " · " + S.topics.slice(0, 2).map(topicName).join(", "))}</i></span>
      <button type="button" class="ru6-edit" data-ru6="edit-card">${escv(t("edit"))}</button>
    </div>`;
  }

  /* ---------- deck ---------- */
  function deckView() {
    const list = ranked();
    const shown = list.filter((p) => S.passed.indexOf(p.id) < 0 && !S.likes[p.id]);
    const p = shown[S.idx % Math.max(1, shown.length)];
    const my = myCard();
    let card;
    if (!p) {
      card = `<div class="ru6-card ru6-empty"><span class="ru6-empty-mark" aria-hidden="true">H</span>
        <b>${escv(t("emptyDeck"))}</b><button type="button" class="ru6-cta" data-ru6="again">${escv(t("again"))}</button></div>`;
    } else {
      const city = loc(p.city);
      const ltxt = LV[p.lv] + " · " + lvName(p.lv);
      card = `<div class="ru6-deck" data-pid="${p.id}">
        <div class="ru6-deck-stack" aria-hidden="true"></div>
        <div class="ru6-card ru6-person">
          <div class="ru6-person-top">
            <span class="ru6-person-av">${av(p.name, p.tone, p.shape, "stk-p")}</span>
            <span class="ru6-person-id"><b>${escv(p.name)}</b><i>${escv(city)}</i><span class="ru6-pills">${badge(ltxt)}${badge(goalName(p.goal))}</span></span>
          </div>
          <div class="ru6-person-body">
            <span class="ru6-lab">${escv(t("wants"))}</span>
            <div class="ru6-topicrow">${topicChips(p.topics)}</div>
            <span class="ru6-lab ru6-lab2">${escv(t("voice"))}</span>
            <div class="ru6-voice"><span class="ru6-voice-ic" aria-hidden="true">${micIcon}</span><b>${escv(p.line.ru)}</b>${showTr() ? `<i>${escv(p.line.tr)}</i><i>${escv(p.line.en)}</i>` : ""}${TTS ? `<button type="button" class="ru6-speak" data-ru6="speak" data-text="${escv(p.line.ru)}" aria-label="${escv(t("listen"))}">${speakerIcon}</button>` : ""}</div>
          </div>
          <div class="ru6-actions">
            <button type="button" class="ru6-pass" data-ru6="pass" aria-label="${escv(t("pass"))}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
            <button type="button" class="ru6-like" data-ru6="like" aria-label="${escv(t("like"))}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20s-7.5-4.7-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.3-7.5 10-7.5 10Z" fill="currentColor"/></svg></button>
          </div>
        </div>
      </div>`;
    }
    const mates = Object.keys(S.matches).filter((id) => S.matches[id] && partner(id));
    const rail = mates.length ? `<div class="ru6-rail"><span class="ru6-rail-h">${escv(t("matches"))}</span><div class="ru6-rail-row">${mates.map((id) => {
      const q = partner(id);
      return `<button type="button" class="ru6-mate" data-ru6="open" data-id="${id}"><span class="ru6-mate-av">${av(q.name, q.tone, q.shape, "stk-m")}</span><b>${escv(q.name)}</b></button>`;
    }).join("")}</div></div>` : `<p class="ru6-note">${escv(t("noMatches"))}</p>`;
    return `${my}
      <div class="ru6-sec-h ru6-sec-h2"><b>${escv(t("deck"))}</b><span class="ru6-kicker">${escv(t("deckSub"))}</span></div>
      ${card}
      <p class="ru6-note ru6-sample">${escv(t("sample"))}</p>
      ${rail}`;
  }

  /* ---------- prep note ---------- */
  function prepView(chat, pid) {
    const pack = PACKS[chat.topic] || PACKS.intro;
    const words = pack.words.map((x) => `<span class="ru6-word"><b>${escv(x.ru)}</b>${showTr() ? `<i>${escv(x.tr)}</i>` : ""}<em>${escv(x.en)}</em></span>`).join("");
    return `<button type="button" class="ru6-back ru6-back-top" data-ru6="back-chat" aria-label="${escv(t("back"))}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 5-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <div class="ru6-card ru6-prep">
      <div class="ru6-prep-h"><span class="ru6-silver" aria-hidden="true">H</span><b>${escv(t("prep"))}</b></div>
      <div class="ru6-prep-topic"><span class="ru6-lab">${escv(t("topicToday"))}</span><b>${escv(topicName(chat.topic))}</b>
        <div class="ru6-chips ru6-chips-sm">${TOPICS.map((k) => `<button type="button" class="ru6-chip${k === chat.topic ? " on" : ""}" data-ru6="topic" data-topic="${k}">${escv(topicName(k))}</button>`).join("")}</div>
      </div>
      <div class="ru6-prep-blk"><span class="ru6-lab">${escv(t("grammar"))}</span><p>${escv(pack.gram.ru)}</p>${showTr() ? `<i>${escv(pack.gram.tr)}</i>` : ""}<em>${escv(pack.gram.en)}</em></div>
      <div class="ru6-prep-blk"><span class="ru6-lab">${escv(t("words"))}</span><div class="ru6-words">${words}</div></div>
      <div class="ru6-prep-blk"><span class="ru6-lab">${escv(t("phrase"))}</span><b class="ru6-phrase">${escv(pack.phrase.ru)}</b>${showTr() ? `<i>${escv(pack.phrase.tr)}</i>` : ""}<em>${escv(pack.phrase.en)}</em>${TTS ? `<button type="button" class="ru6-speak ru6-speak-inline" data-ru6="speak" data-text="${escv(pack.phrase.ru)}" aria-label="${escv(t("listen"))}">${speakerIcon}</button>` : ""}</div>
      <div class="ru6-prep-blk"><span class="ru6-lab">${escv(t("drill"))}</span><p>${escv(pack.drill.q.ru)}</p><em>${escv(pack.drill.q.en)}</em>
        ${revealed ? `<div class="ru6-ans"><b>${escv(pack.drill.a.ru)}</b>${showTr() ? `<i>${escv(pack.drill.a.tr)}</i>` : ""}<em>${escv(pack.drill.a.en)}</em></div>` : `<button type="button" class="ru6-reveal" data-ru6="reveal">${escv(t("reveal"))}</button>`}
      </div>
      <button type="button" class="ru6-cta" data-ru6="begin">${escv(t("startChat"))}</button>
    </div>`;
  }

  /* ---------- chat ---------- */
  function msgRow(m) {
    if (m.who === "me") return `<div class="ru6-msg ru6-msg-me"><b>${escv(m.text)}</b></div>`;
    return `<div class="ru6-msg ru6-msg-p"><span class="ru6-msg-av">${av(m.name || "partner", m.tone || "graphite", m.shape || 0, "stk-c")}</span>
      <span class="ru6-msg-body"><b>${escv(m.text)}</b>${showTr() && m.tr ? `<i>${escv(m.tr)}</i>` : ""}${m.en ? `<em>${escv(m.en)}</em>` : ""}${TTS && m.text ? `<button type="button" class="ru6-speak ru6-speak-msg" data-ru6="speak" data-text="${escv(m.text)}" aria-label="${escv(t("listen"))}">${speakerIcon}</button>` : ""}</span></div>`;
  }
  function chatView(pid) {
    const p = partner(pid);
    const chat = S.chats[pid];
    if (!p || !chat) { view = "feed"; return deckView(); }
    const pack = PACKS[chat.topic] || PACKS.intro;
    const st = chat.stage;
    const suggest = st < pack.stages.length ? pack.stages[st].say : pack.phrase;
    const head = `<div class="ru6-chat-head">
      <button type="button" class="ru6-back" data-ru6="back" aria-label="${escv(t("back"))}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 5-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <span class="ru6-chat-av">${av(p.name, p.tone, p.shape, "stk-h")}</span>
      <span class="ru6-chat-id"><b>${escv(p.name)}</b><i>${escv(LV[p.lv] + " · " + topicName(chat.topic))}</i></span>
      <span class="ru6-live">${escv(t("speaking"))}</span>
    </div>`;
    const wrap = chat.done ? `<div class="ru6-wrap"><span class="ru6-silver" aria-hidden="true">H</span><b>${escv(t("wrap"))}</b><p>${escv(t("wrapSub"))}: ${escv(pack.gram.en)}</p><div class="ru6-topicrow">${pack.words.slice(0, 3).map((x) => `<span class="ru6-tchip">${escv(x.ru)}</span>`).join("")}</div><button type="button" class="ru6-cta" data-ru6="next-topic">${escv(t("nextTopic"))}</button></div>` : "";
    return `${head}
      <div class="ru6-chat-prep"><button type="button" data-ru6="prep-toggle">${escv(t("prep"))}<span aria-hidden="true">›</span></button></div>
      <div class="ru6-thread" id="ru6-thread">${chat.msgs.map(msgRow).join("")}${wrap}</div>
      <div class="ru6-suggest"><span class="ru6-lab">${escv(t("hint"))}</span><button type="button" class="ru6-sug" data-ru6="suggest">${escv(suggest.ru)}${showTr() ? `<i>${escv(suggest.tr)}</i>` : ""}</button></div>
      <div class="ru6-compose">${SR ? `<button type="button" class="ru6-dictate" data-ru6="dictate" aria-label="${escv(t("dictate"))}">${micIcon}</button>` : ""}<input id="ru6-in" maxlength="240" autocomplete="off" placeholder="${escv(t("typeRu"))}" /><button type="button" data-ru6="send" aria-label="${escv(t("send"))}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12 20 4l-4.5 8L20 20 4 12Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M15.5 12H4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>`;
  }

  /* ---------- match overlay ---------- */
  function matchOverlay() {
    const p = partner(overlay.id);
    if (!p) return "";
    return `<div class="ru6-ovl"><div class="ru6-ovl-card">
      <span class="ru6-ovl-avs"><span>${av("me", "lilac", 2, "stk-o")}</span><span>${av(p.name, p.tone, p.shape, "stk-o")}</span></span>
      <b>${escv(t("match"))}</b><p>${escv(t("matchSub", { n: p.name }))}</p>
      <button type="button" class="ru6-cta" data-ru6="ovl-start">${escv(t("start"))}</button>
      <button type="button" class="ru6-text-btn" data-ru6="ovl-later">${escv(t("later"))}</button>
    </div></div>`;
  }

  /* ---------- render ---------- */
  function render(keepFocus) {
    paintChrome();
    let body;
    if (view === "setup") body = setupView();
    else if (view === "chat") body = chatView(chatId);
    else if (view === "prep") body = prepView(S.chats[chatId] || { topic: "intro" }, chatId);
    else body = deckView();
    root.innerHTML = `<div class="ru6">${body}${overlay ? matchOverlay() : ""}</div>`;
    if (view === "chat" && keepFocus) {
      const input = document.getElementById("ru6-in");
      if (input) { input.focus(); const th = document.getElementById("ru6-thread"); if (th) th.scrollTop = th.scrollHeight; }
    }
  }

  /* ---------- chat engine ---------- */
  function pmsg(p, text, more) {
    return Object.assign({ who: "p", name: p.name, tone: p.tone, shape: p.shape, text: text.ru }, more || {});
  }
  function startChat(pid, topic) {
    const p = partner(pid);
    if (!p) return;
    const useTopic = topic || p.topics[0] || "intro";
    const pack = PACKS[useTopic] || PACKS.intro;
    S.chats[pid] = { topic: useTopic, stage: 0, done: false, msgs: [pmsg(p, pack.stages[0].ask, { tr: showTr() ? pack.stages[0].ask.tr : "", en: pack.stages[0].ask.en })] };
    revealed = false;
    chatId = pid; view = "chat"; save(); render();
  }
  function botSay(pid, textObj) {
    const p = partner(pid);
    const ch = S.chats[pid];
    if (!p || !ch) return;
    ch.msgs.push(pmsg(p, textObj, { tr: showTr() ? textObj.tr : "" }));
    save(); render(true);
  }
  function send() {
    const input = document.getElementById("ru6-in");
    if (!input || !chatId) return;
    const text = input.value.trim();
    if (!text) return;
    const ch = S.chats[chatId], p = partner(chatId);
    if (!ch || !p) return;
    ch.msgs.push({ who: "me", text });
    const pack = PACKS[ch.topic] || PACKS.intro;
    const st = Math.min(ch.stage, pack.stages.length - 1);
    const hasCyr = /[\u0400-\u04FF]/.test(text);
    if (!hasCyr) {
      ch.msgs.push(pmsg(p, { ru: t("tipLatin"), tr: "", en: pack.phrase.en }));
      save(); render(true); return;
    }
    if (text.replace(/[^\u0400-\u04FF]/g, "").length < 3) {
      ch.msgs.push(pmsg(p, { ru: t("tipShort"), tr: "", en: pack.phrase.en }));
      save(); render(true); return;
    }
    const hit = pack.stages[st].key.some((k) => text.toLowerCase().indexOf(k) >= 0);
    if (hit) {
      ch.stage = st + 1;
      if (ch.stage >= pack.stages.length) {
        ch.done = true;
        ch.msgs.push(pmsg(p, pack.stages[st].reply, { tr: showTr() ? pack.stages[st].reply.tr : "" }));
        ch.msgs.push(pmsg(p, pack.phrase, { en: t("wrap") + " · " + pack.gram.en }));
      } else {
        const nx = pack.stages[ch.stage];
        ch.msgs.push(pmsg(p, pack.stages[st].reply, { tr: showTr() ? pack.stages[st].reply.tr : "" }));
        ch.msgs.push(pmsg(p, nx.ask, { tr: showTr() ? nx.ask.tr : "" }));
      }
    } else {
      ch.msgs.push(pmsg(p, pack.stages[st].say, { tr: showTr() ? pack.stages[st].say.tr : "" }));
    }
    save(); render(true);
  }

  /* ---------- events ---------- */
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ru6], [data-ru6-level], [data-ru6-goal], [data-ru6-topic], [data-topic]");
    if (!b) return;
    const act = b.dataset.ru6;
    if (b.dataset.ru6Level !== undefined && b.dataset.ru6Level !== "") {
      S.level = Number(b.dataset.ru6Level); save(); render(); return;
    }
    if (b.dataset.ru6Goal) {
      if (S.goal === b.dataset.ru6Goal) S.goal = ""; else S.goal = b.dataset.ru6Goal;
      save(); render(); return;
    }
    if (b.dataset.ru6Topic && view !== "chat") {
      const k = b.dataset.ru6Topic, i = S.topics.indexOf(k);
      if (i >= 0) { if (S.topics.length > 1) S.topics.splice(i, 1); } else S.topics.push(k);
      save(); render(); return;
    }
    if (b.dataset.topic) {
      const pid = chatId, ch = S.chats[pid];
      if (ch) {
        ch.topic = b.dataset.topic; ch.stage = 0; ch.done = false;
        const pk = PACKS[ch.topic] || PACKS.intro, pp = partner(pid);
        ch.msgs = [pmsg(pp, pk.stages[0].ask, { tr: showTr() ? pk.stages[0].ask.tr : "", en: pk.stages[0].ask.en })];
        revealed = false; save(); render(true);
      }
      return;
    }
    if (b.dataset.id && act === "open") { overlay = null; chatId = b.dataset.id; view = "chat"; render(); return; }
    switch (act) {
      case "save-card":
        if (!S.goal) S.goal = "friends";
        if (!S.topics.length) S.topics = ["intro"];
        S.done = true; S.idx = 0; save(); view = "feed"; render(); break;
      case "edit-card": view = "setup"; render(); break;
      case "pass": S.idx++; save(); render(); break;
      case "like": {
        const d = document.querySelector(".ru6-deck[data-pid]");
        const id = d && d.dataset.pid;
        if (id) { S.likes[id] = true; S.matches[id] = true; S.idx = 0; save(); overlay = { type: "match", id }; render(); }
        break;
      }
      case "ovl-start": {
        const id = overlay && overlay.id;
        overlay = null;
        if (id) startChat(id); else render();
        break;
      }
      case "ovl-later": overlay = null; render(); break;
      case "again": S.passed = []; S.likes = {}; S.idx = 0; save(); render(); break;
      case "back": view = "feed"; chatId = null; render(); break;
      case "back-chat": view = "chat"; render(); break;
      case "prep-toggle": view = "prep"; render(); break;
      case "begin": view = "chat"; render(true); break;
      case "reveal": revealed = true; render(true); break;
      case "suggest": {
        const input = document.getElementById("ru6-in");
        const txt = ((b.childNodes[0] && b.childNodes[0].textContent) || b.textContent).trim();
        if (input && chatId) { input.value = txt; input.focus(); }
        break;
      }
      case "speak": speak(b.dataset.text || ""); break;
      case "dictate": dictate(); break;
      case "send": send(); break;
      case "next-topic": {
        const pid = chatId;
        if (!pid) break;
        const i = TOPICS.indexOf(S.chats[pid].topic);
        const nx = TOPICS[(i + 1) % TOPICS.length];
        startChat(pid, nx);
        break;
      }
    }
  });
  root.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target && e.target.id === "ru6-in") { e.preventDefault(); send(); }
  });

  /* ---------- language / theme reactivity ---------- */
  const mo = new MutationObserver(() => {
    const l = (document.documentElement.lang || "en").slice(0, 2);
    const nl = T[l] ? l : "en";
    if (nl !== lang) { lang = nl; render(view === "chat"); }
    else paintChrome();
  });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir", "data-theme"] });

  /* keep the tab switch from hiding the new root (app.js toggles #edu-learn) */
  const learn = document.getElementById("edu-learn");
  if (learn) {
    const mo2 = new MutationObserver(() => {
      if (!learn.hidden && root.hidden) root.hidden = false;
    });
    mo2.observe(learn, { attributes: true, attributeFilter: ["hidden"] });
  }

  render();
})();
