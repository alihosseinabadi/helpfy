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
  const TOPICS = ["intro", "cafe", "metro", "flat", "work", "weekend", "shop", "family"];
  const E = (fn) => (typeof fn === "function" ? fn : (s) => String(s == null ? "" : s));
  const esc = E(window.escHtml);

  /* ---------- tiny bilingual helper: ru / translit / english ---------- */
  function w(ru, tr, en) { return { ru, tr, en }; }

  /* ---------- UI strings ---------- */
  const T = {
    en: {
      kicker: "Russian · practice", title: "Speak Russian.",
      sub: "Tell us your level, learn the words, then talk with a partner.", tab: "Practice",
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
      listen: "Listen", dictate: "Speak", dictating: "Listening…",
      read: "Read first", culture: "Culture note", tasks: "Check yourself",
      showTr: "Show translation", hideTr: "Hide translation", lesson: "Lesson",
      correct: "Correct.", wrong: "Not quite — try again.",
      practiceWords: "Practice words", learned: "Learned", know: "I know it", next: "Next",
      quiz: "Quiz", learnMode: "Learn", sayWord: "Say it", goChat: "Go to chat",
      ruOnly: "Russian only", voice: "Voice", voiceHint: "Tap the mic and speak Russian",
      s1: "Level", s2: "Match", s3: "Vocabulary", s4: "Words", s5: "Talk",
      changeTopic: "Change topic", toWords: "Train 10 words", againWord: "Again",
      wordStep: "10 words before you talk", topicWord: "Topic words", startLesson: "Start lesson",
      q1: "First, what is your level?", q1s: "I will pick people and words at this level.",
      q2: "Why are you learning Russian?", q2s: "Your goal shapes your topics and partners.",
      q3: "What do you want to talk about?", q3s: "Pick at least one. You can change it later.",
      cont: "Continue", partners: "Speak partners", plan: "Your plan", find: "Find my partner",
      wordsLearned: "Words learned", partnersCount: "Partners", talksDone: "Talks",
      nextPartner: "Next partner", round: "Round", cycle: "Cycle",
      bankSize: "{n} useful words in your bank", voiceFail: "I did not catch that — try again.",
      autoListen: "Auto listen", useful: "Useful phrases", sayPhrase: "Say it", saidWell: "Very good!", sayAgain: "Try once more.",
      chooseSticker: "Pick your sticker", tone: "Colour", shape: "Shape",
      recording: "Recording… tap to send", wordBank: "Word bank"
    },
    ru: {
      kicker: "Русский · практика", title: "Говори по-русски.",
      sub: "Скажи свой уровень, выучи слова и поговори с партнёром.", tab: "Практика",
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
      listen: "Послушать", dictate: "Говорить", dictating: "Слушаю…",
      read: "Сначала прочитайте", culture: "Культурная заметка", tasks: "Проверьте себя",
      showTr: "Показать перевод", hideTr: "Скрыть перевод", lesson: "Урок",
      correct: "Верно.", wrong: "Не совсем — попробуйте снова.",
      practiceWords: "Практика слов", learned: "Выучено", know: "Знаю", next: "Дальше",
      quiz: "Тест", learnMode: "Учить", sayWord: "Скажи", goChat: "В чат",
      ruOnly: "Только русский", voice: "Голос", voiceHint: "Нажми микрофон и говори по-русски",
      s1: "Уровень", s2: "Пара", s3: "Словарь", s4: "Слова", s5: "Разговор",
      changeTopic: "Сменить тему", toWords: "Выучить 10 слов", againWord: "Ещё раз",
      wordStep: "10 слов перед разговором", topicWord: "Слова по теме", startLesson: "Начать урок",
      q1: "Сначала — какой у тебя уровень?", q1s: "Подберу людей и слова именно для него.",
      q2: "Зачем ты учишь русский?", q2s: "Цель определяет темы и партнёров.",
      q3: "О чём хочешь говорить?", q3s: "Выбери хотя бы одну тему. Позже можно изменить.",
      cont: "Дальше", partners: "Партнёры по разговору", plan: "Твой план", find: "Найти партнёра",
      wordsLearned: "Слов выучено", partnersCount: "Партнёры", talksDone: "Разговоры",
      nextPartner: "Следующий партнёр", round: "Раунд", cycle: "Цикл",
      bankSize: "{n} полезных слов в твоей коллекции", voiceFail: "Не расслышал — попробуй ещё раз.",
      autoListen: "Автоозвучка", useful: "Полезные фразы", sayPhrase: "Скажи", saidWell: "Очень хорошо!", sayAgain: "Попробуй ещё раз.",
      chooseSticker: "Выбери свой стикер", tone: "Цвет", shape: "Форма",
      recording: "Запись… нажми, чтобы отправить", wordBank: "Банк слов"
    },
    fa: {
      kicker: "روسی · تمرین", title: "روسی حرف بزن.",
      sub: "سطح خودت را بگو، واژهها را بیاموز، سپس با همنشین صحبت کن.", tab: "تمرین",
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
      listen: "گوش دهید", dictate: "صحبت کنید", dictating: "در حال گوش دادن…",
      read: "ابتدا بخوانید", culture: "یادداشت فرهنگی", tasks: "خودتان را بیازمایید",
      showTr: "نمایش ترجمه", hideTr: "پنهان کردن ترجمه", lesson: "درس",
      correct: "درست است.", wrong: "نه کاملاً — دوباره تلاش کنید.",
      practiceWords: "تمرین واژهها", learned: "یاد گرفته شده", know: "می دانم", next: "بعدی",
      quiz: "آزمون", learnMode: "یادگیری", sayWord: "بگو", goChat: "به چت",
      ruOnly: "فقط روسی", voice: "صوتی", voiceHint: "روی میکروفن بزن و روسی صحبت کن",
      s1: "سطح", s2: "همخوانی", s3: "واژگان", s4: "واژهها", s5: "گفتگو",
      changeTopic: "تغییر موضوع", toWords: "تمرین ۱۰ واژه", againWord: "دوباره",
      wordStep: "۱۰ واژه پیش از گفتگو", topicWord: "واژههای موضوع", startLesson: "شروع درس",
      q1: "ابتدا، سطح تو چیست؟", q1s: "همراهان و واژهها را متناسب با آن انتخاب میکنم.",
      q2: "چرا روسی میآموزی؟", q2s: "هدف، موضوعات و همنشینان تو را تعیین میکند.",
      q3: "درباره چه میخواهی صحبت کنی؟", q3s: "حداقل یک موضوع انتخاب کن. بعداً میتوانی تغییر دهی.",
      cont: "ادامه", partners: "همراهان گفتگو", plan: "برنامه تو", find: "پیدا کردن همنشین",
      wordsLearned: "واژههای یادگرفته", partnersCount: "همراهان", talksDone: "گفتگوها",
      nextPartner: "همنشین بعدی", round: "دور", cycle: "چرخه",
      bankSize: "{n} واژه مفید در مجموعه تو", voiceFail: "نشنیدم — دوباره تلاش کن.",
      autoListen: "پخودکار", useful: "جملههای مفید", sayPhrase: "بگو", saidWell: "خیلی خوب!", sayAgain: "یک بار دیگر تلاش کن.",
      chooseSticker: "استیکر خودت را انتخاب کن", tone: "رنگ", shape: "شکل",
      recording: "در حال ضبط… بزن برای ارسال", wordBank: "بانک واژهها"
    }
  };

  const TOPIC_NAMES = {
    intro: { en: "Introductions", ru: "Знакомство", fa: "آشنایی" },
    cafe: { en: "At the café", ru: "В кафе", fa: "در کافه" },
    metro: { en: "Metro", ru: "Метро", fa: "مترو" },
    flat: { en: "Home", ru: "Дом", fa: "خانه" },
    work: { en: "Work", ru: "Работа", fa: "کار" },
    weekend: { en: "Weekend", ru: "Выходные", fa: "آخر هفته" },
    shop: { en: "Shopping", ru: "В магазине", fa: "در فروشگاه" },
    family: { en: "Family", ru: "Семья", fa: "خانواده" }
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
    },
    shop: {
      gram: w("«Сколько стоит?» — вопрос о цене. «Я хочу купить…» — намерение. «Можно примерить?» — просьба.", "Skolko stoit? asks the price. Ya khochu kupit'… says what you want. Mozhno primerit'? asks to try something on.", "Сколько стоит? = how much? Я хочу купить… = I want to buy… Можно примерить? = may I try it on?"),
      words: [w("магазин", "magazin", "shop"), w("купить", "kupit'", "to buy"), w("цена", "tsena", "price"), w("примерка", "prim-erka", "trying on"), w("касса", "kassa", "checkout")],
      phrase: w("Сколько стоит эта сумка?", "Skolko stoit eta sumka?", "How much is this bag?"),
      drill: { q: w("Спроси цену пальто.", "Ask the price of the coat.", "Ask the price of the coat."), a: w("Сколько стоит пальто?", "Skolko stoit pal'to?", "How much is the coat?") },
      stages: [
        { ask: w("Здравствуйте! Что вы ищете?", "Zdravstvuyte! Chto vy ishchete?", "Hello! What are you looking for?"), key: ["ищу", "хочу", "купить", "сумк", "пальт"], reply: w("Вот, пожалуйста. Примерить?", "Vot, pozhaluysta. Primerit'?", "Here you are. Try it on?"), say: w("Я хочу купить сумку.", "Ya khochu kupit' sumku.", "I want to buy a bag.") },
        { ask: w("Вам нравится?", "Vam nravitsya?", "Do you like it?"), key: ["нравится", "да", "нет", "красиво"], reply: w("Хорошо. Какой размер?", "Khorosho. Kakoy razmer?", "Good. What size?"), say: w("Да, мне нравится.", "Da, mne nravitsya.", "Yes, I like it.") },
        { ask: w("Сколько стоит?", "Skolko stoit?", "How much is it?"), key: ["стоит", "рубл", "цена", "тысяч"], reply: w("Две тысячи рублей. Касса рядом.", "Dve tysyachi rubley. Kassa ryadom.", "Two thousand rubles. The checkout is nearby."), say: w("Две тысячи рублей?", "Dve tysyachi rubley?", "Two thousand rubles?") }
      ]
    },
    family: {
      gram: w("«У меня есть…» — у меня есть брат. «Мой / моя / мои» меняются по роду и числу: мой брат, моя сестра, мои родители.", "U menya est'… = I have… Moy / moya / moi change by gender and number: moy brat, moya sestra, moi roditeli.", "У меня есть… = I have… Мой / моя / мои agree with the noun: мой брат, моя сестра, мои родители."),
      words: [w("семья", "sem'ya", "family"), w("брат", "brat", "brother"), w("сестра", "sestra", "sister"), w("родители", "roditeli", "parents"), w("друг", "drug", "friend")],
      phrase: w("У меня есть брат и сестра.", "U menya est' brat i sestra.", "I have a brother and a sister."),
      drill: { q: w("Скажи «У меня есть сестра».", "Say 'I have a sister'.", "Say 'I have a sister' in Russian."), a: w("У меня есть сестра.", "U menya est' sestra.", "I have a sister.") },
      stages: [
        { ask: w("У тебя есть братья или сёстры?", "U tebya est' brat'ya ili syostry?", "Do you have brothers or sisters?"), key: ["есть", "брат", "сестра", "нет"], reply: w("Классно! А родители?", "Klassno! A roditeli?", "Cool! And your parents?"), say: w("У меня есть сестра.", "U menya est' sestra.", "I have a sister.") },
        { ask: w("Где живут твои родители?", "Gde zhivut tvoi roditeli?", "Where do your parents live?"), key: ["живут", "город", "дальше", "здесь"], reply: w("Понятно. Ты часто их видишь?", "Ponyatno. Ty chasto ikh vidish?", "I see. Do you see them often?"), say: w("Они живут в другом городе.", "Oni zhivut v drugom gorode.", "They live in another city.") },
        { ask: w("Кто твой лучший друг?", "Kto tvoy luchshiy drug?", "Who is your best friend?"), key: ["друг", "подруга", "лучший", "здесь"], reply: w("Очень хорошо! Семья и друзья — главное.", "Ochen khorosho! Sem'ya i druz'ya — glavnoye.", "Very good! Family and friends are what matters."), say: w("Мой друг живёт здесь.", "Moy drug zhivyot zdes.", "My friend lives here.") }
      ]
    }
  };

  /* ---------- the lesson you read before you speak ----------
     Each topic is a real mini-course: a Russian text, a second grammar point,
     a culture note, extra words and two checked exercises. */
  const LESSONS = {
    intro: {
      read: w("В России люди здороваются за руку. Если вы не знакомы, говорите «Здравствуйте». Друзья говорят «Привет». Когда вы представляетесь, скажите своё имя и откуда вы.",
        "V Rossii lyudi zdorovayutsya za ruku. Esli vy ne znakomy, govorite 'Zdravstvuyte'. Druzya govoryat 'Privet'. Kogda vy predstavlyayetes, skazhite svoyo imya i otkuda vy.",
        "In Russia people shake hands when greeting. If you don't know someone, say «Здравствуйте». Friends say «Привет». When introducing yourself, give your name and where you are from."),
      gram2: w("«Я из Ирана», «я из Москвы» — после «из» страна или город в родительном падеже: из России, из Ирана.", "Ya iz Irana, ya iz Moskvy — after iz, use the genitive: iz Rossii, iz Irana.", "Я из… = I'm from… After из, the place takes the genitive: из России, из Ирана."),
      culture: w("При первом знакомстве будьте вежливы: руку обычно подаёт старший или хозяин.", "Pri pervom znakomstve bud'te vezhlivy: ruku obychno podayot starshiy ili khozyain.", "At a first meeting in Russia, stay formal; the older person or host usually extends a hand first."),
      words2: [w("познакомиться", "poznakomit'sya", "to get acquainted"), w("извините", "izvinite", "excuse me")],
      tasks: [
        { q: w("Вы разговариваете с преподавателем. Как поздороваться?", "You are speaking to a teacher. How do you greet them?", "You're speaking to a teacher. How do you greet them?"), opts: [w("Привет", "Privet", "Hi"), w("Здравствуйте", "Zdravstvuyte", "Hello (formal)"), w("Пока", "Poka", "Bye")], a: 1, why: w("«Здравствуйте» — вежливая форма для незнакомых и старших.", "Use Zdravstvuyte for people you don't know well.", "Здравствуйте is the polite greeting for strangers and elders.") },
        { q: w("Как вежливо спросить имя?", "How do you politely ask someone's name?", "How do you politely ask someone's name?"), opts: [w("Как тебя зовут?", "Kak tebya zovut?", "What's your name? (informal)"), w("Как вас зовут?", "Kak vas zovut?", "What's your name? (formal)"), w("Кто вы?", "Kto vy?", "Who are you?")], a: 1, why: w("«Вас» — вежливая форма.", "Вас is the polite form of 'you'.", "вас is the polite form of 'you'.") }
      ]
    },
    cafe: {
      read: w("В кафе сначала выбирают место, потом заказывают. Официант спрашивает: «Что вы хотите?» Вы отвечаете: «Я хочу кофе, пожалуйста». Когда вы закончили, просите счёт. Часто платят у кассы, а не за столом.",
        "V kafe snachala vybirayut mesto, potom zakazyvayut. Ofitsiant sprashivaet: 'Chto vy khotite?' Vy otvechaete: 'Ya khochu kofe, pozhaluysta'. Kogda vy zakonchili, prosite schyot. Chasto platyat u kassy, a ne za stolom.",
        "In a café you choose a seat first, then order. The waiter asks «Что вы хотите?» and you answer «Я хочу кофе, пожалуйста». When you finish, ask for the bill. You often pay at the counter, not at the table."),
      gram2: w("«Мне нравится…» — кому нравится, стоит в дательном падеже: мне нравится чай. Не «я нравится».", "Mne nravitsya… — the person is in the dative: mne nravitsya chay. Not 'ya nravitsya'.", "With нравится, the person who likes is in the dative: мне нравится чай (not я нравится)."),
      culture: w("Чаевые не обязательны; часто округляют сумму. В маленьких кафе заказ приносят к столу, в больших — можно забрать самому.", "Tipping is optional; many people round up. Small cafés serve at the table; in bigger ones you may collect your own order.", "Tipping isn't required — rounding up is common. Small cafés serve you at the table, bigger ones may ask you to collect your order."),
      words2: [w("меню", "menyu", "menu"), w("заказать", "zakazat'", "to order"), w("официант", "ofitsiant", "waiter")],
      tasks: [
        { q: w("Как вежливо попросить чай?", "How do you politely ask for tea?", "How do you politely ask for tea?"), opts: [w("Дай чай", "Day chay", "Give tea"), w("Я хочу чай, пожалуйста", "Ya khochu chay, pozhaluysta", "I want tea, please"), w("Чай?", "Chay?", "Tea?")], a: 1, why: w("«Я хочу…, пожалуйста» — стандартная вежливая форма.", "Я хочу… пожалуйста is the standard polite request.", "Я хочу… пожалуйста is the standard polite request.") },
        { q: w("«Сколько стоит?» — вопрос…", "«Сколько стоит?» is a question about…", "Сколько стоит? is a question about…"), opts: [w("о цене", "o tsene", "price"), w("о времени", "o vremeni", "time"), w("о погоде", "o pogode", "weather")], a: 0, why: w("«Стоить» значит 'стоить, быть по цене'.", "Стоит means 'costs'.", "Стоит means 'costs'.") }
      ]
    },
    metro: {
      read: w("Метро в Москве красивое и глубокое. Станции называются по-русски. На входе написано «Вход», на выходе — «Выход». Если вы заблудились, спросите: «Извините, где станция?» Люди обычно помогут. В метро говорят тихо.",
        "Metro v Moskve krasivoye i glubokoye. Stantsii nazyvayutsya po-russki. Na vkhode napisano 'Vkhod', na vykhode — 'Vykhod'. Esli vy zabudilis', sprosite: 'Izvinite, gde stantsiya?' Lyudi obychno pomogut. V metro govoryat tikho.",
        "The Moscow metro is beautiful and deep. Stations are named in Russian. The entrance says «Вход» and the exit says «Выход». If you are lost, ask «Извините, где станция?» People usually help. Keep your voice low in the metro."),
      gram2: w("«Идите прямо» — идите прямо; «поверните налево / направо» — поверните. Это вежливые формы приказания для незнакомых.", "Idite pryamo = go straight; povernite nalevo / napravo = turn left / right. These are polite imperative forms.", "Идите прямо = go straight; поверните налево/направо = turn left/right. Polite imperative forms."),
      culture: w("Станции объявляют по-русски; на пересадки нужно больше времени, потому что многие станции глубоко.", "Stantsii ob'yavlyayut po-russki; na peresadki nuzhno bol'she vremeni, potomu chto mnogiye stantsii gluboko.", "Stations are announced in Russian. Allow extra time for transfers — many stations are very deep."),
      words2: [w("вход", "vkhod", "entrance"), w("выход", "vykhod", "exit"), w("помочь", "pomoch'", "to help")],
      tasks: [
        { q: w("Как попросить о помощи?", "How do you ask for help?", "How do you ask for help?"), opts: [w("Извините, где метро?", "Izvinite, gde metro?", "Excuse me, where is the metro?"), w("Дай мне метро", "Day mne metro", "Give me metro"), w("Метро есть?", "Metro est'?", "Metro exists?")], a: 0, why: w("«Извините» — вежливое начало.", "Извините is a polite way to start.", "Извините is a polite way to start.") },
        { q: w("«Поверните направо» значит…", "«Поверните направо» means…", "Поверните направо means…"), opts: [w("поверните налево", "povernite nalevo", "turn left"), w("поверните направо", "povernite napravo", "turn right"), w("идите прямо", "idite pryamo", "go straight")], a: 1, why: w("«Направо» — вправо, «налево» — влево.", "Направо is right, налево is left.", "направо = right, налево = left.") }
      ]
    },
    flat: {
      read: w("Многие горожане живут в квартирах. В квартире бывает одна, две или три комнаты. Кухня часто маленькая, а гостиная — самая большая комната. Когда ищут квартиру, смотрят на цену, метро и район.",
        "Mnogiye gorozhane zhivut v kvartirakh. V kvartire byvaet odna, dve ili tri komnaty. Kukhnya chasto malen'kaya, a gostinaya — samaya bol'shaya komnata. Kogda ishchut kvartiru, smotryat na tsenu, metro i rayon.",
        "Many city dwellers live in flats. A flat may have one, two or three rooms. The kitchen is often small, while the living room is the biggest room. When looking for a flat, people check the price, the metro and the neighbourhood."),
      gram2: w("«Мне нравится комната» — комната подлежащее, а «мне» в дательном падеже. Тот же порядок в «мне нравится музыка».", "In Mne nravitsya komnata, 'komnata' is the subject and 'mne' is dative. Same in mne nravitsya muzyka.", "In «мне нравится комната», the room is the subject and «мне» is dative. Same pattern: «мне нравится музыка»."),
      culture: w("Обычная квартира небольшая. Многие семьи держат дачу за городом и проводят там выходные.", "A typical flat is small. Many families keep a dacha in the country and spend weekends there.", "A typical flat is small; many families have a dacha outside the city and spend weekends there."),
      words2: [w("гостиная", "gostinaya", "living room"), w("кухня", "kukhnya", "kitchen"), w("район", "rayon", "district")],
      tasks: [
        { q: w("«Сколько комнат?» — правильный ответ…", "«Сколько комнат?» — the correct answer is…", "Сколько комнат? — the correct answer is…"), opts: [w("Две комнаты", "Dve komnaty", "Two rooms"), w("Два комнаты", "Dva komnaty", "Two rooms (wrong form)"), w("Две комната", "Dve komnata", "Two room (wrong form)")], a: 0, why: w("«Две» сочетается с «комнаты».", "Две goes with комнаты.", "две goes with комнаты.") },
        { q: w("«Мне нравится квартира» значит…", "«Мне нравится квартира» means…", "Мне нравится квартира means…"), opts: [w("мне нравится квартира", "mne nravitsya kvartira", "I like the flat"), w("у меня есть квартира", "u menya est' kvartira", "I have a flat"), w("я снимаю квартиру", "ya snimayu kvartiru", "I rent a flat")], a: 0, why: w("«Нравится» — глагол 'нравиться'.", "Нравится is the verb 'to like'.", "нравится is the verb 'to like'.") }
      ]
    },
    work: {
      read: w("Работа — важная тема разговора. В России часто спрашивают «Кем вы работаете?» или «Чем вы занимаетесь?» Отвечают просто: «Я работаю в офисе», «Я учусь», «Я занимаюсь проектом». Небольшой разговор о работе — обычный способ начать общение.",
        "Rabota — vazhnaya tema razgovora. V Rossii chasto sprashivayut 'Kem vy rabotaete?' ili 'Chem vy zanimaetes?' Otvechayut prosto: 'Ya rabotayu v ofise', 'Ya uchus', 'Ya zanimayus proektom'. Nebol'shoy razgovor o rabote — obychnyy sposob nachat obshcheniye.",
        "Work is a common conversation topic. In Russia people often ask «Кем вы работаете?» or «Чем вы занимаетесь?» Simple answers are «Я работаю в офисе», «Я учусь», «Я занимаюсь проектом». A short chat about work is a normal way to start talking."),
      gram2: w("«Заниматься» + творительный падеж: заниматься проектом, заниматься спортом. «Работать в» + место: работать в офисе, в компании.", "Zanimat'sya + instrumental: zanimat'sya proektom, sportom. Rabotat' v + place: v ofise, v kompanii.", "Заниматься + instrumental: проектом, спортом. Работать в + place: в офисе, в компании."),
      culture: w("Разговор о работе обычен, но вопросы о зарплате при первом знакомстве считают личными.", "Talking about work is normal, but asking about salary early on is considered personal.", "Talking about work is normal, but salary questions early in a relationship are considered personal."),
      words2: [w("компания", "kompaniya", "company"), w("коллега", "kollega", "colleague"), w("срок", "srok", "deadline")],
      tasks: [
        { q: w("«Я работаю … офисе» — какой предлог?", "«Я работаю … офисе» — which preposition?", "Я работаю … офисе — which preposition?"), opts: [w("в", "v", "in"), w("на", "na", "on"), w("у", "u", "at someone's")], a: 0, why: w("«В офисе» — в + предложный падеж.", "В офисе uses в + locative.", "в офисе uses в + locative.") },
        { q: w("«Чем вы занимаетесь?» — вопрос…", "«Чем вы занимаетесь?» is a question about…", "Чем вы занимаетесь? is a question about…"), opts: [w("о работе", "o rabote", "work"), w("о погоде", "o pogode", "weather"), w("о цене", "o tsene", "price")], a: 0, why: w("«Заниматься» — этим словом описывают занятие.", "Заниматься describes what you do.", "заниматься describes what you do.") }
      ]
    },
    weekend: {
      read: w("Выходные в России — суббота и воскресенье. Люди гуляют в парке, ходят в гости, смотрят фильмы или едут за город. Если погода хорошая, многие едут на дачу. В понедельник все снова работают и учатся.",
        "Vykhodnye v Rossii — subbota i voskresen'ye. Lyudi gulyayut v parke, khodyat v gosti, smotryat fil'my ili edut za gorod. Yesli pogoda khoroshaya, mnogiye edut na dachu. V ponedel'nik vse snova rabotayut i uchatsya.",
        "The weekend in Russia is Saturday and Sunday. People walk in the park, visit friends, watch films or go out of town. If the weather is good, many head to their dacha. On Monday everyone works and studies again."),
      gram2: w("«Я буду + infinitive» — будущее время: я буду гулять, я буду читать. «В субботу» говорит, когда.", "Ya budu + infinitive is the future: ya budu gulyat', ya budu chitat'. V subbotu says when.", "Я буду + infinitive is the future: я буду гулять, я буду читать. В субботу says when."),
      culture: w("Суббота и воскресенье — выходные. Многие семьи проводят их вместе, часто на даче.", "Saturday and Sunday are both days off. Many families spend them together, often at a dacha.", "Saturday and Sunday are both days off; many families spend them together, often at a dacha."),
      words2: [w("дача", "dacha", "country cottage"), w("отдыхать", "otdykhat'", "to relax"), w("погода", "pogoda", "weather")],
      tasks: [
        { q: w("«Я ___ гулять в субботу»", "«Я ___ гулять в субботу»", "Я ___ гулять в субботу"), opts: [w("буду", "budu", "will"), w("есть", "est'", "am / is"), w("иду", "idu", "am going")], a: 0, why: w("«Буду» + неопределённая форма глагола = будущее.", "Буду + infinitive forms the future.", "буду + infinitive forms the future.") },
        { q: w("«Давай встретимся!» — это…", "«Davay vstretsimsya!» is…", "Давай встретимся! is…"), opts: [w("приглашение", "priglasheniye", "an invitation"), w("вопрос о цене", "vopros o tsene", "a price question"), w("прощание", "proshchaniye", "a goodbye")], a: 0, why: w("«Давай…» — предложение сделать что-то вместе.", "Давай… suggests doing something together.", "давай… suggests doing something together.") }
      ]
    },
    shop: {
      read: w("В магазине можно попросить помощи: «Подскажите, пожалуйста…» Если вещь не подходит, говорят: «Можно примерить?» Цена обычно написана на этикетке. Платить можно картой или наличными.",
        "V magazine mozhno poprosit' pomoshchi: 'Podskazhite, pozhaluysta…' Esli veshch' ne podkhodit, govoryat: 'Mozhno primerit'?' Tsena obychno napisana na etiketke. Platit' mozhno kartoy ili nalichnymi.",
        "In a shop you can ask for help: «Подскажите, пожалуйста…» If something doesn't fit, say «Можно примерить?» The price is usually on the label. You can pay by card or in cash."),
      gram2: w("«Можно + глагол?» — можно примерить, можно посмотреть. Это самый полезный вопрос в магазине.", "Mozhno + verb? = may I…: mozhno primerit', mozhno posmotret'. Very useful in shops.", "Можно + verb? = may I…: можно примерить, можно посмотреть. The most useful question in a shop."),
      culture: w("В маленьких магазинах продавец может ходить рядом. Если вы просто смотрите, скажите: «Я просто смотрю, спасибо».", "In small shops the assistant may follow you. If you are only browsing, say «Я просто смотрю, спасибо».", "In small shops staff may follow you closely. If you're just browsing, say «Я просто смотрю, спасибо»."),
      words2: [w("примерить", "primerit'", "to try on"), w("размер", "razmer", "size"), w("карта", "karta", "card")],
      tasks: [
        { q: w("Как попросить примерить вещь?", "How do you ask to try something on?", "How do you ask to try something on?"), opts: [w("Можно примерить?", "Mozhno primerit'?", "May I try it on?"), w("Я примерю", "Ya primeryu", "I will try"), w("Примерь", "Primery", "Try it")], a: 0, why: w("«Можно» — вежливая просьба разрешения.", "Можно is the polite way to ask permission.", "можно is the polite way to ask permission.") },
        { q: w("«Сколько стоит?» — вопрос о…", "«Сколько стоит?» asks about…", "Сколько стоит? asks about…"), opts: [w("цене", "tsene", "price"), w("размере", "razmere", "size"), w("времени", "vremeni", "time")], a: 0, why: w("«Стоить» — 'стоить, быть ценой'.", "Стоить means 'to cost'.", "стоить means 'to cost'.") }
      ]
    },
    family: {
      read: w("Семья в России часто большая. Родители, братья и сёстры живут в разных городах, но встречаются на праздниках. Слово «родные» значит близкие люди, а не только родители. Друзей тоже иногда называют семьёй.",
        "Sem'ya v Rossii chasto bol'shaya. Roditeli, brat'ya i syostry zhivut v raznykh gorodakh, no vstrechayutsya na prazdnikakh. Slovo 'rodnye' znachit blizkiye lyudi, a ne tol'ko roditeli. Druzey tozhe inogda nazyvayut sem'yey.",
        "Families in Russia are often large. Parents, brothers and sisters may live in different cities but meet on holidays. The word «родные» means close people, not only parents. Friends are sometimes called family too."),
      gram2: w("«У меня есть брат», но «у меня нет брата». После «нет» существительное стоит в родительном падеже.", "U menya est' brat, but u menya net brata. After net, the noun is genitive.", "У меня есть брат, but У меня нет брата. After нет, use the genitive."),
      culture: w("Семейные праздники важны; вопросы о семье — обычная беседа. Тема бывших партнёров считается деликатной.", "Family holidays matter, and asking about family is normal small talk. Ex-partners are a delicate topic.", "Family holidays matter and asking about family is normal small talk. Ex-partners are a sensitive topic."),
      words2: [w("родные", "rodnye", "close family"), w("праздник", "prazdnik", "holiday"), w("вместе", "vmeste", "together")],
      tasks: [
        { q: w("«У меня есть сестра» значит…", "«У меня есть сестра» means…", "У меня есть сестра means…"), opts: [w("у меня есть сестра", "u menya est' sestra", "I have a sister"), w("я сестра", "ya sestra", "I am a sister"), w("я скучаю по сестре", "ya skuchayu po sestre", "I miss my sister")], a: 0, why: w("«У меня есть» = 'имею'.", "У меня есть = 'I have'.", "у меня есть = 'I have'.") },
        { q: w("«У меня нет брата» значит…", "«У меня нет брата» means…", "У меня нет брата means…"), opts: [w("у меня нет брата", "u menya net brata", "I have no brother"), w("у меня есть брат", "u menya est' brat", "I have a brother"), w("брат здесь", "brat zdes'", "my brother is here")], a: 0, why: w("«Нет» заменяет «не имею».", "Нет means 'do not have'.", "нет means 'do not have'.") }
      ]
    }
  };

  /* ---------- 100-word training bank ----------
     Words come from the lessons first, then general high-frequency words. */
  const EXTRA_WORDS = [
    w("спасибо", "spasibo", "thank you"), w("да", "da", "yes"), w("нет", "net", "no"),
    w("до свидания", "do svidaniya", "goodbye"), w("доброе утро", "dobroye utro", "good morning"),
    w("вечер", "vecher", "evening"), w("утро", "utro", "morning"), w("день", "den'", "day"),
    w("неделя", "nedelya", "week"), w("месяц", "mesyats", "month"), w("год", "god", "year"),
    w("сегодня", "segodnya", "today"), w("завтра", "zavtra", "tomorrow"), w("вчера", "vchera", "yesterday"),
    w("сейчас", "seychas", "now"), w("когда", "kogda", "when"), w("почему", "pochemu", "why"),
    w("как", "kak", "how"), w("что", "chto", "what"), w("кто", "kto", "who"),
    w("мой", "moy", "my"), w("твой", "tvoy", "your"), w("наш", "nash", "our"), w("этот", "etot", "this"),
    w("большой", "bol'shoy", "big"), w("маленький", "malen'kiy", "small"),
    w("хороший", "khoroshiy", "good"), w("плохой", "plokhoy", "bad"),
    w("красивый", "krasivyy", "beautiful"), w("новый", "novyy", "new"), w("старый", "staryy", "old"),
    w("хочу", "khochu", "I want"), w("могу", "mogu", "I can"), w("нужно", "nuzhno", "need"),
    w("люблю", "lyublyu", "I love"), w("знать", "znat'", "to know"),
    w("говорить", "govorit'", "to speak"), w("понимать", "ponimat'", "to understand")
  ];
  /* extra everyday words and phrases — the useful stuff you actually say */
  const MORE_WORDS = [
    w("добрый день", "dobryy den'", "good afternoon"), w("как поживаете?", "kak pozhivaete?", "how are you doing?"),
    w("отлично", "otlichno", "great"), w("нормально", "normal'no", "okay"), w("конечно", "konechno", "of course"),
    w("возможно", "vozmozhno", "possibly"), w("потом", "potom", "later"), w("всегда", "vsegda", "always"),
    w("никогда", "nikogda", "never"), w("часто", "chasto", "often"), w("иногда", "inogda", "sometimes"),
    w("рано", "rano", "early"), w("поздно", "pozno", "late"), w("ночь", "noch'", "night"), w("минута", "minuta", "minute"), w("час", "chas", "hour"),
    w("дом", "dom", "home"), w("улица", "ulitsa", "street"), w("город", "gorod", "city"), w("страна", "strana", "country"),
    w("остановка", "ostanovka", "stop"), w("аэропорт", "aeroport", "airport"), w("вокзал", "vokzal", "station"), w("отель", "otel'", "hotel"),
    w("ресторан", "restoran", "restaurant"), w("аптека", "apteka", "pharmacy"), w("больница", "bol'nitsa", "hospital"),
    w("университет", "universitet", "university"), w("парк", "park", "park"), w("музей", "muzey", "museum"), w("театр", "teatr", "theatre"),
    w("еда", "eda", "food"), w("вода", "voda", "water"), w("молоко", "moloko", "milk"), w("хлеб", "khleb", "bread"),
    w("сыр", "syr", "cheese"), w("мясо", "myaso", "meat"), w("рыба", "ryba", "fish"), w("овощи", "ovoshchi", "vegetables"),
    w("фрукты", "frukty", "fruit"), w("суп", "sup", "soup"), w("салат", "salat", "salad"), w("десерт", "desert", "dessert"),
    w("вкусно", "vkusno", "tasty"), w("голодный", "golodnyy", "hungry"), w("жажда", "zhazhda", "thirst"),
    w("человек", "chelovek", "person"), w("подруга", "podruga", "girlfriend"), w("мама", "mama", "mum"), w("папа", "papa", "dad"),
    w("бабушка", "babushka", "grandmother"), w("дедушка", "dedushka", "grandfather"), w("сын", "syn", "son"), w("дочь", "doch'", "daughter"),
    w("ребёнок", "rebyonok", "child"), w("преподаватель", "prepodavatel'", "teacher"), w("студент", "student", "student"),
    w("врач", "vrach", "doctor"), w("продавец", "prodavets", "shop assistant"), w("хозяин", "khozyain", "host"),
    w("хотеть", "khotet'", "to want"), w("мочь", "moch'", "to be able to"), w("любить", "lyubit'", "to love"),
    w("нравиться", "nravit'sya", "to like"), w("работать", "rabotat'", "to work"), w("учиться", "uchit'sya", "to study"),
    w("заниматься", "zanimat'sya", "to do / practise"), w("идти", "iti", "to walk"), w("ехать", "ekhat'", "to ride"),
    w("садиться", "sadit'sya", "to sit down"), w("выходить", "vykhodit'", "to go out"), w("входить", "vkhodit'", "to go in"),
    w("брать", "brat'", "to take"), w("давать", "davat'", "to give"), w("покупать", "pokupat'", "to buy"),
    w("платить", "platit'", "to pay"), w("спрашивать", "sprashivat'", "to ask"), w("отвечать", "otvechat'", "to answer"),
    w("говорить", "govorit'", "to speak"), w("слушать", "slushat'", "to listen"), w("читать", "chitat'", "to read"),
    w("писать", "pisat'", "to write"), w("смотреть", "smotret'", "to watch"), w("видеть", "videt'", "to see"),
    w("думать", "dumat'", "to think"), w("помнить", "pomnit'", "to remember"), w("забывать", "zabyvat'", "to forget"),
    w("повторять", "povtoryat'", "to repeat"), w("учить", "uchit'", "to learn"), w("начинать", "nachinat'", "to begin"),
    w("заканчивать", "zakanchivat'", "to finish"), w("помогать", "pomogat'", "to help"), w("звонить", "zvonit'", "to call"),
    w("дорогой", "dorogoy", "expensive"), w("дешёвый", "deshëvyi", "cheap"), w("быстрый", "bystryy", "fast"),
    w("медленный", "medlennyy", "slow"), w("интересный", "interesnyy", "interesting"), w("скучный", "skuchnyy", "boring"),
    w("удобный", "udobnyy", "convenient"), w("сложный", "slozhnyy", "difficult"), w("простой", "prostoy", "simple"),
    w("приятный", "priyatnyy", "pleasant"), w("важный", "vazhnyy", "important"), w("правильный", "pravil'nyy", "correct"),
    w("что нового?", "chto novogo?", "what's new?"), w("сколько стоит?", "skolko stoit?", "how much is it?"),
    w("где находится?", "gde nakhoditsya?", "where is…?"), w("как пройти?", "kak proyti?", "how do I get there?"),
    w("можно примерить?", "mozhno primerit'?", "may I try it on?"), w("я не понимаю", "ya ne ponimayu", "I don't understand"),
    w("повторите, пожалуйста", "povtorite, pozhaluysta", "please repeat"), w("вы говорите по-русски?", "vy govorite po-russki?", "do you speak Russian?"),
    w("давайте дружить", "davayte druzhit'", "let's be friends"), w("до встречи", "do vstrechi", "see you"),
    w("приятного аппетита", "priyatnogo apetita", "enjoy your meal"), w("будьте здоровы", "bud'te zdorovy", "bless you / take care"),
    w("спасибо большое", "spasibo bol'shoye", "thank you very much"), w("помогите мне", "pomogite mne", "help me"),
    w("я потерялся", "ya poteryalsya", "I am lost"), w("где туалет?", "gde tualet?", "where is the toilet?"),
    w("здесь можно платить картой?", "zdes' mozhno platit' kartoy?", "can I pay by card here?")
  ];
  const WORD_BANK = (() => {
    const out = [], seen = {};
    const add = (x, topic) => {
      if (!x || !x.ru || seen[x.ru]) return;
      seen[x.ru] = 1; out.push({ ru: x.ru, tr: x.tr, en: x.en, topic });
    };
    TOPICS.forEach((k) => {
      (PACKS[k] ? PACKS[k].words : []).forEach((x) => add(x, k));
      const ls = LESSONS[k];
      if (ls) (ls.words2 || []).forEach((x) => add(x, k));
    });
    EXTRA_WORDS.forEach((x) => add(x, "general"));
    MORE_WORDS.forEach((x) => add(x, "useful"));
    return out;
  })();

  /* every level has its own course bank of 100+ words: the shared bank plus
     words chosen for that level's real speaking needs */
  const LEVEL_WORDS = {
    0: [
      w("я", "ya", "I"), w("ты", "ty", "you"), w("он", "on", "he"), w("она", "ona", "she"),
      w("мы", "my", "we"), w("вы", "vy", "you (plural)"), w("они", "oni", "they"), w("это", "eto", "this / it"),
      w("здесь", "zdes'", "here"), w("там", "tam", "there"), w("красный", "krasnyy", "red"), w("синий", "siniy", "blue"),
      w("белый", "belyy", "white"), w("чёрный", "chernyy", "black"), w("один", "odin", "one"), w("два", "dva", "two"),
      w("три", "tri", "three"), w("четыре", "chetyre", "four"), w("пять", "pyat'", "five"), w("шесть", "shest'", "six"),
      w("семь", "sem'", "seven"), w("восемь", "vosem'", "eight"), w("девять", "devyat'", "nine"), w("десять", "desyat'", "ten"),
      w("кот", "kot", "cat"), w("собака", "sobaka", "dog"), w("солнце", "solntse", "sun"), w("дождь", "dozhd'", "rain"),
      w("снег", "sneg", "snow"), w("тепло", "teplo", "warm"), w("холодно", "kholodno", "cold"),
      w("пить", "pit'", "to drink"), w("есть", "est'", "to eat"), w("спать", "spat'", "to sleep"),
      w("сидеть", "sidet'", "to sit"), w("стоять", "stoyat'", "to stand")
    ],
    1: [
      w("обычно", "obychno", "usually"), w("иногда", "inogda", "sometimes"), w("часто", "chasto", "often"),
      w("почти", "pochti", "almost"), w("уже", "uzhe", "already"), w("ещё", "eshcho", "still / more"),
      w("только", "tol'ko", "only"), w("тоже", "tozhe", "also"), w("слишком", "slishkom", "too much"),
      w("давно", "davno", "a long time ago"), w("скоро", "skoro", "soon"), w("сразу", "srazu", "right away"),
      w("вместе", "vmeste", "together"), w("рядом", "ryadom", "nearby"), w("далеко", "daleko", "far"),
      w("близко", "blizko", "close"), w("легко", "legko", "easy"), w("трудно", "trudno", "hard"),
      w("быстро", "bystro", "quickly"), w("медленно", "medlenno", "slowly"), w("тихо", "tikho", "quietly"),
      w("весёлый", "veselyy", "cheerful"), w("грустный", "grustnyy", "sad"), w("свежий", "svezhiy", "fresh"),
      w("полезный", "poleznyy", "useful"), w("чистый", "chistyy", "clean"), w("грязный", "gryaznyy", "dirty"),
      w("закрыть", "zakryt'", "to close"), w("открыть", "otkryt'", "to open"), w("спросить", "sprosit'", "to ask"),
      w("ответить", "otvetit'", "to answer"), w("подождать", "podozhdat'", "to wait"), w("успеть", "uspet'", "to manage in time")
    ],
    2: [
      w("обсуждать", "obsuzhdat'", "to discuss"), w("объяснять", "ob'yasnyat'", "to explain"),
      w("описывать", "opisyvat'", "to describe"), w("сравнивать", "sravnivat'", "to compare"),
      w("замечать", "zamechat'", "to notice"), w("предпочитать", "predpochitat'", "to prefer"),
      w("соглашаться", "soglashat'sya", "to agree"), w("спорить", "sporit'", "to argue"),
      w("предлагать", "predlagat'", "to suggest"), w("решать", "reshat'", "to solve"),
      w("достигать", "dostigat'", "to achieve"), w("улучшать", "uluchat'", "to improve"),
      w("проверять", "proveryat'", "to check"), w("изменять", "izmenyat'", "to change"),
      w("сохранять", "sokhranyat'", "to keep"), w("получать", "poluchat'", "to receive"),
      w("отправлять", "otpravlyat'", "to send"), w("приглашать", "priglashat'", "to invite"),
      w("отказываться", "otkazyvat'sya", "to refuse"), w("надеяться", "nadeyat'sya", "to hope"),
      w("мечтать", "mechtat'", "to dream"), w("беспокоиться", "bespokoit'sya", "to worry"),
      w("радоваться", "radovat'sya", "to be glad"), w("удивляться", "udivlyat'sya", "to be surprised"),
      w("гордиться", "gordit'sya", "to be proud"), w("подходить", "podkhodit'", "to suit"),
      w("опаздывать", "opazdyvat'", "to be late"), w("пропускать", "propuskat'", "to miss"),
      w("поэтому", "poetomu", "therefore"), w("хотя", "khotya", "although"), w("однако", "odnako", "however"),
      w("наверное", "navernoye", "probably"), w("к сожалению", "k sozhaleniyu", "unfortunately")
    ],
    3: [
      w("аспект", "aspekt", "aspect"), w("аргумент", "argument", "argument"), w("вывод", "vyvod", "conclusion"),
      w("взгляд", "vzglyad", "view / outlook"), w("возможность", "vozmozhnost'", "opportunity"),
      w("доказательство", "dokazatel'stvo", "evidence"), w("исследование", "issledovaniye", "research"),
      w("концепция", "kontseptsiya", "concept"), w("контекст", "kontekst", "context"),
      w("критерий", "kriteriy", "criterion"), w("мнение", "mneniye", "opinion"),
      w("обоснование", "obosnovaniye", "reasoning"), w("принцип", "printsip", "principle"),
      w("решение", "resheniye", "solution"), w("ситуация", "situatsiya", "situation"),
      w("сравнение", "sravneniye", "comparison"), w("теория", "teoriya", "theory"),
      w("практика", "praktika", "practice"), w("подход", "podkhod", "approach"),
      w("результат", "rezul'tat", "result"), w("сфера", "sfera", "field / sphere"),
      w("структура", "struktura", "structure"), w("факт", "fakt", "fact"), w("эффект", "effekt", "effect"),
      w("значение", "znacheniye", "meaning"), w("влияние", "vliyaniye", "impact"),
      w("последствие", "posledstviye", "consequence"), w("приоритет", "prioritet", "priority"),
      w("ресурс", "resurs", "resource"), w("стратегия", "strategiya", "strategy"),
      w("требование", "trebovaniye", "requirement"), w("качество", "kachestvo", "quality"),
      w("количество", "kolichestvo", "quantity"), w("развитие", "razvitiye", "development"),
      w("более того", "boleye togo", "moreover"), w("в то время как", "v to vremya kak", "while"),
      w("тем не менее", "tem ne meneye", "nevertheless"), w("в результате", "v rezul'tate", "as a result"),
      w("с точки зрения", "s tochki zreniya", "from the point of view of")
    ]
  };
  const levelBank = () => {
    const li = Number(S.level) >= 0 && Number(S.level) < LV.length ? Number(S.level) : 1;
    const seen = {}, out = [];
    WORD_BANK.concat(LEVEL_WORDS[li] || []).forEach((x) => {
      if (!x || seen[x.ru]) return;
      seen[x.ru] = 1; out.push(x);
    });
    return out;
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
    { id: "p8", name: "Kirill", city: { en: "Moscow", ru: "Москва", fa: "مسکو" }, lv: 3, goal: "work", topics: ["flat", "metro"], tone: "stone", shape: 3, line: w("Давай обсудим город и работу.", "Davay obsudim gorod i rabotu.", "Let's talk about the city and work.") },
    { id: "p9", name: "Vera", city: { en: "Tula", ru: "Тула", fa: "تولا" }, lv: 0, goal: "study", topics: ["intro", "cafe"], tone: "stone", shape: 4, line: w("Я только начинаю учить русский.", "Ya tol'ko nachinayu uchit' russkiy.", "I am just starting to learn Russian.") },
    { id: "p10", name: "Ilya", city: { en: "Perm", ru: "Пермь", fa: "پرم" }, lv: 1, goal: "travel", topics: ["metro", "weekend"], tone: "slate", shape: 5, line: w("Я люблю гулять по городу.", "Ya lyublyu gulyat' po gorodu.", "I like walking around the city.") },
    { id: "p11", name: "Olga", city: { en: "Rostov", ru: "Ростов", fa: "روستوف" }, lv: 2, goal: "study", topics: ["cafe", "flat"], tone: "rose", shape: 6, line: w("Я занимаюсь русским каждый день.", "Ya zanimayus' russkim kazhdyy den'.", "I study Russian every day.") },
    { id: "p12", name: "Pavel", city: { en: "Vladivostok", ru: "Владивосток", fa: "ولادیووستوک" }, lv: 3, goal: "travel", topics: ["weekend", "shop"], tone: "clay", shape: 7, line: w("Расскажи мне о своём городе.", "Rasskazhi mne o svoyom gorode.", "Tell me about your city.") }
  ];

  /* ---------- state ---------- */
  const fresh = () => ({ done: false, level: 1, goal: "friends", topics: ["intro", "cafe"], idx: 0, passed: [], likes: {}, matches: {}, chats: {}, round: 1, cycle: 1, talks: 0, sticker: { tone: "lilac", shape: 2 } });
  let S = fresh();
  try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(fresh(), JSON.parse(raw)); } catch (_) {}
  S.matches = S.matches || {};
  S.learned = S.learned || {};
  S.trainN = S.trainN || 10;
  S.round = S.round || 1; S.cycle = S.cycle || 1; S.talks = S.talks || 0;
  S.sticker = S.sticker || { tone: "lilac", shape: 2 };
  let lang = (document.documentElement.lang || "en").slice(0, 2);
  if (!T[lang]) lang = "en";
  let view = S.done ? "feed" : "setup";   // setup | feed | prep | chat
  let chatId = null;
  let overlay = null;         // {type:'match', id}
  let revealed = false;
  let lessonTr = false;
  let showTopics = false;
  let setupStep = 0;
  let taskAnswers = {};
  let trainPid = null;
  let trainMsg = "";
  let skipped = {};
  let activeWords = null;
  let voiceErr = "";
  let recorder = null, recChunks = [], recording = false, recStart = 0;
  let voiceTranscript = "", voiceRecMode = false, voiceMsgs = {}, audioEl = null;
  let sayGoal = null;
  let phraseResult = "";
  let autoListen = false;
  let lastSpoken = "";
  const learnedCount = () => Object.keys(S.learned).filter((k) => S.learned[k]).length;
  /* training keeps going: ten unlearned words, topic words first; when the
     bank is exhausted it starts a fresh cycle instead of dead-ending. */
  const trainingWords = () => {
    if (activeWords && activeWords.length) return activeWords;
    const pid = chatId || trainPid;
    const topic = (pid && S.chats[pid] && S.chats[pid].topic) || "intro";
    const pk = PACKS[topic] || PACKS.intro, ls = LESSONS[topic] || {};
    const topicWords = pk.words.concat(ls.words2 || []);
    const seen = {}; topicWords.forEach((x) => { seen[x.ru] = 1; });
    const fresh = topicWords.filter((x) => !S.learned[x.ru]);
    const bank = levelBank();
    const rest = bank.filter((x) => !S.learned[x.ru] && !seen[x.ru]);
    let picked = fresh.concat(rest).slice(0, 10);
    if (picked.length < 10) {
      S.learned = {}; S.cycle = (Number(S.cycle) || 1) + 1; save();
      picked = topicWords.concat(bank.filter((x) => !seen[x.ru])).slice(0, 10);
    }
    activeWords = picked;
    return picked;
  };
  const learnedSet = () => trainingWords().filter((x) => S.learned[x.ru]).length;
  const isTrained = () => learnedSet() >= 10;
  const nextWord = () => {
    const bank = trainingWords();
    return bank.find((x) => !S.learned[x.ru] && !skipped[x.ru]) || bank.find((x) => !S.learned[x.ru]) || bank[0];
  };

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
        if (!txt) return;
        if (view === "train") {
          const target = nextWord();
          const norm = (s) => s.toLowerCase().replace(/[^А-Яа-яЁё]/g, "");
          if (norm(txt) === norm(target.ru)) { S.learned[target.ru] = true; trainMsg = ""; save(); render(true); }
          else { trainMsg = target.ru; render(true); }
          return;
        }
        voiceErr = "";
        if (voiceRecMode) { voiceTranscript = txt; return; }
        if (sayGoal) {
          const norm = (s) => s.toLowerCase().replace(/[^А-Яа-яЁё]/g, "");
          const ok = norm(txt) === norm(sayGoal);
          phraseResult = ok ? t("saidWell") : t("sayAgain");
          sayGoal = null; voiceErr = ""; render(true); return;
        }
        if (view === "chat") { send(txt); return; }
        const input = document.getElementById("ru6-in");
        if (input) { input.value = txt; input.focus(); }
      };
      rec.onend = () => { dictating = false; const b = root.querySelector('[data-ru6="dictate"]'); if (b) { b.classList.remove("on"); b.setAttribute("aria-label", t("dictate")); } };
      rec.onerror = () => {
        dictating = false;
        voiceErr = t("voiceFail");
        const b = root.querySelector('[data-ru6="dictate"]'); if (b) b.classList.remove("on");
        render(true);
      };
      dictating = true;
      const b = root.querySelector('[data-ru6="dictate"]');
      if (b) { b.classList.add("on"); b.setAttribute("aria-label", t("dictating")); }
      rec.start();
    } catch (_) { dictating = false; }
  }

  function recordVoice() {
    if (recording) { finishVoice(); return; }
    const MD = window.MediaRecorder;
    if (!MD || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { dictate(); return; }
    navigator.mediaDevices.getUserMedia({ audio: true }).then((stream) => {
      try {
        recorder = new MD(stream); recChunks = []; voiceTranscript = ""; voiceRecMode = true;
        recorder.ondataavailable = (e) => { if (e.data && e.data.size) recChunks.push(e.data); };
        recorder.onstop = () => {
          stream.getTracks().forEach((x) => { try { x.stop(); } catch (_) {} });
          const dur = Math.max(1, Math.round((Date.now() - recStart) / 1000));
          const id = "v" + Date.now();
          const blob = new Blob(recChunks, { type: recorder.mimeType || "audio/webm" });
          voiceMsgs[id] = { url: URL.createObjectURL(blob), dur, size: blob.size };
          const ch = chatId && S.chats[chatId];
          if (!ch) return;
          const text = voiceTranscript.trim();
          ch.msgs.push({ who: "me", voice: id, text });
          voiceRecMode = false;
          if (text) { send(text, true); return; }
          ch.msgs.push(pmsg(partner(chatId), { ru: "Я не расслышал. Напиши или повтори, пожалуйста." }));
          save(); render(true);
        };
        recorder.start(); recording = true; recStart = Date.now();
        dictate();
        render(true);
      } catch (_) { voiceRecMode = false; dictate(); }
    }).catch(() => dictate());
  }
  function finishVoice() {
    recording = false;
    if (recorder && recorder.state !== "inactive") { try { recorder.stop(); } catch (_) {} }
    else { voiceRecMode = false; }
  }
  function playVoice(id, btn) {
    const v = voiceMsgs[id];
    if (!v || !v.size || v.size < 100) return;
    if (audioEl) { audioEl.pause(); audioEl = null; }
    root.querySelectorAll(".ru6-vmsg.playing").forEach((x) => x.classList.remove("playing"));
    if (btn) btn.classList.add("playing");
    audioEl = new Audio(v.url);
    audioEl.onended = () => { if (btn) btn.classList.remove("playing"); audioEl = null; };
    try { audioEl.play(); } catch (_) { if (btn) btn.classList.remove("playing"); }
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
  function mySticker(cls) {
    return av("me", S.sticker.tone || "lilac", Number(S.sticker.shape) || 0, cls);
  }
  function escv(v) { return esc(v); }

  /* ---------- ranking ---------- */
  function ranked() {
    const li = Number(S.level) >= 0 && Number(S.level) < LV.length ? Number(S.level) : 1;
    return PARTNERS.map((p) => {
      /* strictly the same level: this is a level-matched practice pair */
      const d = Math.abs(p.lv - li);
      if (d !== 0) return { p, sc: -99 };
      let sc = 3;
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

  /* ---------- guided setup: level -> goal -> topics -> plan ---------- */
  function setupView() {
    const dots = `<div class="ru6-setup-dots">${[0, 1, 2, 3].map((i) => `<span class="${setupStep === i ? "now" : ""}${setupStep > i ? "past" : ""}"></span>`).join("")}</div>`;
    let inner;
    if (setupStep === 0) {
      inner = `<span class="ru6-step-num">01</span><b>${escv(t("q1"))}</b><p class="ru6-lead">${escv(t("q1s"))}</p>
        <div class="ru6-bigopts">${LV.map((l, i) => `<button type="button" class="ru6-bigopt${Number(S.level) === i ? " on" : ""}" data-ru6-level="${i}"><b>${l}</b><i>${escv(lvName(i))}</i></button>`).join("")}</div>`;
    } else if (setupStep === 1) {
      inner = `<span class="ru6-step-num">02</span><b>${escv(t("q2"))}</b><p class="ru6-lead">${escv(t("q2s"))}</p>
        <div class="ru6-bigopts">${GOALS.map((g) => `<button type="button" class="ru6-bigopt${S.goal === g ? " on" : ""}" data-ru6-goal="${g}"><b>${escv(goalName(g))}</b></button>`).join("")}</div>`;
    } else if (setupStep === 2) {
      inner = `<span class="ru6-step-num">03</span><b>${escv(t("q3"))}</b><p class="ru6-lead">${escv(t("q3s"))}</p>
        <div class="ru6-chips">${TOPICS.map((k) => `<button type="button" class="ru6-chip${S.topics.indexOf(k) >= 0 ? " on" : ""}" data-ru6-topic="${k}" aria-pressed="${S.topics.indexOf(k) >= 0}">${escv(topicName(k))}</button>`).join("")}</div>
        <button type="button" class="ru6-cta" data-ru6="setup-next">${escv(t("cont"))}</button>`;
    } else if (setupStep === 3) {
      const tones = (typeof STK_TONES !== "undefined" ? STK_TONES : []).map((tn) => `<button type="button" class="ru6-tone${tn.k === S.sticker.tone ? " on" : ""}" data-ru6="stk-tone" data-tone="${escv(tn.k)}" style="--sw:${tn.a};--sw2:${tn.b}" aria-label="${escv(tn.k)}"></button>`).join("");
      const shapes = (typeof STK_SHAPES !== "undefined" ? STK_SHAPES : []).map((_, i) => `<button type="button" class="ru6-shape${i === Number(S.sticker.shape) ? " on" : ""}" data-ru6="stk-shape" data-shape="${i}" aria-label="${t("shape")} ${i + 1}">${av("me", S.sticker.tone, i, "stk-shape-pick")}</button>`).join("");
      inner = `<span class="ru6-step-num">04</span><b>${escv(t("chooseSticker"))}</b>
        <div class="ru6-sticker-preview">${mySticker("stk-preview")}</div>
        <span class="ru6-lab">${escv(t("tone"))}</span><div class="ru6-tones">${tones}</div>
        <span class="ru6-lab ru6-lab2">${escv(t("shape"))}</span><div class="ru6-shapes">${shapes}</div>
        <button type="button" class="ru6-cta" data-ru6="setup-next">${escv(t("cont"))}</button>`;
    } else {
      inner = `<span class="ru6-step-num ru6-step-num-done" aria-hidden="true">H</span><b>${escv(t("plan"))}</b>
        <div class="ru6-plan"><div><span>${escv(t("level"))}</span><b>${escv(LV[Number(S.level)] + " · " + lvName(Number(S.level)))}</b></div>
          <div><span>${escv(t("goal"))}</span><b>${escv(goalName(S.goal))}</b></div>
          <div><span>${escv(t("topics"))}</span><b>${escv(S.topics.map(topicName).join(", "))}</b></div>
          <div><span>${escv(t("wordBank"))}</span><b>${levelBank().length} ${escv(t("words"))}</b></div></div>
        <button type="button" class="ru6-cta" data-ru6="save-card">${escv(t("find"))}</button>
        <p class="ru6-note">${escv(t("saved"))}</p>`;
    }
    return `<div class="ru6-card ru6-setup">${dots}${inner}</div>`;
  }

  /* ---------- my card strip ---------- */
  function myCard() {
    return `<div class="ru6-my">
      <span class="ru6-my-av">${mySticker("stk-me")}</span>
      <span class="ru6-my-tx"><b>${escv(t("myCard"))}</b><i>${escv(LV[Number(S.level)] + " · " + goalName(S.goal) + " · " + S.topics.slice(0, 2).map(topicName).join(", "))}</i></span>
      <button type="button" class="ru6-edit" data-ru6="edit-card">${escv(t("edit"))}</button>
    </div>`;
  }

  /* ---------- deck ---------- */
  const remaining = () => ranked().filter((p) => S.passed.indexOf(p.id) < 0 && !S.likes[p.id]);
  function deckView() {
    const shown = remaining();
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
            <span class="ru6-person-av">${av(p.name, p.tone, p.shape, "stk-p")}<span class="ru6-ribbon">${escv(LV[p.lv])}</span></span>
            <span class="ru6-person-id"><b>${escv(p.name)}</b><i>${escv(city)}</i><span class="ru6-pills">${badge(ltxt)}${badge(goalName(p.goal))}</span></span>
          </div>
          <div class="ru6-person-body">
            <span class="ru6-lab">${escv(t("wants"))}</span>
            <div class="ru6-topicrow">${topicChips(p.topics)}</div>
            <span class="ru6-lab ru6-lab2">${escv(t("voice"))}</span>
            <div class="ru6-voice"><span class="ru6-voice-ic" aria-hidden="true">${micIcon}</span><span class="ru6-wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span><b>${escv(p.line.ru)}</b>${showTr() ? `<i>${escv(p.line.tr)}</i><i>${escv(p.line.en)}</i>` : ""}${TTS ? `<button type="button" class="ru6-speak" data-ru6="speak" data-text="${escv(p.line.ru)}" aria-label="${escv(t("listen"))}">${speakerIcon}</button>` : ""}</div>
          </div>
          <div class="ru6-actions">
            <button type="button" class="ru6-pass" data-ru6="pass" aria-label="${escv(t("pass"))}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><span>${escv(t("pass"))}</span></button>
            <button type="button" class="ru6-like" data-ru6="like" aria-label="${escv(t("like"))}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20s-7.5-4.7-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.3-7.5 10-7.5 10Z" fill="currentColor"/></svg><span>${escv(t("like"))}</span></button>
          </div>
        </div>
      </div>`;
    }
    const mates = Object.keys(S.matches).filter((id) => S.matches[id] && partner(id));
    const rail = mates.length ? `<div class="ru6-rail"><span class="ru6-rail-h">${escv(t("matches"))}</span><div class="ru6-rail-row">${mates.map((id) => {
      const q = partner(id);
      return `<button type="button" class="ru6-mate" data-ru6="open" data-id="${id}"><span class="ru6-mate-av">${av(q.name, q.tone, q.shape, "stk-m")}</span><b>${escv(q.name)}</b></button>`;
    }).join("")}</div></div>` : `<p class="ru6-note">${escv(t("noMatches"))}</p>`;
    const pos = shown.length ? (S.idx % shown.length) + 1 : 0;
    const strip = `<div class="ru6-strip">
      <div><b>${learnedCount()}</b><span>${escv(t("wordsLearned"))}</span></div>
      <div><b>${Object.keys(S.matches).length}</b><span>${escv(t("partnersCount"))}</span></div>
      <div><b>${S.talks || 0}</b><span>${escv(t("talksDone"))}</span></div>
    </div>`;
    return `${strip}${my}
      <div class="ru6-sec-h ru6-sec-h2"><b>${escv(t("partners"))}</b><span class="ru6-kicker">${escv(t("round"))} ${S.round}${shown.length ? " · " + pos + "/" + shown.length : ""}</span></div>
      ${card}
      <p class="ru6-note ru6-sample">${escv(t("sample"))}</p>
      ${rail}`;
  }

  /* ---------- prep note ---------- */
  function prepView(chat, pid) {
    const pack = PACKS[chat.topic] || PACKS.intro;
    const ls = LESSONS[chat.topic] || LESSONS.intro;
    const easy = Number(S.level) <= 1;
    const tr = lessonTr || (showTr() && easy);
    const words = pack.words.concat(ls.words2 || []).map((x) =>
      `<span class="ru6-word"><b>${escv(x.ru)}</b>${tr ? `<i>${escv(x.tr)}</i>` : ""}<em>${escv(x.en)}</em>${TTS ? `<button type="button" class="ru6-word-play" data-ru6="speak" data-text="${escv(x.ru)}" aria-label="${escv(t("listen"))}"><svg viewBox="0 0 24 24" fill="none"><path d="M5 9.5h3.5L13 5v14l-4.5-4.5H5v-5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>` : ""}</span>`).join("");
    const phrases = [pack.phrase].concat(pack.stages.map((s) => s.say)).slice(0, 3);
    const phraseRows = phrases.map((x) => `<div class="ru6-phrow"><b>${escv(x.ru)}</b>${tr ? `<i>${escv(x.tr)}</i>` : ""}<em>${escv(x.en)}</em>${TTS ? `<button type="button" class="ru6-word-play" data-ru6="speak" data-text="${escv(x.ru)}" aria-label="${escv(t("listen"))}"><svg viewBox="0 0 24 24" fill="none"><path d="M5 9.5h3.5L13 5v14l-4.5-4.5H5v-5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>` : ""}</div>`).join("");
    const tasks = (ls.tasks || []).map((task, i) => {
      const key = chat.topic + ":" + i;
      const picked = taskAnswers[key];
      const opts = task.opts.map((o, j) => {
        const ok = picked !== undefined && j === task.a;
        const bad = picked === j && j !== task.a;
        return `<button type="button" class="ru6-opt${ok ? " ok" : ""}${bad ? " bad" : ""}" data-ru6="task" data-task="${i}" data-opt="${j}"><b>${escv(o.ru)}</b>${tr ? `<i>${escv(o.tr)}</i>` : ""}</button>`;
      }).join("");
      const fb = picked === undefined ? "" :
        `<div class="ru6-fb ${picked === task.a ? "ok" : "bad"}"><b>${escv(picked === task.a ? t("correct") : t("wrong"))}</b><p>${escv(task.why.en)}</p><div class="ru6-ans"><b>${escv(task.opts[task.a].ru)}</b><em>${escv(task.opts[task.a].en)}</em></div></div>`;
      return `<div class="ru6-task"><p>${escv(task.q.ru)}</p><em>${escv(task.q.en)}</em><div class="ru6-opts">${opts}</div>${fb}</div>`;
    }).join("");
    return `<button type="button" class="ru6-back ru6-back-top" data-ru6="back-chat" aria-label="${escv(t("back"))}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 5-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    <div class="ru6-card ru6-prep">
      <div class="ru6-prep-h"><span class="ru6-silver" aria-hidden="true">H</span><b>${escv(t("s3"))}</b></div>
      <div class="ru6-topic-line"><span class="ru6-lab">${escv(t("topicToday"))}</span><b>${escv(topicName(chat.topic))}</b>
        <button type="button" class="ru6-topic-change" data-ru6="topic-toggle">${escv(t("changeTopic"))}</button>
      </div>
      ${showTopics ? `<div class="ru6-chips ru6-chips-sm">${TOPICS.map((k) => `<button type="button" class="ru6-chip${k === chat.topic ? " on" : ""}" data-ru6="topic" data-topic="${k}">${escv(topicName(k))}</button>`).join("")}</div>` : ""}
      <div class="ru6-prep-blk"><span class="ru6-lab">${escv(t("read"))}</span>
        <p class="ru6-read">${escv(ls.read.ru)}${TTS ? `<button type="button" class="ru6-speak ru6-speak-inline" data-ru6="speak" data-text="${escv(ls.read.ru)}" aria-label="${escv(t("listen"))}">${speakerIcon}</button>` : ""}</p>
        ${tr ? `<div class="ru6-read-tr"><em>${escv(ls.read.en)}</em></div>` : ""}
        <button type="button" class="ru6-tr-toggle" data-ru6="tr-toggle">${escv(tr ? t("hideTr") : t("showTr"))}</button>
      </div>
      <div class="ru6-prep-blk"><span class="ru6-lab">${escv(t("words"))}</span><div class="ru6-words">${words}</div></div>
      <div class="ru6-prep-blk"><span class="ru6-lab">${escv(t("grammar"))}</span><p>${escv(pack.gram.ru)}</p>
        <div class="ru6-gram2"><b>${escv(ls.gram2.ru)}</b></div>
        ${tr ? `<em>${escv(pack.gram.en)} ${escv(ls.gram2.en)}</em>` : ""}
      </div>
      <div class="ru6-prep-blk"><span class="ru6-lab">${escv(t("useful"))}</span>${phraseRows}
        ${SR ? `<button type="button" class="ru6-say" data-ru6="say-phrase">${micIcon}${escv(t("sayPhrase"))}</button>` : ""}
        ${phraseResult ? `<p class="ru6-phrase-result">${escv(phraseResult)}</p>` : ""}
      </div>
      <div class="ru6-prep-blk"><span class="ru6-lab">${escv(t("culture"))}</span><p>${escv(ls.culture.ru)}</p>${tr ? `<em>${escv(ls.culture.en)}</em>` : ""}</div>
      <div class="ru6-prep-blk"><span class="ru6-lab">${escv(t("tasks"))}</span>${tasks}</div>
      <button type="button" class="ru6-cta" data-ru6="begin">${escv(t("toWords"))}</button>
    </div>`;
  }

  /* ---------- word training: the gate before chat ---------- */
  function trainView() {
    if (!trainPid || !partner(trainPid)) trainPid = Object.keys(S.matches).filter((id) => partner(id))[0] || null;
    const done = learnedSet(), pct = Math.max(0, Math.min(100, Math.round(done / 10 * 100)));
    const wd = nextWord();
    const pid = chatId || trainPid;
    const topic = (pid && S.chats[pid] && S.chats[pid].topic) || "intro";
    const body = done >= 10
      ? `<div class="ru6-train-done"><span class="ru6-silver" aria-hidden="true">H</span><b>${escv(t("wrap"))}</b>
           <p>${escv(t("learned"))}: 10 / 10</p>
           <button type="button" class="ru6-cta" data-ru6="to-chat">${escv(t("goChat"))}</button></div>`
      : `<div class="ru6-train-card"><span class="ru6-lab">${escv(t("topicWord"))} · ${escv(topicName(topic))}</span>
           <b class="ru6-bigword">${escv(wd.ru)}</b>
           ${showTr() ? `<i class="ru6-train-tr">${escv(wd.tr)}</i><em class="ru6-train-en">${escv(wd.en)}</em>` : ""}
           <div class="ru6-train-tools">
             ${TTS ? `<button type="button" class="ru6-speak" data-ru6="speak" data-text="${escv(wd.ru)}" aria-label="${escv(t("listen"))}">${speakerIcon}</button>` : ""}
             ${SR ? `<button type="button" class="ru6-say" data-ru6="say-word">${micIcon}${escv(t("sayWord"))}</button>` : ""}
           </div>
           ${trainMsg ? `<p class="ru6-train-msg">${escv(trainMsg)}</p>` : ""}
           <div class="ru6-train-actions">
             <button type="button" class="ru6-cta" data-ru6="know">${escv(t("know"))}</button>
             <button type="button" class="ru6-text-btn2" data-ru6="skip-word">${escv(t("againWord"))}</button>
           </div></div>`;
    return `<button type="button" class="ru6-back ru6-back-top" data-ru6="back-prep" aria-label="${escv(t("back"))}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 5-7 7 7 7" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <div class="ru6-card ru6-train">
        <div class="ru6-prep-h"><span class="ru6-silver" aria-hidden="true">H</span><b>${escv(t("wordStep"))} · ${escv(t("cycle"))} ${S.cycle}</b></div>
        <div class="ru6-progress"><span style="width:${pct}%"></span></div>
        <p class="ru6-progress-lab">${done} / 10 · ${escv(t("bankSize", { n: levelBank().length }))}</p>
        ${body}
        <p class="ru6-note">${escv(t("ruOnly"))}</p>
      </div>`;
  }

  /* ---------- chat ---------- */
  function msgRow(m) {
    if (m.who === "me") {
      if (m.voice) {
        const v = voiceMsgs[m.voice];
        const dur = v ? v.dur : 0;
        return `<div class="ru6-msg ru6-msg-me"><button type="button" class="ru6-vmsg" data-ru6="play-voice" data-id="${escv(m.voice)}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg><span class="ru6-vbars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span><span class="ru6-vdur">${dur}s</span></button>${m.text ? `<b>${escv(m.text)}</b>` : ""}</div>`;
      }
      return `<div class="ru6-msg ru6-msg-me"><b>${escv(m.text)}</b></div>`;
    }
    return `<div class="ru6-msg ru6-msg-p"><span class="ru6-msg-av">${av(m.name || "partner", m.tone || "graphite", m.shape || 0, "stk-c")}</span>
      <span class="ru6-msg-body"><b>${escv(m.text)}</b>${TTS && m.text ? `<button type="button" class="ru6-speak ru6-speak-msg" data-ru6="speak" data-text="${escv(m.text)}" aria-label="${escv(t("listen"))}">${speakerIcon}</button>` : ""}</span></div>`;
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
      <span class="ru6-live">${escv(t("ruOnly"))}</span>
      ${TTS ? `<button type="button" class="ru6-auto${autoListen ? " on" : ""}" data-ru6="auto-listen" aria-pressed="${autoListen}" aria-label="${escv(t("autoListen"))}">${speakerIcon}</button>` : ""}
    </div>`;
    const wrap = chat.done ? `<div class="ru6-wrap"><span class="ru6-silver" aria-hidden="true">H</span><b>${escv(t("wrap"))}</b><p>${escv(pack.gram.ru)}</p><div class="ru6-topicrow">${pack.words.slice(0, 3).map((x) => `<span class="ru6-tchip">${escv(x.ru)}</span>`).join("")}</div><button type="button" class="ru6-cta" data-ru6="next-partner">${escv(t("nextPartner"))}</button></div>` : "";
    return `${head}
      <div class="ru6-chat-prep"><button type="button" data-ru6="prep-toggle">${escv(t("prep"))}<span aria-hidden="true">›</span></button></div>
      <div class="ru6-thread" id="ru6-thread">${chat.msgs.map(msgRow).join("")}${wrap}</div>
      <div class="ru6-suggest"><span class="ru6-lab">${escv(t("hint"))}</span><button type="button" class="ru6-sug" data-ru6="suggest">${escv(suggest.ru)}</button></div>
      ${recording ? `<p class="ru6-rec-hint">${escv(t("recording"))}</p>` : ""}
      <div class="ru6-compose">${SR ? `<button type="button" class="ru6-dictate${recording ? " rec" : ""}" data-ru6="record-voice" aria-label="${escv(t("dictate"))}">${micIcon}</button>` : ""}<input id="ru6-in" maxlength="240" autocomplete="off" placeholder="${escv(t("typeRu"))}" /><button type="button" data-ru6="send" aria-label="${escv(t("send"))}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12 20 4l-4.5 8L20 20 4 12Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M15.5 12H4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>
      ${voiceErr ? `<p class="ru6-voiceerr">${escv(voiceErr)}</p>` : ""}`;
  }

  /* ---------- match overlay ---------- */
  function matchOverlay() {
    const p = partner(overlay.id);
    if (!p) return "";
    return `<div class="ru6-ovl"><div class="ru6-ovl-card">
      <span class="ru6-ovl-avs"><span>${mySticker("stk-o")}</span><span>${av(p.name, p.tone, p.shape, "stk-o")}</span></span>
      <b>${escv(t("match"))}</b><p>${escv(t("matchSub", { n: p.name }))}</p>
      <button type="button" class="ru6-cta" data-ru6="ovl-start">${escv(t("startLesson"))}</button>
      <button type="button" class="ru6-text-btn" data-ru6="ovl-later">${escv(t("later"))}</button>
    </div></div>`;
  }

  /* ---------- one visible path: Card -> Match -> Lesson -> Words -> Talk ---------- */
  function stepsView() {
    const at = { setup: 0, feed: 1, prep: 2, train: 3, chat: 4 }[view] || 0;
    const names = [t("s1"), t("s2"), t("s3"), t("s4"), t("s5")];
    return `<div class="ru6-steps" aria-label="Study path">${names.map((n, i) =>
      `<span class="ru6-step${i === at ? " now" : ""}${i < at ? " past" : ""}"><b>${i < at ? "✓" : i + 1}</b><i>${escv(n)}</i></span>`).join("")}</div>`;
  }

  /* ---------- render ---------- */
  let lastView = null;
  function render(keepFocus) {
    if (lastView !== view) { lastView = view; window.scrollTo({ top: 0, behavior: "auto" }); }
    paintChrome();
    let body;
    if (view === "setup") body = setupView();
    else if (view === "chat") body = chatView(chatId);
    else if (view === "prep") body = prepView(S.chats[chatId] || { topic: "intro" }, chatId);
    else if (view === "train") body = trainView();
    else body = deckView();
    root.innerHTML = `<div class="ru6">${stepsView()}${body}${overlay ? matchOverlay() : ""}</div>`;
    if (autoListen && view === "chat" && chatId && S.chats[chatId]) {
      const msgs = S.chats[chatId].msgs, last = msgs[msgs.length - 1];
      if (last && last.who === "p" && last.text && last.text !== lastSpoken) {
        lastSpoken = last.text; speak(last.text);
      }
    }
    if (view === "chat" && keepFocus) {
      const input = document.getElementById("ru6-in");
      if (input) { input.focus(); const th = document.getElementById("ru6-thread"); if (th) th.scrollTop = th.scrollHeight; }
    }
  }

  /* ---------- chat engine ---------- */
  function pmsg(p, text, more) {
    return Object.assign({ who: "p", name: p.name, tone: p.tone, shape: p.shape, text: text.ru }, more || {});
  }
  function ensureChat(pid, topic) {
    if (S.chats[pid]) return;
    const p = partner(pid);
    if (!p) return;
    const use = topic || p.topics[0] || "intro", pk = PACKS[use] || PACKS.intro;
    S.chats[pid] = { topic: use, stage: 0, done: false, msgs: [pmsg(p, pk.stages[0].ask)] };
    save();
  }
  function startChat(pid, topic) {
    const p = partner(pid);
    if (!p) return;
    if (!isTrained()) { trainPid = pid; trainMsg = ""; view = "train"; render(); return; }
    ensureChat(pid, topic);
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
  function send(textOverride, alreadyAdded) {
    if (!chatId) return;
    const input = document.getElementById("ru6-in");
    const text = (textOverride !== undefined ? textOverride : (input ? input.value : "")).trim();
    if (!text) return;
    const ch = S.chats[chatId], p = partner(chatId);
    if (!ch || !p) return;
    if (!alreadyAdded) ch.msgs.push({ who: "me", text });
    const pack = PACKS[ch.topic] || PACKS.intro;
    const st = Math.min(ch.stage, pack.stages.length - 1);
    const hasCyr = /[\u0400-\u04FF]/.test(text);
    const hasOther = /[A-Za-z]/.test(text);
    if (!hasCyr || hasOther) {
      ch.msgs.push(pmsg(p, { ru: "Только русский. Нажми фразу ниже." }));
      save(); render(true); return;
    }
    if (text.replace(/[^\u0400-\u04FF]/g, "").length < 3) {
      ch.msgs.push(pmsg(p, { ru: "Немного длиннее. Используй слова из урока." }));
      save(); render(true); return;
    }
    const hit = pack.stages[st].key.some((k) => text.toLowerCase().indexOf(k) >= 0);
    if (hit) {
      ch.stage = st + 1;
      if (ch.stage >= pack.stages.length) {
        ch.done = true;
        S.talks = (Number(S.talks) || 0) + 1;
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
      S.level = Number(b.dataset.ru6Level);
      if (view === "setup" && setupStep === 0) setupStep = 1;
      save(); render(); return;
    }
    if (b.dataset.ru6Goal) {
      S.goal = S.goal === b.dataset.ru6Goal ? "" : b.dataset.ru6Goal;
      if (view === "setup" && setupStep === 1 && S.goal) setupStep = 2;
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
        revealed = false; phraseResult = ""; sayGoal = null; save(); render(true);
      }
      return;
    }
    if (b.dataset.id && act === "open") {
      overlay = null; chatId = b.dataset.id; trainPid = chatId;
      if (!isTrained()) { ensureChat(chatId); view = "prep"; }
      else view = "chat";
      render(); return;
    }
    switch (act) {
      case "save-card":
        if (!S.goal) S.goal = "friends";
        if (!S.topics.length) S.topics = ["intro"];
        S.done = true; S.idx = 0; save(); view = "feed"; render(); break;
      case "edit-card": setupStep = 0; view = "setup"; render(); break;
      case "setup-next":
        if (setupStep === 2 && !S.topics.length) break;
        setupStep = Math.min(4, setupStep + 1); render(); break;
      case "stk-tone": S.sticker.tone = b.dataset.tone; save(); render(); break;
      case "stk-shape": S.sticker.shape = Number(b.dataset.shape) || 0; save(); render(); break;
      case "pass": S.idx++; save(); render(); break;
      case "like": {
        const d = document.querySelector(".ru6-deck[data-pid]");
        const id = d && d.dataset.pid;
        if (id) {
          S.likes[id] = true; S.matches[id] = true;
          if (!remaining().length) { S.likes = {}; S.round = (Number(S.round) || 1) + 1; }
          S.idx = 0; save(); overlay = { type: "match", id }; render();
        }
        break;
      }
      case "ovl-start": {
        const id = overlay && overlay.id;
        overlay = null;
        if (id) { trainPid = id; chatId = id; ensureChat(id); view = "prep"; }
        render();
        break;
      }
      case "ovl-later": overlay = null; render(); break;
      case "again": S.passed = []; S.likes = {}; S.idx = 0; save(); render(); break;
      case "back": view = "feed"; chatId = null; render(); break;
      case "back-chat": view = "chat"; render(); break;
      case "prep-toggle": view = "prep"; render(); break;
      case "begin": trainPid = chatId; trainMsg = ""; activeWords = null; view = "train"; render(); break;
      case "back-prep": view = "prep"; render(); break;
      case "topic-toggle": showTopics = !showTopics; render(); break;
      case "know": {
        const wd = nextWord();
        if (wd) { S.learned[wd.ru] = true; delete skipped[wd.ru]; save(); }
        trainMsg = ""; render(); break;
      }
      case "skip-word": {
        const wd = nextWord();
        if (wd) skipped[wd.ru] = true;
        trainMsg = ""; render(); break;
      }
      case "say-word": dictate(); break;
      case "say-phrase": {
        const chp = S.chats[chatId] ? PACKS[S.chats[chatId].topic] : PACKS.intro;
        sayGoal = (chp || PACKS.intro).phrase.ru; phraseResult = ""; voiceErr = ""; dictate();
        break;
      }
      case "to-chat": {
        if (trainPid && isTrained()) startChat(trainPid, S.chats[trainPid] ? S.chats[trainPid].topic : null);
        break;
      }

      case "reveal": revealed = true; render(true); break;
      case "tr-toggle": lessonTr = !lessonTr; render(true); break;
      case "jump": {
        const sec = root.querySelector("#ru6-sec-" + b.dataset.sec);
        if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
        break;
      }
      case "task": {
        if (b.dataset.task === undefined || b.dataset.opt === undefined) break;
        const tp = chatId && S.chats[chatId] ? S.chats[chatId].topic : "intro";
        taskAnswers[tp + ":" + b.dataset.task] = Number(b.dataset.opt);
        render(true);
        break;
      }
      case "suggest": {
        const input = document.getElementById("ru6-in");
        const txt = ((b.childNodes[0] && b.childNodes[0].textContent) || b.textContent).trim();
        if (input && chatId) { input.value = txt; input.focus(); }
        break;
      }
      case "speak": speak(b.dataset.text || ""); break;
      case "auto-listen":
        autoListen = !autoListen;
        if (!autoListen) { try { window.speechSynthesis.cancel(); } catch (_) {} }
        lastSpoken = "";
        render(true);
        break;
      case "record-voice": recordVoice(); break;
      case "play-voice": playVoice(b.dataset.id, b); break;
      case "send": send(); break;
      case "next-partner":
        S.idx = (Number(S.idx) || 0) + 1;
        chatId = null; view = "feed"; save(); render();
        break;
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
