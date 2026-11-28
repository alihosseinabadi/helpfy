/* ============================================================================
   Helpfy · Guided courses for the Courses tab (School 21 format)
   Appends the 9 catalogue courses (c1–c9) to window.EDU_COURSES so every
   course card opens the same About / Learn / Project experience as the
   Unsupervised Learning course. Deep content: c1, c6, c8. The remaining
   courses carry a full About page, a roadmap, studied elements and a capstone.
   Block types & course shape: see the header of edu-tut-data.js.
   ============================================================================ */
(function () {
  "use strict";

  var S = window.EDU_PART_SPECS || (window.EDU_PART_SPECS = {});
  S.lang = S.lang || { label: { en: "Language" } };
  S.med = S.med || { label: { en: "Medicine" } };
  S.aimed = S.aimed || { label: { en: "AI in medicine" } };
  S.phys = S.phys || { label: { en: "Physics" } };
  S.eng = S.eng || { label: { en: "Engineering" } };
  S.clin = S.clin || { label: { en: "Clinical practice" } };

  var EDU = window.EDU_COURSES || (window.EDU_COURSES = []);
  function add(c) { for (var i = 0; i < EDU.length; i++) { if (EDU[i].id === c.id) return; } EDU.push(c); }

  /* ==================================================================== c1 */
  var c1 = {
    id: "c1", spec: "lang", code: "RU \u00b7 A1",
    title: { en: "Russian A1 \u2014 Starter" },
    level: { en: "Beginner (A1)" }, workload: { en: "~9 h" },
    summary: { en: "Read the Cyrillic alphabet, greet people, count, order in a caf\u00e9 and build your first Russian sentences \u2014 the exam-style way." },
    description: { en: "A complete beginner course that takes you from \u201cI cannot read a word\u201d to holding a short everyday conversation. You learn the 33 letters honestly (including the look-alikes and the sounds they share with Latin), the real greetings Russians use, how to say your name and where you are from, the numbers you need for prices and time, and a first survival set of caf\u00e9 and shopping phrases. Every element pairs a rule with a spoken example, a common trap, and a short check \u2014 then you prove it with a recorded capstone." },
    info: {
      type: { en: "Guided course + capstone" },
      xp: 1200,
      skills: [
        { name: { en: "Reading Cyrillic" }, xp: 300, elements: [0] },
        { name: { en: "Everyday conversation" }, xp: 350, elements: [1, 3] },
        { name: { en: "Numbers & telling time" }, xp: 250, elements: [2] },
        { name: { en: "Listening & pronunciation" }, xp: 300, elements: [0, 1] }
      ],
      stats: [
        { k: "Elements", v: "4" },
        { k: "Capstone project", v: "1" },
        { k: "Total XP", v: "1200" },
        { k: "Est. workload", v: "~9 h" },
        { k: "Learners", v: "3.4k" },
        { k: "Level", v: "Beginner (A1)" }
      ]
    },
    roadmap: [
      { t: "The Cyrillic alphabet", d: "All 33 letters, the ten vowels, the false friends, and how to read your first real words." },
      { t: "Greetings & introductions", d: "Hello and goodbye, your name, where you are from, and the polite register." },
      { t: "Numbers & telling time", d: "Counting to one hundred, prices, and asking and answering the time." },
      { t: "At the caf\u00e9 and shops", d: "Ordering, asking how much, and the phrases that keep a conversation going." }
    ],
    parts: [
      {
        id: "a1", n: 1, title: "The Cyrillic alphabet",
        goal: "Be able to read and pronounce every Cyrillic letter before you learn a single phrase. Reading is the gateway to everything else in Russian.",
        sections: [
          { num: "1.1", title: "What Cyrillic actually is", blocks: [
            { lead: "Russian is written in the Cyrillic alphabet. It is not a code you have to memorise blindly \u2014 it is a system with a clear internal logic." },
            { p: "There are exactly **33 letters**. They fall into three groups:" },
            { ul: ["**10 vowels**: \u0430 \u0435 \u0451 \u0438 \u043e \u0443 \u044b \u044d \u044e \u044f", "**21 consonants**: \u0431 \u0432 \u0433 \u0434 \u0436 \u0437 \u0439 \u043a \u043b \u043c \u043d \u043f \u0440 \u0441 \u0442 \u0444 \u0445 \u0446 \u0447 \u0448 \u0449", "**2 signs**: \u044a (hard sign) and \u044c (soft sign) \u2014 they have no sound of their own"] },
            { callout: { k: "important", body: "The two signs never carry a sound. \u044a only appears after a prefix; \u044c usually softens the consonant before it. If you try to pronounce a sign, you are already off track." } },
            { p: "The good news: once you can read, Russian pronunciation is almost fully predictable. English makes you guess; Russian mostly does not." }
          ] },
          { num: "1.2", title: "The false friends", blocks: [
            { p: "Five letters look exactly like Latin letters but make different sounds. These are the single most common source of error for beginners." },
            { table: { head: ["Letter", "Looks like", "Actually sounds", "Example"], rows: [["\u0412 \u0432", "B", "v", "\u0432\u043e\u0434\u0430 \u2014 vada (water)"], ["\u041d \u043d", "H", "n", "\u043d\u043e\u0441 \u2014 nos (nose)"], ["\u0420 \u0440", "P", "r (rolled)", "\u0440\u044b\u0431\u0430 \u2014 ryba (fish)"], ["\u0421 \u0441", "C", "s", "\u0441\u043e\u043a \u2014 sok (juice)"], ["\u0423 \u0443", "Y", "u", "\u0443\u0442\u0440\u043e \u2014 utra (morning)"]] } },
            { callout: { k: "trick", title: "The one rule that saves you", body: "Say the **sound**, never the Latin name. \u0412 is always v, \u041d is always n, \u0420 is always a rolled r, \u0421 is always s, \u0423 is always u." } }
          ] },
          { num: "1.3", title: "Vowels and the soft sign", blocks: [
            { p: "Vowels split into \u201chard\u201d and \u201csoft\u201d. The soft vowels \u044f \u0435 \u0451 \u044e \u0438 do two jobs at once: they carry a sound and they soften the consonant before them." },
            { table: { head: ["Hard", "Soft pair", "Sound"], rows: [["\u0430", "\u044f", "a / ya"], ["\u044d", "\u0435", "e / ye"], ["\u043e", "\u0451", "o / yo"], ["\u0443", "\u044e", "u / yu"], ["\u044b", "\u0438", "y / ee"]] } },
            { p: "The soft sign \u044c does the same softening on its own, with no vowel: \u0441\u043e\u043b\u044c (sol \u2014 salt) ends in a soft l, not a separate sound." },
            { callout: { k: "remember", body: "Learn letters in **sound groups**, not alphabet order. \u0411\u0432\u0433\u0434\u0436\u0437 in reading order tells you nothing; v-g-d-zh-z as sounds tells you how the language works." } },
            { ex: { t: "Read your first words", body: "Apply the false-friend rule and the vowels:", result: "\u043c\u0430\u043c\u0430 = mama \u00b7 \u043f\u0430\u043f\u0430 = papa \u00b7 \u0434\u043e\u043c = dom \u00b7 \u043a\u043e\u0442 = kot \u00b7 \u0441\u044b\u043d = syn" } }
          ] }
        ],
        remember: [
          "33 letters: 10 vowels, 21 consonants, 2 silent signs.",
          "\u0412=v, \u041d=n, \u0420=rolled r, \u0421=s, \u0423=u \u2014 these look Latin but are not.",
          "Soft vowels (\u044f \u0435 \u0451 \u044e \u0438) soften the consonant before them.",
          "Russian spelling is nearly phonetic \u2014 reading is a learnable skill, not a lottery."
        ],
        quiz: { intro: "Choose the answer you can defend by rule, not by feeling.", questions: [
          { q: "How many letters are in the Russian alphabet, and how many are vowels?", options: ["31 letters, 10 vowels", "33 letters, 10 vowels", "33 letters, 12 vowels", "26 letters, 10 vowels"], answer: 1, explain: "33 total: 10 vowels, 21 consonants and 2 signs.", fix: "Vowels: \u0430 \u0435 \u0451 \u0438 \u043e \u0443 \u044b \u044d \u044e \u044f." },
          { q: "The Russian letter \u0420 most often sounds like which Latin sound?", options: ["p as in pen", "a rolled r", "f as in fan", "silent"], answer: 1, explain: "\u0420 is an r, usually rolled \u2014 not a p.", fix: "Look-alikes change sound: \u0420=r, \u0412=v, \u041d=n, \u0421=s, \u0423=u." },
          { q: "Which pair is a hard vowel with its soft partner?", options: ["\u0430 \u2014 \u044f", "\u0431 \u2014 \u0432", "\u044a \u2014 \u044c", "\u043a \u2014 \u0433"], answer: 0, explain: "\u0430 is hard, \u044f is its soft partner.", fix: "Hard/soft vowel pairs: \u0430/\u044f, \u044d/\u0435, \u043e/\u0451, \u0443/\u044e, \u044b/\u0438." } ] }
      },
      {
        id: "a2", n: 2, title: "Greetings & introductions",
        goal: "Hold the first thirty seconds of any conversation: hello, your name, where you are from, and goodbye \u2014 in the right register.",
        sections: [
          { num: "2.1", title: "Hello and goodbye", blocks: [
            { p: "Russian has two registers and they are not interchangeable. Choose the formal one with strangers, officials and anyone older." },
            { table: { head: ["Formal", "Informal", "Meaning"], rows: [["\u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439\u0442\u0435", "\u041f\u0440\u0438\u0432\u0435\u0442", "Hello / Hi"], ["\u0414\u043e\u0431\u0440\u043e\u0435 \u0443\u0442\u0440\u043e", "\u2014", "Good morning"], ["\u0414\u043e\u0431\u0440\u044b\u0439 \u0434\u0435\u043d\u044c", "\u2014", "Good afternoon"], ["\u0414\u043e\u0431\u0440\u044b\u0439 \u0432\u0435\u0447\u0435\u0440", "\u2014", "Good evening"], ["\u0414\u043e \u0441\u0432\u0438\u0434\u0430\u043d\u0438\u044f", "\u041f\u043e\u043a\u0430", "Goodbye / Bye"]] } },
            { callout: { k: "trick", title: "Exam trick", body: "\u041f\u0440\u0438\u0432\u0435\u0442 is **only** for friends and peers. To a teacher, a doctor or a shop assistant it sounds rude. When in doubt, use \u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439\u0442\u0435." } }
          ] },
          { num: "2.2", title: "Your name and where you are from", blocks: [
            { p: "Two frames carry almost every introduction. Learn them as fixed phrases first; grammar comes later." },
            { ul: ["**\u041c\u0435\u043d\u044f \u0437\u043e\u0432\u0443\u0442 \u2026** \u2014 My name is \u2026 (literally: they call me \u2026)", "**\u042f \u0438\u0437 \u2026** \u2014 I am from \u2026", "**\u041a\u0430\u043a \u0432\u0430\u0441 \u0437\u043e\u0432\u0443\u0442?** \u2014 What is your name? (formal)", "**\u041e\u0447\u0435\u043d\u044c \u043f\u0440\u0438\u044f\u0442\u043d\u043e** \u2014 Very nice to meet you"] },
            { ex: { t: "A full first exchange", body: "\u2014 \u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439\u0442\u0435! \u041a\u0430\u043a \u0432\u0430\u0441 \u0437\u043e\u0432\u0443\u0442?\n\u2014 \u041c\u0435\u043d\u044f \u0437\u043e\u0432\u0443\u0442 \u0410\u043d\u043d\u0430. \u0410 \u0432\u0430\u0441?\n\u2014 \u042f \u0410\u043b\u0435\u043a\u0441. \u042f \u0438\u0437 \u041a\u0430\u0437\u0430\u0445\u0441\u0442\u0430\u043d\u0430. \u041e\u0447\u0435\u043d\u044c \u043f\u0440\u0438\u044f\u0442\u043d\u043e!", result: "Hello! What is your name? \u2014 My name is Anna. And yours? \u2014 I am Alex. I am from Kazakhstan. Very nice to meet you!" } }
          ] },
          { num: "2.3", title: "The polite toolkit", blocks: [
            { p: "Four words unlock almost all everyday politeness." },
            { table: { head: ["Word", "Use", "Note"], rows: [["\u0421\u043f\u0430\u0441\u0438\u0431\u043e", "thank you", "add \u0431\u043e\u043b\u044c\u0448\u043e\u0435 for \u201cthanks a lot\u201d"], ["\u041f\u043e\u0436\u0430\u043b\u0443\u0439\u0441\u0442\u0430", "please / you are welcome", "answers \u0421\u043f\u0430\u0441\u0438\u0431\u043e too"], ["\u0418\u0437\u0432\u0438\u043d\u0438\u0442\u0435", "excuse me / sorry", "formal; \u0418\u0437\u0432\u0438\u043d\u0438 is informal"], ["\u041f\u0440\u043e\u0441\u0442\u0438\u0442\u0435", "forgive me / pardon", "a touch stronger"]] } },
            { callout: { k: "note", body: "\u041f\u043e\u0436\u0430\u043b\u0443\u0439\u0441\u0442\u0430 does double duty: it is both \u201cplease\u201d (when asking) and \u201cyou are welcome\u201d (when answering thanks). Context decides." } }
          ] }
        ],
        remember: [
          "\u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439\u0442\u0435 (formal) vs \u041f\u0440\u0438\u0432\u0435\u0442 (friends only).",
          "\u041c\u0435\u043d\u044f \u0437\u043e\u0432\u0443\u0442 \u2026 and \u042f \u0438\u0437 \u2026 cover almost every introduction.",
          "\u0421\u043f\u0430\u0441\u0438\u0431\u043e \u2194 \u041f\u043e\u0436\u0430\u043b\u0443\u0439\u0441\u0442\u0430 is the everyday thank-you exchange.",
          "Register is not optional in Russian \u2014 it signals respect."
        ],
        quiz: { intro: "Pick the phrase a Russian speaker would actually use.", questions: [
          { q: "You are introduced to your new professor. Which greeting is appropriate?", options: ["\u041f\u0440\u0438\u0432\u0435\u0442", "\u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439\u0442\u0435", "\u041f\u043e\u043a\u0430", "\u041a\u0430\u043a \u0434\u0435\u043b\u0430?"], answer: 1, explain: "Use the formal \u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439\u0442\u0435 with a professor.", fix: "\u041f\u0440\u0438\u0432\u0435\u0442 and \u041f\u043e\u043a\u0430 are for friends only." },
          { q: "Which phrase means \u201cMy name is \u2026\u201d?", options: ["\u042f \u0438\u0437 \u2026", "\u041c\u0435\u043d\u044f \u0437\u043e\u0432\u0443\u0442 \u2026", "\u041a\u0430\u043a \u0432\u0430\u0441 \u0437\u043e\u0432\u0443\u0442?", "\u041e\u0447\u0435\u043d\u044c \u043f\u0440\u0438\u044f\u0442\u043d\u043e"], answer: 1, explain: "\u041c\u0435\u043d\u044f \u0437\u043e\u0432\u0443\u0442 \u2026 literally means \u201cthey call me \u2026\u201d.", fix: "\u042f \u0438\u0437 = \u201cI am from\u201d; \u041a\u0430\u043a \u0432\u0430\u0441 \u0437\u043e\u0432\u0443\u0442? is the question." },
          { q: "Someone thanks you. The standard reply is\u2026", options: ["\u0418\u0437\u0432\u0438\u043d\u0438\u0442\u0435", "\u041f\u043e\u0436\u0430\u043b\u0443\u0439\u0441\u0442\u0430", "\u041f\u043e\u043a\u0430", "\u0417\u0434\u0440\u0430\u0432\u0441\u0442\u0432\u0443\u0439\u0442\u0435"], answer: 1, explain: "\u041f\u043e\u0436\u0430\u043b\u0443\u0439\u0441\u0442\u0430 answers \u0421\u043f\u0430\u0441\u0438\u0431\u043e.", fix: "\u041f\u043e\u0436\u0430\u043b\u0443\u0439\u0441\u0442\u0430 = \u201cplease\u201d and \u201cyou are welcome\u201d." } ] }
      },
      {
        id: "a3", n: 3, title: "Numbers & telling time",
        goal: "Count, understand prices, and ask and answer the time \u2014 the numbers that appear in every real transaction.",
        sections: [
          { num: "3.1", title: "Numbers 0\u201310", blocks: [
            { p: "Learn these ten by sound; everything larger is built from them." },
            { table: { head: ["#", "Russian", "Say"], rows: [["0", "\u043d\u043e\u043b\u044c", "nol"], ["1", "\u043e\u0434\u0438\u043d", "adin"], ["2", "\u0434\u0432\u0430", "dva"], ["3", "\u0442\u0440\u0438", "tree"], ["4", "\u0447\u0435\u0442\u044b\u0440\u0435", "chetyre"], ["5", "\u043f\u044f\u0442\u044c", "pyat"], ["6", "\u0448\u0435\u0441\u0442\u044c", "shest"], ["7", "\u0441\u0435\u043c\u044c", "sem"], ["8", "\u0432\u043e\u0441\u0435\u043c\u044c", "vosem"], ["9", "\u0434\u0435\u0432\u044f\u0442\u044c", "devyat"], ["10", "\u0434\u0435\u0441\u044f\u0442\u044c", "desyat"]] } },
            { callout: { k: "trick", title: "Exam trick", body: "\u043e\u0434\u0438\u043d changes with the noun: \u043e\u0434\u0438\u043d \u0447\u0430\u0441 (one hour) but \u043e\u0434\u043d\u0430 \u043a\u043d\u0438\u0433\u0430 (one book). At A1, learn the phrase, not the whole declension." } }
          ] },
          { num: "3.2", title: "Eleven to one hundred", blocks: [
            { p: "The teens add **-\u043d\u0430\u0434\u0446\u0430\u0442\u044c**; the tens add **-\u0434\u0446\u0430\u0442\u044c**. Compounds simply glue a unit to a ten with a soft hyphen sound." },
            { ul: ["11\u201314: \u043e\u0434\u0438\u043d\u043d\u0430\u0434\u0446\u0430\u0442\u044c, \u0434\u0432\u0435\u043d\u0430\u0434\u0446\u0430\u0442\u044c, \u0442\u0440\u0438\u043d\u0430\u0434\u0446\u0430\u0442\u044c, \u0447\u0435\u0442\u044b\u0440\u043d\u0430\u0434\u0446\u0430\u0442\u044c", "20/30/40 \u2026: \u0434\u0432\u0430\u0434\u0446\u0430\u0442\u044c, \u0442\u0440\u0438\u0434\u0446\u0430\u0442\u044c, \u0441\u043e\u0440\u043e\u043a (irregular!), \u043f\u044f\u0442\u044c\u0434\u0435\u0441\u044f\u0442", "21 = \u0434\u0432\u0430\u0434\u0446\u0430\u0442\u044c \u043e\u0434\u0438\u043d (twenty and one)", "100 = \u0441\u0442\u043e"] },
            { callout: { k: "important", body: "\u0421\u043e\u0440\u043e\u043a (40) is a famous irregular \u2014 it looks nothing like \u0434\u0432\u0430\u0434\u0446\u0430\u0442\u044c or \u043f\u044f\u0442\u044c\u0434\u0435\u0441\u044f\u0442. Memorise it as a word." } }
          ] },
          { num: "3.3", title: "Telling the time", blocks: [
            { p: "The core question is **\u041a\u043e\u0442\u043e\u0440\u044b\u0439 \u0447\u0430\u0441?** (What time is it?). In everyday speech Russians often say the hour and then the minutes." },
            { ul: ["\u041a\u043e\u0442\u043e\u0440\u044b\u0439 \u0447\u0430\u0441? \u2014 What time is it?", "\u0421\u0435\u0439\u0447\u0430\u0441 \u0434\u0432\u0430 \u0447\u0430\u0441\u0430 \u2014 It is two o'clock", "\u0421\u0435\u0439\u0447\u0430\u0441 \u043f\u044f\u0442\u044c \u043c\u0438\u043d\u0443\u0442 \u0442\u0440\u0435\u0442\u044c\u0435\u0433\u043e \u2014 It is five past two (lit. five minutes of the third)", "\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u0432\u0440\u0435\u043c\u0435\u043d\u0438? \u2014 What is the time? (also common)"] },
            { ex: { t: "At the station", body: "\u2014 \u0418\u0437\u0432\u0438\u043d\u0438\u0442\u0435, \u043a\u043e\u0442\u043e\u0440\u044b\u0439 \u0447\u0430\u0441?\n\u2014 \u0421\u0435\u0439\u0447\u0430\u0441 \u0447\u0435\u0442\u044b\u0440\u0435 \u0447\u0430\u0441\u0430.", result: "Excuse me, what time is it? \u2014 It is four o'clock." } }
          ] }
        ],
        remember: [
          "0\u201310 are the building blocks: \u043d\u043e\u043b\u044c \u2026 \u0434\u0435\u0441\u044f\u0442\u044c.",
          "Teens: -\u043d\u0430\u0434\u0446\u0430\u0442\u044c; tens: -\u0434\u0446\u0430\u0442\u044c; 40 = \u0441\u043e\u0440\u043e\u043a (irregular).",
          "\u041a\u043e\u0442\u043e\u0440\u044b\u0439 \u0447\u0430\u0441? = What time is it?",
          "\u0421\u0435\u0439\u0447\u0430\u0441 + number + \u0447\u0430\u0441\u0430 gives the hour."
        ],
        quiz: { intro: "Answer using the patterns from this element.", questions: [
          { q: "Which number is \u043f\u044f\u0442\u044c?", options: ["3", "5", "7", "9"], answer: 1, explain: "\u043f\u044f\u0442\u044c = five.", fix: "3=\u0442\u0440\u0438, 5=\u043f\u044f\u0442\u044c, 7=\u0441\u0435\u043c\u044c, 9=\u0434\u0435\u0432\u044f\u0442\u044c." },
          { q: "How do you say forty in Russian?", options: ["\u0447\u0435\u0442\u044b\u0440\u0435\u0434\u0446\u0430\u0442\u044c", "\u0441\u043e\u0440\u043e\u043a", "\u0441\u0442\u043e", "\u0434\u0432\u0430\u0434\u0446\u0430\u0442\u044c"], answer: 1, explain: "\u0421\u043e\u0440\u043e\u043a is the irregular word for forty.", fix: "It does not follow the -\u0434\u0446\u0430\u0442\u044c pattern \u2014 memorise it." },
          { q: "Which question asks the time?", options: ["\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u0441\u0442\u043e\u0438\u0442?", "\u041a\u043e\u0442\u043e\u0440\u044b\u0439 \u0447\u0430\u0441?", "\u041a\u0430\u043a \u0432\u0430\u0441 \u0437\u043e\u0432\u0443\u0442?", "\u0413\u0434\u0435 \u0432\u044b?"], answer: 1, explain: "\u041a\u043e\u0442\u043e\u0440\u044b\u0439 \u0447\u0430\u0441? literally asks \u201cwhich hour?\u201d.", fix: "\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u0441\u0442\u043e\u0438\u0442? asks the price." } ] }
      },
      {
        id: "a4", n: 4, title: "At the caf\u00e9 and shops",
        goal: "Complete a real transaction: order, ask the price, pay, and leave politely.",
        sections: [
          { num: "4.1", title: "Ordering", blocks: [
            { p: "The workhorse is **\u042f \u0445\u043e\u0447\u0443 \u2026** (I want \u2026). It is direct but perfectly normal in a caf\u00e9. A softer form is **\u041c\u043e\u0436\u043d\u043e \u2026?** (May I have \u2026 / Is it possible \u2026?)." },
            { table: { head: ["Russian", "Say"], rows: [["\u044f \u0445\u043e\u0447\u0443 \u043a\u043e\u0444\u0435", "ya khochu kofe \u2014 I want a coffee"], ["\u044f \u0445\u043e\u0447\u0443 \u0447\u0430\u0439", "ya khochu chai \u2014 I want tea"], ["\u043c\u043e\u0436\u043d\u043e \u043c\u0435\u043d\u044e?", "mozhna menyu \u2014 may I have the menu?"], ["\u0431\u0435\u0437 \u0441\u0430\u0445\u0430\u0440\u0430", "bez sakhara \u2014 without sugar"], ["\u0441 \u043c\u043e\u043b\u043e\u043a\u043e\u043c", "s malakom \u2014 with milk"]] } },
            { callout: { k: "note", body: "\u043c\u043e\u043b\u043e\u043a\u043e in the phrase \u0441 \u043c\u043e\u043b\u043e\u043a\u043e\u043c changes its ending. Learn the whole phrase \u0441 \u043c\u043e\u043b\u043e\u043a\u043e\u043c as a block." } }
          ] },
          { num: "4.2", title: "Asking the price", blocks: [
            { p: "One question covers almost every shop: **\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u044d\u0442\u043e \u0441\u0442\u043e\u0438\u0442?** (How much does this cost?)." },
            { ul: ["\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u044d\u0442\u043e \u0441\u0442\u043e\u0438\u0442? \u2014 How much is this?", "\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u0441 \u043c\u0435\u043d\u044f? \u2014 How much do I owe? (in a caf\u00e9)", "\u042d\u0442\u043e \u0434\u043e\u0440\u043e\u0433\u043e \u2014 That is expensive", "\u0414\u0430\u0439\u0442\u0435, \u043f\u043e\u0436\u0430\u043b\u0443\u0439\u0441\u0442\u0430 \u2014 Please give me (that)"] },
            { ex: { t: "Paying", body: "\u2014 \u0421\u043a\u043e\u043b\u044c\u043a\u043e \u0441 \u043c\u0435\u043d\u044f?\n\u2014 \u0421\u0442\u043e \u043f\u044f\u0442\u044c\u0434\u0435\u0441\u044f\u0442 \u0440\u0443\u0431\u043b\u0435\u0439.\n\u2014 \u041f\u043e\u0436\u0430\u043b\u0443\u0439\u0441\u0442\u0430.", result: "How much do I owe? \u2014 One hundred fifty rubles. \u2014 Here you are." } }
          ] },
          { num: "4.3", title: "Closing politely", blocks: [
            { p: "A transaction is not finished until you say goodbye. These four lines end almost any encounter naturally." },
            { ul: ["\u0421\u043f\u0430\u0441\u0438\u0431\u043e, \u0431\u043e\u043b\u044c\u0448\u043e\u0435! \u2014 Thanks a lot!", "\u0412\u0441\u0451 \u0431\u044b\u043b\u043e \u0432\u043a\u0443\u0441\u043d\u043e \u2014 Everything was delicious", "\u0414\u043e \u0441\u0432\u0438\u0434\u0430\u043d\u0438\u044f! \u2014 Goodbye!", "\u0412\u0441\u0435\u0433\u043e \u0434\u043e\u0431\u0440\u043e\u0433\u043e! \u2014 All the best!"] },
            { callout: { k: "remember", body: "Learn **phrases**, not single words. \u0421\u043a\u043e\u043b\u044c\u043a\u043e \u044d\u0442\u043e \u0441\u0442\u043e\u0438\u0442? works as a unit; assembling it word by word from grammar tables is slower and less accurate." } }
          ] }
        ],
        remember: [
          "\u042f \u0445\u043e\u0447\u0443 \u2026 orders; \u041c\u043e\u0436\u043d\u043e \u2026? asks more softly.",
          "\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u044d\u0442\u043e \u0441\u0442\u043e\u0438\u0442? covers price.",
          "\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u0441 \u043c\u0435\u043d\u044f? is the caf\u00e9 bill question.",
          "\u0414\u043e \u0441\u0432\u0438\u0434\u0430\u043d\u0438\u044f / \u0412\u0441\u0435\u0433\u043e \u0434\u043e\u0431\u0440\u043e\u0433\u043e close an encounter."
        ],
        quiz: { intro: "Use the phrases you would say in a real caf\u00e9.", questions: [
          { q: "You want to order a coffee. Which is most natural?", options: ["\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u044d\u0442\u043e \u0441\u0442\u043e\u0438\u0442?", "\u042f \u0445\u043e\u0447\u0443 \u043a\u043e\u0444\u0435", "\u0414\u043e \u0441\u0432\u0438\u0434\u0430\u043d\u0438\u044f", "\u041c\u0435\u043d\u044f \u0437\u043e\u0432\u0443\u0442 \u2026"], answer: 1, explain: "\u042f \u0445\u043e\u0447\u0443 \u043a\u043e\u0444\u0435 is the standard order.", fix: "\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u044d\u0442\u043e \u0441\u0442\u043e\u0438\u0442? asks the price." },
          { q: "\u201cHow much do I owe?\u201d in a caf\u00e9 is\u2026", options: ["\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u0441 \u043c\u0435\u043d\u044f?", "\u041a\u043e\u0442\u043e\u0440\u044b\u0439 \u0447\u0430\u0441?", "\u041a\u0430\u043a \u0432\u0430\u0441 \u0437\u043e\u0432\u0443\u0442?", "\u042f \u0438\u0437 \u2026"], answer: 0, explain: "\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u0441 \u043c\u0435\u043d\u044f? = how much from me.", fix: "For a shop item use \u0421\u043a\u043e\u043b\u044c\u043a\u043e \u044d\u0442\u043e \u0441\u0442\u043e\u0438\u0442?" },
          { q: "Which phrase politely asks for the menu?", options: ["\u041c\u043e\u0436\u043d\u043e \u043c\u0435\u043d\u044e?", "\u0421\u043a\u043e\u043b\u044c\u043a\u043e \u0441 \u043c\u0435\u043d\u044f?", "\u0412\u0441\u0451 \u0431\u044b\u043b\u043e \u0432\u043a\u0443\u0441\u043d\u043e", "\u041f\u0440\u0438\u0432\u0435\u0442"], answer: 0, explain: "\u041c\u043e\u0436\u043d\u043e \u043c\u0435\u043d\u044e? = \u201cMay I have the menu?\u201d", fix: "\u041c\u043e\u0436\u043d\u043e \u2026? is the soft request frame." } ] }
      }
    ],
    project: {
      title: "Record a one-minute self-introduction in Russian",
      git: "https://github.com/helpfy/ru-a1-capstone",
      gitNote: "Fork the template, add your audio file and a transcript, then submit the link.",
      statement: [
        { p: "Produce one recorded audio file (60\u201390 seconds) in which you introduce yourself in Russian. This is the A1 \u201cproof\u201d: it forces you to use the alphabet, the greeting register, numbers and a closing." },
        { ul: ["Greet the listener with the correct register.", "Say your name (\u041c\u0435\u043d\u044f \u0437\u043e\u0432\u0443\u0442 \u2026) and where you are from (\u042f \u0438\u0437 \u2026).", "Give two numbers: your age and a price or time that matters to you.", "Close politely (\u0414\u043e \u0441\u0432\u0438\u0434\u0430\u043d\u0438\u044f / \u0412\u0441\u0435\u0433\u043e \u0434\u043e\u0431\u0440\u043e\u0433\u043e)."] }
      ],
      deliverables: ["Audio file (mp3/m4a), 60\u201390 s", "Russian transcript with stress marks", "One-paragraph reflection on your two hardest sounds"],
      milestones: [
        { t: "Draft the script", verify: "Russian text with a rough translation, using only A1 structures." },
        { t: "Record a first take", verify: "Read it aloud; mark where you hesitated." },
        { t: "Correct and re-record", verify: "Fix the false-friend letters and re-record the final take." },
        { t: "Write the reflection", verify: "Name the two sounds that still cost you effort and how you practised them." }
      ],
      acceptance: [
        "The audio is clear enough that a native speaker can understand it without the transcript.",
        "The greeting register matches a stranger (formal) or a friend (informal) \u2014 consistently.",
        "Every letter in the transcript corresponds to a sound you actually produced.",
        "The reflection names specific sounds, not vague effort."
      ],
      rubric: [
        { dim: "Pronunciation accuracy", evidence: "False friends \u0412/\u041d/\u0420/\u0421/\u0423 and soft vowels are correct", w: 35 },
        { dim: "Coverage of A1 structures", evidence: "Greeting + name + origin + two numbers + closing all present", w: 30 },
        { dim: "Register", evidence: "Formal and informal forms used deliberately", w: 20 },
        { dim: "Reflection quality", evidence: "Specific sounds, specific practice", w: 15 }
      ],
      reviews: ["I read every letter as its sound, not its Latin name.", "I chose one register and stayed in it.", "Every number matches the transcript.", "My reflection names two concrete sounds."]
    }
  };
  add(c1);

  /* ==================================================================== c6 */
  var c6 = {
    id: "c6", spec: "aimed", code: "AI \u00b7 MED",
    title: { en: "AI in Medicine" },
    level: { en: "Intermediate" }, workload: { en: "~10 h" },
    summary: { en: "How machine learning actually enters the clinic: clinical data, diagnostic metrics, medical imaging, dataset shift, calibration and the safety case \u2014 without the hype." },
    description: { en: "A rigorous, hands-on introduction to clinical machine learning. You start from what clinical data really looks like (tabular risk scores, signals, images, free text) and why ground-truth labels are noisy. You then treat diagnosis as classification and learn the metrics that matter in medicine \u2014 sensitivity, specificity, predictive values, the ROC and the choice of operating threshold. A full element is devoted to medical imaging with convolutional networks, segmentation and the shortcut problem. Finally you confront the questions that decide whether a model may be deployed: calibration, explainability, dataset shift, fairness and the regulatory safety case. Every element ends with a check that asks you to reason like a clinician, not a leaderboard." },
    info: {
      type: { en: "Guided course + capstone" },
      xp: 1500,
      skills: [
        { name: { en: "Clinical data literacy" }, xp: 300, elements: [0] },
        { name: { en: "Diagnostic metrics" }, xp: 400, elements: [1] },
        { name: { en: "Medical imaging ML" }, xp: 400, elements: [2] },
        { name: { en: "Safety, calibration & fairness" }, xp: 400, elements: [3] }
      ],
      stats: [
        { k: "Elements", v: "4" },
        { k: "Capstone project", v: "1" },
        { k: "Total XP", v: "1500" },
        { k: "Est. workload", v: "~10 h" },
        { k: "Learners", v: "980" },
        { k: "Level", v: "Intermediate" }
      ]
    },
    roadmap: [
      { t: "Clinical data & the ML framing", d: "What the data looks like, why labels are noisy, and when a model genuinely helps." },
      { t: "Diagnosis as classification", d: "Confusion matrices, sensitivity and specificity, predictive values, ROC and thresholds." },
      { t: "Medical imaging", d: "Convolutional networks, segmentation, and the shortcuts that fool them." },
      { t: "Safe deployment", d: "Calibration, explainability, dataset shift, fairness and the regulatory safety case." }
    ],
    parts: [
      {
        id: "m1", n: 1, title: "Clinical data & the ML framing",
        goal: "Understand what kind of data medicine actually produces and what makes a clinical prediction problem solvable \u2014 before you touch a model.",
        sections: [
          { num: "1.1", title: "The four flavours of clinical data", blocks: [
            { lead: "Before any algorithm, ask what the data physically is. Clinical ML problems differ enormously by data type, and so do the tools that work." },
            { table: { head: ["Type", "Example", "Typical model"], rows: [["Tabular", "age, blood pressure, lab values, risk score", "gradient boosting, logistic regression"], ["Signal", "ECG, EEG, continuous vitals", "1-D CNN, recurrent nets"], ["Imaging", "X-ray, CT, MRI, histopathology", "CNN, U-Net"], ["Text", "discharge notes, radiology reports", "transformer, NER"]] } },
            { p: "Tabular risk models are the quiet workhorses of medicine \u2014 a logistic regression that predicts readmission is often more useful and more trusted than a deep net. Imaging gets the headlines. Text is the largest, messiest source of signal." },
            { callout: { k: "important", body: "Do not reach for the largest model first. Match the architecture to the data type and to the number of **labelled** examples you can defensibly obtain." } }
          ] },
          { num: "1.2", title: "Labels are noisy, and that is normal", blocks: [
            { p: "In a benchmark, the label is truth. In medicine, the label is a **proxy** \u2014 usually a diagnosis code, a biopsy result, or a physician's read. Each carries error." },
            { ul: ["Diagnosis codes are entered for billing \u2014 they drift and they under-report.", "Two radiologists may disagree on the same scan (inter-rater variability).", "A \u201chealthy\u201d label often means \u201cnot yet diagnosed\u201d.", "Outcomes take time, so labels arrive late and incompletely."] },
            { callout: { k: "trick", title: "The exam trap", body: "A model can reach 99% accuracy by learning a **proxy leak** (the scanner model, the ward, the hour) rather than the disease. Always ask: could a non-clinical variable explain this performance?" } }
          ] },
          { num: "1.3", title: "When ML helps \u2014 and when it does not", blocks: [
            { p: "Clinical ML adds value when the task is repetitive, high-volume, and has a verifiable label; it adds risk when the task needs context a model cannot see." },
            { compare: { left: { t: "Good fit", items: ["Diabetic retinopathy screening", "Triage of chest X-rays", "Flagging deteriorating vitals", "Structuring free-text notes"] }, right: { t: "Poor fit", items: ["Breaking bad news", "Rare one-off diagnoses", "Any task with no ground truth", "Decisions that need full patient history"] } } },
            { callout: { k: "remember", body: "The right question is never \u201ccan a model do this?\u201d but \u201cdoes the model's output change a decision for the better, safely?\u201d" } }
          ] }
        ],
        remember: [
          "Match the model to the data type: tabular, signal, imaging, text.",
          "Clinical labels are noisy proxies, not ground truth.",
          "Proxy leakage is the most common silent failure.",
          "Value = changing a real decision safely, not winning a benchmark."
        ],
        quiz: { intro: "Reason like a clinician evaluating a claim.", questions: [
          { q: "A readmission model reports 99% accuracy but the dataset has 99% non-readmission. What is the likely explanation?", options: ["The model is excellent", "It predicts the majority class and learns almost nothing", "The labels are perfect", "It needs a bigger network"], answer: 1, explain: "With 99% majority class, always predicting \u201cno readmission\u201d scores 99% \u2014 accuracy hides the failure.", fix: "Use sensitivity, specificity and AUPRC, not raw accuracy, under class imbalance." },
          { q: "Which is the strongest reason clinical labels are noisy?", options: ["Doctors type slowly", "Labels are proxies like billing codes and reads, which carry error", "Databases are old", "Patients lie"], answer: 1, explain: "Labels come from proxies \u2014 codes, reads, outcomes \u2014 each with its own error.", fix: "Noisy labels bias both training and evaluation." },
          { q: "For an ECG-based task, which model family is most appropriate?", options: ["1-D convolutional network", "Logistic regression on pixels", "U-Net", "k-means"], answer: 0, explain: "Signals are ordered sequences \u2014 1-D convolution captures local waveform structure.", fix: "U-Net is for images; tabular models suit tabular data." } ] }
      },
      {
        id: "m2", n: 2, title: "Diagnosis as classification",
        goal: "Master the metrics that decide whether a diagnostic model is clinically usable, and choose an operating threshold on purpose.",
        sections: [
          { num: "2.1", title: "The confusion matrix", blocks: [
            { p: "Every binary diagnosis reduces to four counts. Everything else is arithmetic on these four." },
            { math: "@mat{ & @text{pred +} & @text{pred -} ; @text{actual +} & TP & FN ; @text{actual -} & FP & TN }" },
            { ul: ["**TP** true positive \u2014 disease present, flagged", "**FN** false negative \u2014 disease present, missed", "**FP** false positive \u2014 healthy, flagged", "**TN** true negative \u2014 healthy, cleared"] },
            { callout: { k: "important", body: "Sensitivity and specificity are **properties of the test**. Predictive values (PPV/NPV) depend on **prevalence** \u2014 how common the disease is in the population." } }
          ] },
          { num: "2.2", title: "Sensitivity, specificity, predictive values", blocks: [
            { p: "These four numbers describe every diagnostic test, and confusing them is the most common error in clinical ML." },
            { math: "@text{Sensitivity} = @frac{TP}{TP + FN} @qquad @text{Specificity} = @frac{TN}{TN + FP}" },
            { math: "@text{PPV} = @frac{TP}{TP + FP} @qquad @text{NPV} = @frac{TN}{TN + FN}" },
            { ex: { t: "Why prevalence bites", body: "A test with 99% sensitivity and 95% specificity on a disease with 1% prevalence. Out of 10,000 people: ~100 sick, 99 caught; ~9,900 well, ~495 false alarms.", result: "@text{PPV} = @frac{99}{99 + 495} @approx 0.17" } },
            { callout: { k: "trick", title: "Exam trick", body: "Even a very accurate test can have a PPV under 20% for a rare disease. This is why screening for rare conditions generates many false positives." } }
          ] },
          { num: "2.3", title: "ROC, AUC and the threshold", blocks: [
            { p: "A model usually outputs a probability. The ROC curve plots sensitivity against (1 \u2212 specificity) as you slide the decision threshold; the area under it (AUC) summarises ranking quality." },
            { bars: { title: "Typical AUC by task difficulty (illustrative)", items: [ { k: "Random", v: 50, label: "0.50" }, { k: "Weak", v: 65, label: "0.65" }, { k: "Useful", v: 80, label: "0.80" }, { k: "Strong", v: 92, label: "0.92" } ], note: "AUC is threshold-free, but clinical use is not \u2014 you must pick a threshold." } },
            { callout: { k: "note", body: "For imbalanced screening, the **precision\u2013recall** curve (AUPRC) is more informative than ROC: it exposes the false-positive burden at realistic prevalence." } },
            { callout: { k: "remember", body: "AUC says how well the model **ranks** patients. The threshold is a clinical value judgement: how many missed cases will you trade for how many false alarms?" } }
          ] }
        ],
        remember: [
          "TP, FN, FP, TN \u2014 every metric is built from these four.",
          "Sensitivity = TP/(TP+FN); specificity = TN/(TN+FP).",
          "PPV/NPV depend on prevalence; sensitivity/specificity do not.",
          "AUC measures ranking; the threshold is a deliberate clinical choice."
        ],
        quiz: { intro: "Do the reasoning, not the memorisation.", questions: [
          { q: "A screening test misses few cases but flags many healthy people. Which is high and which is low?", options: ["High specificity, low sensitivity", "High sensitivity, low specificity", "High PPV, low NPV", "All four are high"], answer: 1, explain: "Catching nearly everyone (high sensitivity) at the cost of many false alarms (low specificity).", fix: "Sensitivity = few misses; specificity = few false alarms." },
          { q: "Prevalence of a disease rises tenfold. What happens to sensitivity and specificity?", options: ["Both rise", "Both fall", "They stay roughly the same; PPV rises", "Sensitivity rises, specificity falls"], answer: 2, explain: "Sensitivity/specificity are test properties; PPV rises with prevalence.", fix: "Predictive values move with prevalence, not the test itself." },
          { q: "Two models have identical AUC but you must choose one for triage. What decides?", options: ["Higher accuracy", "The operating point's sensitivity/specificity trade-off", "Parameter count", "Training time"], answer: 1, explain: "Same ranking can hide very different behaviour at the chosen threshold.", fix: "Inspect the confusion matrix at the clinically relevant threshold." } ] }
      },
      {
        id: "m3", n: 3, title: "Medical imaging",
        goal: "Understand how convolutional networks read images, what segmentation adds, and why imaging models fail silently in new hospitals.",
        sections: [
          { num: "3.1", title: "Why convolutional networks", blocks: [
            { p: "Medical images contain **local, translation-invariant** structure \u2014 an edge, a nodule, a fracture looks the same wherever it appears. Convolution exploits exactly that." },
            { ul: ["A small filter slides across the image, sharing weights \u2014 far fewer parameters than a dense layer.", "Stacking layers builds a hierarchy: edges \u2192 textures \u2192 shapes \u2192 lesions.", "Pooling gives some tolerance to position.", "This inductive bias is why CNNs beat generic dense nets on images."] },
            { callout: { k: "note", body: "For a chest X-ray classifier, the label is per image; for a tumour board it is per pixel. That distinction is classification versus segmentation." } }
          ] },
          { num: "3.2", title: "Classification vs segmentation", blocks: [
            { p: "Classification answers \u201cis the disease present?\u201d. Segmentation answers \u201cwhich pixels are the disease?\u201d and is the basis of volume and radiotherapy planning." },
            { table: { head: ["Task", "Output", "Metric"], rows: [["Classification", "one label per image", "AUC, sensitivity/specificity"], ["Detection", "bounding boxes", "IoU, mAP"], ["Segmentation", "a mask per pixel", "Dice, IoU"]] } },
            { ex: { t: "Dice coefficient", body: "Overlap between the predicted mask A and the true mask B:", result: "@text{Dice} = @frac{2 @abs{A @cap B}}{@abs{A} + @abs{B}}" } }
          ] },
          { num: "3.3", title: "Shortcuts and dataset shift", blocks: [
            { p: "Imaging models are notorious for learning the wrong thing. If one hospital's scanner leaves a marker, the model may learn the marker, not the disease." },
            { ul: ["**Shortcuts**: chest drains, text annotations, laterality markers, scanner artefacts.", "**Dataset shift**: a new scanner, protocol or population changes the pixel statistics.", "**Confounding**: the disease correlates with the ward, which correlates with the scanner."] },
            { callout: { k: "important", body: "External validation \u2014 testing on a hospital the model has never seen \u2014 is the only honest measure of imaging generalisation. Internal held-out sets flatter models." } }
          ] }
        ],
        remember: [
          "Convolution encodes locality and translation invariance.",
          "Classification = label per image; segmentation = mask per pixel.",
          "Dice = 2|A\u2229B| / (|A|+|B|).",
          "External validation is the real test; shortcuts and shift break silently."
        ],
        quiz: { intro: "Think about what the network could exploit.", questions: [
          { q: "A COVID chest-X-ray model later failed in another hospital. The most likely cause is\u2026", options: ["Too few parameters", "Dataset shift / shortcut features", "Wrong activation", "Learning rate"], answer: 1, explain: "Models often latch onto scanner or protocol artefacts that differ across sites.", fix: "Demand external validation on unseen sites." },
          { q: "Segmentation of a tumour is best evaluated with\u2026", options: ["Accuracy", "Dice coefficient or IoU", "AUC", "R-squared"], answer: 1, explain: "Mask overlap is measured by Dice/IoU.", fix: "AUC suits ranking a scalar; masks need overlap metrics." },
          { q: "Why do CNNs use far fewer parameters than a dense net for the same image?", options: ["They skip layers", "Weight sharing across spatial positions", "They resize images", "They use no bias"], answer: 1, explain: "The same small filter is reused across the whole image.", fix: "This is the convolutional weight-sharing inductive bias." } ] }
      },
      {
        id: "m4", n: 4, title: "Safe deployment",
        goal: "Decide whether a model may be deployed: is it calibrated, explainable, fair, robust \u2014 and does it fit the clinical workflow?",
        sections: [
          { num: "4.1", title: "Calibration", blocks: [
            { p: "A model can rank well (high AUC) yet be badly **calibrated**: when it says \u201c70% risk\u201d, the true rate may be 40%. Clinicians act on probabilities, so calibration matters." },
            { p: "Calibration asks whether predicted probabilities match observed frequencies. It is summarised by the Brier score and calibration curves." },
            { math: "@text{Brier} = @frac{1}{N} @sum_{i=1}^{N} (@hat{p}_i - y_i)^2" },
            { callout: { k: "trick", title: "Exam trick", body: "Discrimination (AUC) and calibration are independent. A model can be a great ranker and a terrible probability estimator \u2014 fix calibration with Platt scaling or isotonic regression." } }
          ] },
          { num: "4.2", title: "Explainability and trust", blocks: [
            { p: "Explanations serve different needs: a clinician wants to sanity-check a case; a regulator wants accountability; a developer wants debugging." },
            { ul: ["**Saliency / Grad-CAM**: where the model looked \u2014 cheap, easy to over-read.", "**SHAP**: per-feature contribution for tabular models.", "**Counterfactuals**: what would have to change for a different output."] },
            { callout: { k: "important", body: "A plausible heatmap is not proof of correctness. Explanations can be unfaithful; treat them as hypotheses to test, not verdicts." } }
          ] },
          { num: "4.3", title: "Fairness, regulation and workflow", blocks: [
            { p: "A model that is accurate on average can still be harmful to a subgroup. And a perfect model that no one uses changes nothing." },
            { ul: ["**Subgroup performance**: check metrics by age, sex, ethnicity, comorbidity.", "**Regulation**: software as a medical device needs a documented intended use, validation and post-market monitoring.", "**Automation bias**: clinicians may defer to a confident wrong output.", "**Human factors**: where does the score appear in the workflow, and when?"] },
            { callout: { k: "remember", body: "Deployment is a **safety case**: intended use, evidence, monitoring, and a plan for when the model is wrong. Performance metrics are only one input." } }
          ] }
        ],
        remember: [
          "Calibration \u2260 discrimination; check both.",
          "Brier score = mean squared error of probabilities.",
          "Explanations are hypotheses, not proof.",
          "Deployment needs subgroup metrics, regulation and workflow fit."
        ],
        quiz: { intro: "Weigh safety, not just accuracy.", questions: [
          { q: "A model has AUC 0.94 but predicted risks are systematically too high. The problem is\u2026", options: ["Poor discrimination", "Poor calibration", "Overfitting", "Class imbalance"], answer: 1, explain: "Ranking is fine; the probabilities themselves are off \u2014 that is calibration.", fix: "Fix with Platt scaling or isotonic regression." },
          { q: "Which best reduces automation bias?", options: ["Hide the confidence", "Show uncertainty and require clinician reasoning", "Use a bigger model", "Remove explanations"], answer: 1, explain: "Surfacing uncertainty and keeping the clinician in the loop counters blind deference.", fix: "Design the workflow so the human reasons, not rubber-stamps." },
          { q: "An accurate model performs worse for one ethnic subgroup. This is primarily a\u2026", options: ["Calibration issue", "Fairness / subgroup performance issue", "Segmentation issue", "Hyperparameter issue"], answer: 1, explain: "Average accuracy hides subgroup harm.", fix: "Report metrics per subgroup, not only overall." } ] }
      }
    ],
    project: {
      title: "Build a triage classifier and write its clinical safety case",
      git: "https://github.com/helpfy/ai-med-capstone",
      gitNote: "Fork the template, add your notebook/script and a PDF safety case, then submit the links.",
      statement: [
        { p: "On a provided (de-identified) tabular triage dataset, build a binary classifier and justify every decision that a clinician would question." },
        { ul: ["Report the full confusion matrix at a chosen, justified threshold.", "Compute sensitivity, specificity, PPV and NPV, and discuss prevalence.", "Assess calibration with a reliability curve or Brier score.", "Check at least one subgroup and state the limits of your evidence."] },
        { callout: { k: "important", body: "This is a self-assessed project. In a real deployment a clinical safety case requires institutional review \u2014 name that gap honestly in your report." } }
      ],
      deliverables: ["Notebook or script (reproducible)", "One-page metrics summary", "PDF safety case (intended use, evidence, monitoring, limitations)"],
      milestones: [
        { t: "Frame intended use and population", verify: "One sentence: who the model is for, what it predicts, and when it must not be used." },
        { t: "Build and evaluate the baseline", verify: "Confusion matrix, sensitivity/specificity at a stated threshold." },
        { t: "Add calibration and subgroup analysis", verify: "Reliability curve or Brier score, plus metrics for one subgroup." },
        { t: "Write the safety case", verify: "Evidence, monitoring plan, and named limitations and failure modes." }
      ],
      acceptance: [
        "The threshold is chosen and defended on clinical grounds, not defaulted to 0.5.",
        "The report separates discrimination from calibration.",
        "At least one subgroup is analysed and any gap is discussed.",
        "Limitations are specific and relevant to the intended use."
      ],
      rubric: [
        { dim: "Metric correctness", evidence: "Confusion matrix and derived metrics are arithmetically right", w: 30 },
        { dim: "Clinical reasoning", evidence: "Threshold and prevalence discussion are defensible", w: 25 },
        { dim: "Calibration & fairness", evidence: "Both assessed, not just mentioned", w: 25 },
        { dim: "Safety case", evidence: "Intended use, monitoring and limitations stated", w: 20 }
      ],
      reviews: ["I did not report accuracy alone.", "My threshold is justified, not defaulted.", "I separated discrimination from calibration.", "I named a subgroup result and a real limitation."]
    }
  };
  add(c6);

  /* ==================================================================== c8 */
  var c8 = {
    id: "c8", spec: "eng", code: "AI ENG",
    title: { en: "AI Engineering" },
    level: { en: "Advanced" }, workload: { en: "~20 h" },
    summary: { en: "The engineering around the model: data pipelines, training, evaluation, serving, latency, cost, monitoring and safe rollouts \u2014 how AI systems actually reach production." },
    description: { en: "A production-focused course for people who can already train a model and now have to ship one. It treats the model as one component in a larger system: reproducible data pipelines, experiment tracking, honest offline and online evaluation, latency and throughput budgets, cost per request, caching and batching, plus the observability and rollback discipline that keeps a system safe after launch. You learn to reason about the whole path from raw data to a served prediction, and to justify every engineering trade-off with a number. The capstone is a deployed, monitored inference service with a written operations runbook." },
    info: {
      type: { en: "Guided course + capstone" },
      xp: 2000,
      skills: [
        { name: { en: "Data & experiment pipelines" }, xp: 500, elements: [0, 1] },
        { name: { en: "Evaluation in production" }, xp: 450, elements: [1, 2] },
        { name: { en: "Serving, latency & cost" }, xp: 550, elements: [2, 3] },
        { name: { en: "Monitoring & operations" }, xp: 500, elements: [3] }
      ],
      stats: [
        { k: "Elements", v: "4" },
        { k: "Capstone project", v: "1" },
        { k: "Total XP", v: "2000" },
        { k: "Est. workload", v: "~20 h" },
        { k: "Learners", v: "740" },
        { k: "Level", v: "Advanced" }
      ]
    },
    roadmap: [
      { t: "From notebook to system", d: "Data pipelines, reproducibility, versioning and why a notebook is not a product." },
      { t: "Evaluation that survives", d: "Offline metrics, leakage, cohort analysis, offline-online gap and A/B tests." },
      { t: "Serving, latency and cost", d: "Inference modes, batching, caching, quantization and the cost per request." },
      { t: "Monitoring and safe rollout", d: "Drift, shadow deploys, canaries, rollback and an operations runbook." }
    ],
    parts: [
      {
        id: "e1", n: 1, title: "From notebook to system",
        goal: "Understand why the model is the easy part, and how data and reproducibility decide whether a system can be trusted in production.",
        sections: [
          { num: "1.1", title: "The pipeline is the product", blocks: [
            { lead: "A trained model is a file. A product is a pipeline that reliably turns raw input into a trustworthy decision \u2014 at 3 a.m., on a bad day, without you." },
            { ul: ["**Ingest \u2192 validate \u2192 transform \u2192 train \u2192 evaluate \u2192 package \u2192 serve \u2192 monitor** \u2014 every arrow is a failure point.", "Schema drift at ingest can silently corrupt training data.", "Training-serving skew \u2014 features computed differently in the two paths \u2014 is a classic killer.", "Reproducibility means the same code and data give the same model, deterministically."] },
            { callout: { k: "important", body: "Most production incidents are data and configuration problems, not modelling problems. Spend your reliability budget accordingly." } }
          ] },
          { num: "1.2", title: "Reproducibility and versioning", blocks: [
            { p: "If you cannot rebuild yesterdays model exactly, you cannot debug today. Pin all three: **code, data, environment**." },
            { table: { head: ["Artifact", "Versioned how", "Failure if ignored"], rows: [["Code", "git commit hash", "unknown behaviour in prod"], ["Data", "dataset snapshot / hash", "silent distribution change"], ["Environment", "locked dependencies / image", "works on my machine"], ["Model", "registry with lineage", "cannot roll back"]] } },
            { callout: { k: "trick", title: "Exam trick", body: "An experiment is only an experiment if it is **reproducible**. Log the seed, the data hash and the code hash \u2014 or the result is an anecdote." } }
          ] },
          { num: "1.3", title: "Why notebooks do not ship", blocks: [
            { p: "Notebooks are superb for exploration and terrible as delivery vehicles: hidden state, out-of-order execution, and no tests." },
            { compare: { left: { t: "Notebook", items: ["Hidden state", "Cells run out of order", "No tests", "Great for exploration"] }, right: { t: "Service", items: ["Deterministic code path", "Tested, versioned", "Observable", "Built for repetition"] } } },
            { callout: { k: "remember", body: "Promote code from notebook to modules with tests **before** it touches production data. Exploration and delivery are different modes." } }
          ] }
        ],
        remember: [
          "The pipeline, not the model, is the product.",
          "Version code, data, environment and model together.",
          "Training-serving skew is a classic silent failure.",
          "Notebooks explore; tested modules ship."
        ],
        quiz: { intro: "Think like an on-call engineer.", questions: [
          { q: "A feature is computed with a different formula at training and serving time. This is\u2026", options: ["Overfitting", "Training-serving skew", "Data drift", "Class imbalance"], answer: 1, explain: "Computing the same feature differently in the two paths is training-serving skew.", fix: "Share one feature-definition code path across training and serving." },
          { q: "Which set is enough to reproduce a model exactly?", options: ["Code only", "Code, data and environment", "Data only", "The trained weights"], answer: 1, explain: "All three together are required unless you ship the frozen model itself.", fix: "Pin code hash, data hash and locked dependencies." },
          { q: "Why is out-of-order notebook execution dangerous in production?", options: ["It is slow", "Hidden state makes the result non-reproducible", "It uses too much RAM", "It cannot plot"], answer: 1, explain: "Hidden state means the apparent result may depend on execution order.", fix: "Move to a deterministic, tested module before shipping." } ] }
      },
      {
        id: "e2", n: 2, title: "Evaluation that survives",
        goal: "Design evaluation that predicts real-world performance, and know why offline wins often vanish online.",
        sections: [
          { num: "2.1", title: "Offline metrics and leakage", blocks: [
            { p: "Offline evaluation is cheap and necessary, but it is easy to fool. The first enemy is **leakage**: information in the features that would not be available at prediction time." },
            { ul: ["Target leakage: a feature derived from the label.", "Temporal leakage: using the future to predict the past.", "Group leakage: the same patient/user in train and test.", "Split by time and group, not by random rows."] },
            { callout: { k: "important", body: "A random row split on time-series or per-user data almost always leaks. Split by **time** (forward in time) and by **group** (no user in both sides)." } }
          ] },
          { num: "2.2", title: "Cohorts and the offline-online gap", blocks: [
            { p: "A single aggregate metric hides where the model fails. Cohort analysis breaks performance down by segment \u2014 device, region, user tenure, input length." },
            { table: { head: ["Cohort", "Offline AUC", "Online proxy"], rows: [["New users", "0.82", "0.70"], ["Power users", "0.95", "0.94"], ["Long inputs", "0.66", "0.61"], ["Overall", "0.88", "0.79"]] } },
            { callout: { k: "note", body: "The offline\u2013online gap usually comes from feedback loops, distribution shift, or the model optimising a proxy that is not the business objective." } }
          ] },
          { num: "2.3", title: "Online tests", blocks: [
            { p: "Only a controlled online experiment tells you whether the system improves the real objective. Design it before launch." },
            { ul: ["**A/B test**: randomise users, compare the primary metric.", "**Guardrail metrics**: latency, error rate, revenue \u2014 must not regress.", "**Power**: decide sample size from the minimum detectable effect.", "**Novelty / primacy**: effects can shift over the first days."] },
            { ex: { t: "Minimum detectable effect (sketch)", body: "For a two-arm test the required sample per arm grows with variance and shrinks with the square of the effect you want to detect.", result: "n @propto @frac{2@sigma^2}{(@Delta)^2}" } }
          ] }
        ],
        remember: [
          "Split by time and group to avoid leakage.",
          "Cohort metrics reveal hidden failure.",
          "The offline\u2013online gap has identifiable causes.",
          "Online tests need guardrail metrics and a power calculation."
        ],
        quiz: { intro: "Guard against evaluation that lies.", questions: [
          { q: "You predict churn on user data and split train/test randomly by row. The main risk is\u2026", options: ["Overfitting", "Group/identity leakage", "Slow training", "Too few features"], answer: 1, explain: "The same users appear on both sides \u2014 the model can memorise them.", fix: "Split by user (group), not by row." },
          { q: "Offline AUC is 0.88 but online proxy is 0.79. The most likely cause is\u2026", options: ["A bug in the metric", "Distribution shift / feedback loop", "Too few epochs", "Wrong optimizer"], answer: 1, explain: "Online data differs and reveals feedback effects offline data cannot.", fix: "Add cohort analysis and monitor drift after launch." },
          { q: "A guardrail metric exists to\u2026", options: ["Make the test look good", "Catch regressions in important non-primary metrics", "Replace the primary metric", "Reduce sample size"], answer: 1, explain: "Guardrails catch harmful side effects the primary metric misses.", fix: "Watch latency, errors and revenue alongside the primary metric." } ] }
      },
      {
        id: "e3", n: 3, title: "Serving, latency and cost",
        goal: "Turn a model into a service with a latency budget and a known cost per request \u2014 and defend every trade-off with a number.",
        sections: [
          { num: "3.1", title: "Inference modes", blocks: [
            { p: "Pick the serving mode from the latency requirement, not from fashion." },
            { table: { head: ["Mode", "Latency", "Use when"], rows: [["Batch", "minutes\u2013hours", "scores can be precomputed"], ["Online request", "10\u2013300 ms", "per-user real-time call"], ["Streaming", "ms", "continuous event pipelines"]] } },
            { callout: { k: "trick", title: "Exam trick", body: "Precompute whenever possible. If the input is known ahead of time, a batch job that writes scores to a table beats a live model almost every time." } }
          ] },
          { num: "3.2", title: "The latency budget", blocks: [
            { p: "Decompose the end-to-end time. If the SLA is 200 ms, every component must fit inside it, with headroom." },
            { bars: { title: "Typical online request breakdown (illustrative, ms)", items: [ { k: "Network", v: 20, label: "20" }, { k: "Feature fetch", v: 45, label: "45" }, { k: "Model compute", v: 60, label: "60" }, { k: "Post-proc", v: 15, label: "15" }, { k: "Headroom", v: 60, label: "60" } ], note: "Budget headroom on purpose \u2014 p99 latency, not p50, is what users feel." } },
            { callout: { k: "important", body: "Report **p95/p99**, never the mean. A 60 ms average with a 900 ms p99 is a broken experience for the slowest users." } }
          ] },
          { num: "3.3", title: "Batching, caching, quantization, cost", blocks: [
            { p: "Four levers reduce cost per request without touching the model architecture." },
            { ul: ["**Batching**: group requests to saturate the accelerator \u2014 higher throughput, slightly higher latency.", "**Caching**: identical or near-identical inputs served from memory.", "**Quantization**: 8-bit weights cut memory and often latency with small accuracy loss.", "**Distillation**: a smaller student model mimics the large one."] },
            { ex: { t: "Cost per request", body: "If a GPU costs 3 USD per hour and serves 1,200 requests per second at 50% utilization:", result: "@frac{3}{3600 @times 1200 @times 0.5} @approx 1.4 @times 10^{-6}@text{ USD}" } }
          ] }
        ],
        remember: [
          "Choose the serving mode from the latency requirement.",
          "Precompute when inputs are known in advance.",
          "Report p95/p99 latency, not the mean.",
          "Batching, caching, quantization and distillation cut cost."
        ],
        quiz: { intro: "Every choice must be defended with a number.", questions: [
          { q: "Inputs are known daily in advance. Best serving mode?", options: ["Online request", "Batch precompute", "Streaming", "Edge device"], answer: 1, explain: "If inputs are known ahead, batch the scores and store them.", fix: "Reserve online serving for unpredictable real-time calls." },
          { q: "An SLA of 200 ms is measured across what?", options: ["p50 mean", "p99 tail latency", "Training time", "Throughput"], answer: 1, explain: "Tail latency is what users experience; the mean hides the worst cases.", fix: "Report p95/p99, not the average." },
          { q: "Which lever most directly lowers cost per request at fixed hardware?", options: ["Bigger model", "Batching and caching", "More features", "Higher precision"], answer: 1, explain: "Batching raises throughput; caching removes work entirely.", fix: "Then consider quantization and distillation for further savings." } ] }
      },
      {
        id: "e4", n: 4, title: "Monitoring and safe rollout",
        goal: "Keep a live system healthy: detect drift, roll out safely, and know how to roll back in under five minutes.",
        sections: [
          { num: "4.1", title: "What to monitor", blocks: [
            { p: "You cannot watch what you did not measure. Monitor the system, the data and the outcome \u2014 in that order of availability." },
            { ul: ["**System**: latency, error rate, throughput, resource use.", "**Data**: input schema, missing rates, feature distributions (drift).", "**Outcome**: the real label, when it eventually arrives \u2014 the only true quality signal.", "**Business**: the metric the system exists to move."] },
            { callout: { k: "important", body: "Outcome labels are delayed, so data drift is your early warning. A distribution shift precedes most quality drops by hours or days." } }
          ] },
          { num: "4.2", title: "Drift and its detection", blocks: [
            { p: "Drift is any change that breaks the assumption the model was trained under. Name it precisely so you can react." },
            { table: { head: ["Type", "What changes", "Symptom"], rows: [["Data drift", "input distribution P(X)", "feature histograms move"], ["Concept drift", "relationship P(Y|X)", "accuracy falls, inputs look fine"], ["Label drift", "label distribution P(Y)", "class balance moves"]] } },
            { callout: { k: "trick", title: "Exam trick", body: "Distinguish **data** drift (inputs move) from **concept** drift (the rule changes). Data drift is visible immediately; concept drift usually shows only when labels arrive." } }
          ] },
          { num: "4.3", title: "Shadow, canary, rollback", blocks: [
            { p: "Never switch all traffic to a new model at once. Stage the rollout so a bad model touches the fewest users." },
            { ol: ["**Shadow**: run the new model alongside the old, log both, affect nobody.", "**Canary**: route 1\u20135% of traffic, watch guardrails.", "**Ramp**: increase gradually if metrics hold.", "**Rollback**: one switch back to the previous version, tested in advance."] },
            { callout: { k: "remember", body: "A rollout plan without a rehearsed rollback is not a plan. Write the **runbook** before launch: what to watch, who is called, and how to revert." } }
          ] }
        ],
        remember: [
          "Monitor system, data, outcome and business metrics.",
          "Data drift is the early warning for delayed outcomes.",
          "Separate data drift from concept drift.",
          "Shadow \u2192 canary \u2192 ramp \u2192 rollback, with a written runbook."
        ],
        quiz: { intro: "Protect the users when things go wrong.", questions: [
          { q: "Input distributions move but accuracy is unchanged so far. This is\u2026", options: ["Concept drift", "Data drift", "Overfitting", "Leakage"], answer: 1, explain: "P(X) changed while the learned rule still holds \u2014 data drift.", fix: "Watch it; it may later precede a quality drop." },
          { q: "Which rollout step affects no users at all?", options: ["Canary", "Shadow", "Ramp", "Full release"], answer: 1, explain: "Shadow runs the new model and logs it without serving its output.", fix: "Shadow first, then canary a small percentage." },
          { q: "The single most important pre-launch document is\u2026", options: ["The model card", "The operations runbook with rollback", "The training log", "The dataset card"], answer: 1, explain: "A rehearsed rollback and runbook is what limits blast radius.", fix: "Write who is called, what to watch, how to revert." } ] }
      }
    ],
    project: {
      title: "Deploy and monitor an inference service with an ops runbook",
      git: "https://github.com/helpfy/ai-eng-capstone",
      gitNote: "Fork the template, push a containerised service and a runbook, then submit the repo and a live URL or screenshot.",
      statement: [
        { p: "Take a pre-trained model and turn it into a serving system with a stated latency budget, cost estimate and monitoring \u2014 then document how to operate and roll it back." },
        { ul: ["Serve predictions over HTTP with a health endpoint.", "Measure and report p50 and p99 latency under load.", "Compute a cost-per-request figure from real measurements.", "Define at least two alerts and a rollback procedure."] }
      ],
      deliverables: ["Containerised service (repo + Dockerfile)", "Load-test report with p50/p99 and throughput", "Cost per request (with the arithmetic)", "Operations runbook (alerts, escalation, rollback)"],
      milestones: [
        { t: "Define the SLA and cost target", verify: "A stated p99 latency and cost per request the service must meet." },
        { t: "Ship the service with a health check", verify: "HTTP endpoint responding, health endpoint green." },
        { t: "Load-test and tune", verify: "p50/p99 measured; one optimisation (batching/caching) applied and re-measured." },
        { t: "Write the runbook", verify: "Two alerts, escalation path, and a rollback step you have rehearsed." }
      ],
      acceptance: [
        "Latency is reported as a distribution (p50/p99), not a single number.",
        "Cost per request is derived from measurements, not guessed.",
        "At least two meaningful alerts are defined with thresholds.",
        "The rollback step is concrete enough to follow under pressure."
      ],
      rubric: [
        { dim: "Serving correctness", evidence: "Endpoint and health check behave as documented", w: 25 },
        { dim: "Performance evidence", evidence: "p50/p99 and throughput measured under load", w: 30 },
        { dim: "Cost reasoning", evidence: "Cost per request computed from real numbers", w: 20 },
        { dim: "Operability", evidence: "Alerts, escalation and rehearsed rollback", w: 25 }
      ],
      reviews: ["I reported p99, not an average.", "My cost figure comes from a measurement.", "My rollback step is rehearsed, not imagined.", "My alerts have thresholds and an owner."]
    }
  };
  add(c8);

  /* ==================================================================== c2 */
  var c2 = {
    id: "c2", spec: "lang", code: "RU \u00b7 A2",
    title: { en: "Russian A2 \u2014 Elementary" },
    level: { en: "Elementary (A2)" }, workload: { en: "~10 h" },
    summary: { en: "Talk about the past, handle the first cases, and make plans \u2014 the grammar that turns phrases into real sentences." },
    description: { en: "A2 is where Russian stops being a phrasebook and starts being a language. This course gives you the past tense (with its gender endings), a working grasp of the case system through the three cases you meet first, and the future and planning structures. Each element pairs one core rule with spoken examples and the errors beginners make, and the capstone asks for a short written and spoken diary entry." },
    info: { type: { en: "Guided course + capstone" }, xp: 1300, skills: [
      { name: { en: "Past tense" }, xp: 400, elements: [0] },
      { name: { en: "The case system (intro)" }, xp: 450, elements: [1] },
      { name: { en: "Plans & the future" }, xp: 450, elements: [2] }
    ], stats: [
      { k: "Elements", v: "3" }, { k: "Capstone project", v: "1" }, { k: "Total XP", v: "1300" },
      { k: "Est. workload", v: "~10 h" }, { k: "Learners", v: "2.1k" }, { k: "Level", v: "Elementary (A2)" }
    ] },
    roadmap: [
      { t: "Talking about the past", d: "The past tense, its gender endings, and the verbs you use every day." },
      { t: "The case system, part one", d: "Nominative, accusative and prepositional \u2014 why endings change and what it buys you." },
      { t: "Plans and the future", d: "Future forms and the structures for saying what you want to do and will do." }
    ],
    parts: [
      { id: "b1", n: 1, title: "Talking about the past",
        goal: "Form and use the past tense correctly, including its gender agreement.",
        sections: [
          { num: "1.1", title: "One ending, four forms", blocks: [
            { lead: "Russian past tense is refreshingly regular: drop -\u0442\u044c from the infinitive and add an ending that agrees with the subject in gender and number." },
            { table: { head: ["Subject", "Ending", "\u0447\u0438\u0442\u0430\u0442\u044c (to read)"], rows: [["he / \u044f(m)", "-\u043b", "\u0447\u0438\u0442\u0430\u043b"], ["she / \u044f(f)", "-\u043b\u0430", "\u0447\u0438\u0442\u0430\u043b\u0430"], ["it", "-\u043b\u043e", "\u0447\u0438\u0442\u0430\u043b\u043e"], ["we / you / they", "-\u043b\u0438", "\u0447\u0438\u0442\u0430\u043b\u0438"]] } },
            { callout: { k: "important", body: "The past tense does **not** change for person. \u042f \u0447\u0438\u0442\u0430\u043b and \u043e\u043d \u0447\u0438\u0442\u0430\u043b are identical \u2014 only gender and number matter. This is the single biggest surprise for A1 learners." } }
          ] },
          { num: "1.2", title: "The past of \u0431\u044b\u0442\u044c and common verbs", blocks: [
            { p: "The verb **\u0431\u044b\u0442\u044c** (to be) is used in the past, unlike the present where it disappears." },
            { ul: ["\u042f \u0431\u044b\u043b / \u0431\u044b\u043b\u0430 \u2014 I was (m/f)", "\u042d\u0442\u043e \u0431\u044b\u043b\u043e \u0438\u043d\u0442\u0435\u0440\u0435\u0441\u043d\u043e \u2014 It was interesting", "\u041c\u044b \u0431\u044b\u043b\u0438 \u0434\u043e\u043c\u0430 \u2014 We were at home", "\u042f \u0445\u043e\u0434\u0438\u043b \u0432 \u043a\u0438\u043d\u043e \u2014 I went to the cinema"] },
            { callout: { k: "trick", title: "Exam trick", body: "If you know the infinitive, you almost always know the past stem: \u0447\u0438\u0442\u0430\u0442\u044c \u2192 \u0447\u0438\u0442\u0430\u043b, \u0433\u043e\u0432\u043e\u0440\u0438\u0442\u044c \u2192 \u0433\u043e\u0432\u043e\u0440\u0438\u043b, \u0440\u0430\u0431\u043e\u0442\u0430\u0442\u044c \u2192 \u0440\u0430\u0431\u043e\u0442\u0430\u043b. Just remove -\u0442\u044c and add the ending." } }
          ] }
        ],
        remember: ["Past tense = infinitive minus -\u0442\u044c plus -\u043b/\u043b\u0430/\u043b\u043e/\u043b\u0438.", "No person agreement \u2014 only gender and number.", "\u0431\u044b\u0442\u044c is used in the past but omitted in the present."],
        quiz: { questions: [
          { q: "\u201cShe was reading\u201d is\u2026", options: ["\u041e\u043d\u0430 \u0447\u0438\u0442\u0430\u043b", "\u041e\u043d\u0430 \u0447\u0438\u0442\u0430\u043b\u0430", "\u041e\u043d\u0430 \u0447\u0438\u0442\u0430\u043b\u0438", "\u041e\u043d\u0430 \u0447\u0438\u0442\u0430\u0435\u0442"], answer: 1, explain: "Feminine singular takes -\u043b\u0430.", fix: "-\u043b (m), -\u043b\u0430 (f), -\u043b\u043e (it), -\u043b\u0438 (plural)." },
          { q: "Which is true of the Russian past tense?", options: ["It changes for each person", "It agrees in gender and number", "It is irregular for every verb", "It has no past form"], answer: 1, explain: "Only gender and number matter in the past.", fix: "No person endings in the past." },
          { q: "\u201cWe were at home\u201d is\u2026", options: ["\u041c\u044b \u0431\u044b\u043b \u0434\u043e\u043c\u0430", "\u041c\u044b \u0431\u044b\u043b\u0438 \u0434\u043e\u043c\u0430", "\u041c\u044b \u0435\u0441\u0442\u044c \u0434\u043e\u043c\u0430", "\u041c\u044b \u0431\u0443\u0434\u0435\u043c \u0434\u043e\u043c\u0430"], answer: 1, explain: "Plural past of \u0431\u044b\u0442\u044c is \u0431\u044b\u043b\u0438.", fix: "Plural takes -\u043b\u0438." } ] } },
      { id: "b2", n: 2, title: "The case system, part one",
        goal: "Understand why nouns change endings and use the three cases you meet first.",
        sections: [
          { num: "2.1", title: "Why cases exist", blocks: [
            { p: "Russian marks the **role** of a noun with its ending instead of word order. Six cases; at A2 you start with three." },
            { table: { head: ["Case", "Role", "Example"], rows: [["Nominative", "subject", "\u041a\u043d\u0438\u0433\u0430 \u043d\u0430 \u0441\u0442\u043e\u043b\u0435 \u2014 the book is on the table"], ["Accusative", "direct object", "\u042f \u0447\u0438\u0442\u0430\u044e \u043a\u043d\u0438\u0433\u0443 \u2014 I read a book"], ["Prepositional", "location (in/at)", "\u042f \u0432 \u0433\u043e\u0440\u043e\u0434\u0435 \u2014 I am in the city"]] } },
            { callout: { k: "important", body: "Word order is flexible **because** of cases. \u042f \u0447\u0438\u0442\u0430\u044e \u043a\u043d\u0438\u0433\u0443 and \u041a\u043d\u0438\u0433\u0443 \u0447\u0438\u0442\u0430\u044e \u044f mean the same thing \u2014 the ending tells you who does what." } }
          ] },
          { num: "2.2", title: "Forming the endings", blocks: [
            { p: "For feminine nouns ending in -\u0430, the shift is regular across the cases you need first." },
            { table: { head: ["Case", "\u043a\u043d\u0438\u0433\u0430 (book)", "\u0420\u0430\u0431\u043e\u0442\u0430 (work)"], rows: [["Nominative", "\u043a\u043d\u0438\u0433\u0430", "\u0440\u0430\u0431\u043e\u0442\u0430"], ["Accusative", "\u043a\u043d\u0438\u0433\u0443", "\u0440\u0430\u0431\u043e\u0442\u0443"], ["Prepositional (\u0432/\u043d\u0430)", "\u0432 \u043a\u043d\u0438\u0433\u0435", "\u043d\u0430 \u0440\u0430\u0431\u043e\u0442\u0435"]] } },
            { callout: { k: "remember", body: "Learn each noun **with its case forms in a phrase**, not as a table. \u042f \u0447\u0438\u0442\u0430\u044e \u043a\u043d\u0438\u0433\u0443 / \u044f \u0432 \u0433\u043e\u0440\u043e\u0434\u0435 \u2014 the phrase is the unit your memory stores." } }
          ] }
        ],
        remember: ["Cases encode the role of the noun, not word order.", "Nominative = subject, accusative = object, prepositional = location.", "Learn nouns inside phrases, not as tables."],
        quiz: { questions: [
          { q: "In \u042f \u0447\u0438\u0442\u0430\u044e \u043a\u043d\u0438\u0433\u0443, \u043a\u043d\u0438\u0433\u0443 is in which case?", options: ["Nominative", "Accusative", "Prepositional", "Dative"], answer: 1, explain: "It is the direct object of reading \u2014 accusative.", fix: "Direct objects take the accusative." },
          { q: "Which case expresses location \u201cin/at\u201d?", options: ["Accusative", "Prepositional", "Nominative", "Genitive"], answer: 1, explain: "Prepositional follows \u0432/\u043d\u0430 for location.", fix: "\u042f \u0432 \u0433\u043e\u0440\u043e\u0434\u0435 \u2014 prepositional." },
          { q: "Why is Russian word order flexible?", options: ["It has no grammar", "Case endings mark roles", "It uses tones", "Subjects are optional"], answer: 1, explain: "Endings, not position, signal the grammatical role.", fix: "Meaning survives reordering because endings are explicit." } ] } },
      { id: "b3", n: 3, title: "Plans and the future",
        goal: "Say what you want to do and what you will do, using the future forms A2 needs.",
        sections: [
          { num: "3.1", title: "Two ways to the future", blocks: [
            { p: "Russian has a compound future (**\u0431\u044b\u0442\u044c** + infinitive) and a simple future (perfective present form). At A2 you start with the compound." },
            { ul: ["\u042f \u0431\u0443\u0434\u0443 \u0447\u0438\u0442\u0430\u0442\u044c \u2014 I will read (compound)", "\u0422\u044b \u0431\u0443\u0434\u0435\u0448\u044c \u0440\u0430\u0431\u043e\u0442\u0430\u0442\u044c \u2014 You will work", "\u041c\u044b \u0431\u0443\u0434\u0435\u043c \u0434\u043e\u043c\u0430 \u2014 We will be at home", "\u042f \u0445\u043e\u0447\u0443 \u043f\u043e\u0439\u0442\u0438 \u2014 I want to go"] },
            { callout: { k: "trick", title: "Exam trick", body: "\u0431\u044b\u0442\u044c **does** conjugate in the future (\u0431\u0443\u0434\u0443, \u0431\u0443\u0434\u0435\u0448\u044c, \u0431\u0443\u0434\u0435\u0442 \u2026) even though it vanishes in the present. This asymmetry is a favourite exam question." } }
          ] },
          { num: "3.2", title: "Wanting and planning", blocks: [
            { p: "**\u0425\u043e\u0442\u0435\u0442\u044c** (to want) plus an infinitive carries most planning at A2." },
            { ul: ["\u042f \u0445\u043e\u0447\u0443 \u043f\u043e\u0435\u0445\u0430\u0442\u044c \u0432 \u041c\u043e\u0441\u043a\u0432\u0443 \u2014 I want to go to Moscow", "\u041c\u044b \u0445\u043e\u0442\u0438\u043c \u0443\u0447\u0438\u0442\u044c\u0441\u044f \u2014 We want to study", "\u041e\u043d \u0445\u043e\u0447\u0435\u0442 \u043e\u0442\u0434\u043e\u0445\u043d\u0443\u0442\u044c \u2014 He wants to rest", "\u0427\u0442\u043e \u0442\u044b \u0431\u0443\u0434\u0435\u0448\u044c \u0434\u0435\u043b\u0430\u0442\u044c? \u2014 What will you do?"] },
            { callout: { k: "note", body: "\u041f\u043e\u0439\u0442\u0438 and \u043f\u043e\u0435\u0445\u0430\u0442\u044c are perfective partners of \u0438\u0434\u0442\u0438/\u0435\u0445\u0430\u0442\u044c \u2014 a first taste of the aspect system you will meet properly at B1." } }
          ] }
        ],
        remember: ["Compound future = \u0431\u044b\u0442\u044c (conjugated) + infinitive.", "\u0431\u044b\u0442\u044c is absent in the present, present in the future.", "\u0445\u043e\u0442\u0435\u0442\u044c + infinitive expresses plans."],
        quiz: { questions: [
          { q: "\u201cI will read\u201d (compound future) is\u2026", options: ["\u042f \u0447\u0438\u0442\u0430\u044e", "\u042f \u0431\u0443\u0434\u0443 \u0447\u0438\u0442\u0430\u0442\u044c", "\u042f \u0447\u0438\u0442\u0430\u043b", "\u042f \u0447\u0438\u0442\u0430\u043b \u0431\u044b"], answer: 1, explain: "Future of \u0431\u044b\u0442\u044c + infinitive.", fix: "\u0431\u0443\u0434\u0443 \u0447\u0438\u0442\u0430\u0442\u044c." },
          { q: "How does \u0431\u044b\u0442\u044c behave across time?", options: ["Always present", "Present in future and past, absent in present", "Never used", "Only in questions"], answer: 1, explain: "\u0431\u044b\u0442\u044c conjugates in past/future but is omitted in the present.", fix: "\u042f \u0431\u044b\u043b / \u044f \u0431\u0443\u0434\u0443, but \u042f \u0434\u043e\u043c\u0430 in the present." },
          { q: "\u201cWhat will you do?\u201d is\u2026", options: ["\u0427\u0442\u043e \u0442\u044b \u0434\u0435\u043b\u0430\u0435\u0448\u044c?", "\u0427\u0442\u043e \u0442\u044b \u0431\u0443\u0434\u0435\u0448\u044c \u0434\u0435\u043b\u0430\u0442\u044c?", "\u0427\u0442\u043e \u0442\u044b \u0434\u0435\u043b\u0430\u043b?", "\u0427\u0442\u043e \u0442\u044b \u0445\u043e\u0447\u0435\u0448\u044c?"], answer: 1, explain: "Future \u0431\u0443\u0434\u0435\u0448\u044c + infinitive.", fix: "\u0431\u0443\u0434\u0435\u0448\u044c \u0434\u0435\u043b\u0430\u0442\u044c." } ] } }
    ],
    project: {
      title: "Write and record a short diary of your week",
      git: "https://github.com/helpfy/ru-a2-capstone",
      gitNote: "Fork the template, add your text and audio, then submit the link.",
      statement: [
        { p: "Write 6\u20138 sentences about last week and the week ahead, then record them aloud." },
        { ul: ["Use at least four past-tense verbs with correct gender endings.", "Use the accusative for one object and the prepositional for one location.", "State two plans with the future (\u0431\u0443\u0434\u0443 + infinitive)."] }
      ],
      deliverables: ["Written text (6\u20138 sentences)", "Audio recording", "A one-paragraph reflection on the case you found hardest"],
      milestones: [
        { t: "Draft the text", verify: "Past and future sentences clearly separated." },
        { t: "Mark the cases", verify: "Label each accusative/prepositional ending you used." },
        { t: "Record", verify: "Read aloud; check gender endings against the subject." },
        { t: "Reflect", verify: "Name the single hardest ending and why." }
      ],
      acceptance: ["Gender endings match their subjects.", "One accusative and one prepositional are present and correct.", "Two future forms are formed from \u0431\u044b\u0442\u044c + infinitive.", "The reflection is specific."],
      rubric: [
        { dim: "Past tense accuracy", evidence: "Gender/number endings correct", w: 30 },
        { dim: "Case usage", evidence: "Accusative and prepositional used correctly", w: 30 },
        { dim: "Future forms", evidence: "Two correct compound futures", w: 25 },
        { dim: "Reflection", evidence: "Names a specific difficulty", w: 15 }
      ],
      reviews: ["My past endings match the subject's gender.", "I can point to my accusative and prepositional.", "My futures use \u0431\u044b\u0442\u044c + infinitive.", "My reflection is specific."]
    }
  };
  add(c2);

  /* ==================================================================== c3 */
  var c3 = {
    id: "c3", spec: "lang", code: "RU \u00b7 B1",
    title: { en: "Russian B1 \u2014 Intermediate" },
    level: { en: "Intermediate (B1)" }, workload: { en: "~12 h" },
    summary: { en: "Aspect, verbs of motion, and complex sentences \u2014 the three pillars that separate B1 from A2." },
    description: { en: "At B1 you stop translating and start thinking in Russian patterns. This course tackles the aspect system (perfective vs imperfective), the verbs of motion with their prefixes, and the subordinating structures that let you give opinions and reasons. Each element isolates one pillar, shows the contrast that learners always get wrong, and ends with a check. The capstone is a recorded two-minute opinion monologue." },
    info: { type: { en: "Guided course + capstone" }, xp: 1600, skills: [
      { name: { en: "Verbal aspect" }, xp: 550, elements: [0] },
      { name: { en: "Verbs of motion" }, xp: 500, elements: [1] },
      { name: { en: "Complex sentences & opinion" }, xp: 550, elements: [2] }
    ], stats: [
      { k: "Elements", v: "3" }, { k: "Capstone project", v: "1" }, { k: "Total XP", v: "1600" },
      { k: "Est. workload", v: "~12 h" }, { k: "Learners", v: "1.3k" }, { k: "Level", v: "Intermediate (B1)" }
    ] },
    roadmap: [
      { t: "Verbal aspect", d: "The perfective/imperfective contrast and what it signals about completion and repetition." },
      { t: "Verbs of motion", d: "\u0438\u0434\u0442\u0438/\u0435\u0445\u0430\u0442\u044c, unidirectional vs multidirectional, and the prefixes." },
      { t: "Complex sentences & opinion", d: "\u043f\u043e\u0442\u043e\u043c\u0443 \u0447\u0442\u043e, \u0447\u0442\u043e\u0431\u044b, \u043a\u043e\u0442\u043e\u0440\u044b\u0439 and expressing a reasoned view." }
    ],
    parts: [
      { id: "i1", n: 1, title: "Verbal aspect",
        goal: "Choose between perfective and imperfective deliberately, based on meaning.",
        sections: [
          { num: "1.1", title: "The core contrast", blocks: [
            { lead: "Almost every Russian verb comes in a pair. The choice between them is not about time \u2014 both can be past or future \u2014 it is about **viewpoint**." },
            { table: { head: ["Aspect", "Viewpoint", "Typical pair"], rows: [["Imperfective", "process, repetition, unfinished", "\u0447\u0438\u0442\u0430\u0442\u044c / \u0433\u043e\u0432\u043e\u0440\u0438\u0442\u044c"], ["Perfective", "completed, single result", "\u043f\u0440\u043e\u0447\u0438\u0442\u0430\u0442\u044c / \u0441\u043a\u0430\u0437\u0430\u0442\u044c"]] } },
            { callout: { k: "important", body: "Perfective verbs have **no present tense**. A perfective form that looks present is actually **future**: \u044f \u043f\u0440\u043e\u0447\u0438\u0442\u0430\u044e = I will (finish) reading." } }
          ] },
          { num: "1.2", title: "Choosing under pressure", blocks: [
            { p: "\u042f \u0447\u0438\u0442\u0430\u043b \u043a\u043d\u0438\u0433\u0443 (I was reading) vs \u042f \u043f\u0440\u043e\u0447\u0438\u0442\u0430\u043b \u043a\u043d\u0438\u0433\u0443 (I read/finished the book) \u2014 same event, different claim." },
            { ul: ["Repeated or habitual \u2192 imperfective.", "Single completed result \u2192 perfective.", "Emphasis on the fact \u2192 perfective; on the process \u2192 imperfective.", "With \u043d\u0430\u0447\u0438\u043d\u0430\u0442\u044c / \u043a\u043e\u043d\u0447\u0430\u0442\u044c \u2192 imperfective infinitive."] },
            { callout: { k: "trick", title: "Exam trick", body: "Ask: does the sentence care about **the result** or **the activity**? Result \u2192 perfective. Activity or habit \u2192 imperfective. This one question resolves most choices." } }
          ] }
        ],
        remember: ["Aspect = viewpoint, not tense.", "Perfective has no present; its present form is future.", "Result/single event \u2192 perfective; process/habit \u2192 imperfective."],
        quiz: { questions: [
          { q: "\u201cI was reading all evening\u201d is\u2026", options: ["\u042f \u043f\u0440\u043e\u0447\u0438\u0442\u0430\u043b \u0432\u0435\u0441\u044c \u0432\u0435\u0447\u0435\u0440", "\u042f \u0447\u0438\u0442\u0430\u043b \u0432\u0435\u0441\u044c \u0432\u0435\u0447\u0435\u0440", "\u042f \u0431\u0443\u0434\u0443 \u0447\u0438\u0442\u0430\u0442\u044c", "\u042f \u0447\u0438\u0442\u0430\u044e"], answer: 1, explain: "Emphasis on the ongoing process \u2192 imperfective.", fix: "Process/habit \u2192 imperfective." },
          { q: "A perfective verb in a present-looking form expresses\u2026", options: ["Present", "Future", "Past", "Command"], answer: 1, explain: "Perfective has no present; that form is future.", fix: "\u044f \u043f\u0440\u043e\u0447\u0438\u0442\u0430\u044e = I will finish reading." },
          { q: "After \u043d\u0430\u0447\u0430\u0442\u044c you normally use\u2026", options: ["A perfective infinitive", "An imperfective infinitive", "A past form", "A participle"], answer: 1, explain: "Phases (begin/continue/finish) take the imperfective.", fix: "\u043d\u0430\u0447\u0430\u0442\u044c \u0447\u0438\u0442\u0430\u0442\u044c." } ] } },
      { id: "i2", n: 2, title: "Verbs of motion",
        goal: "Use the motion verbs and their prefixes to describe travel correctly.",
        sections: [
          { num: "2.1", title: "Unidirectional vs multidirectional", blocks: [
            { p: "Russian splits motion into **one direction at one time** (\u0438\u0434\u0442\u0438/\u0435\u0445\u0430\u0442\u044c) versus **general or repeated movement** (\u0445\u043e\u0434\u0438\u0442\u044c/\u0435\u0437\u0434\u0438\u0442\u044c)." },
            { table: { head: ["", "on foot", "by vehicle"], rows: [["one way now", "\u0438\u0434\u0442\u0438", "\u0435\u0445\u0430\u0442\u044c"], ["general / repeated", "\u0445\u043e\u0434\u0438\u0442\u044c", "\u0435\u0437\u0434\u0438\u0442\u044c"]] } },
            { callout: { k: "trick", title: "Exam trick", body: "\u042f \u0438\u0434\u0443 \u0432 \u0448\u043a\u043e\u043b\u0443 = I am (right now, one way) going to school. \u042f \u0445\u043e\u0436\u0443 \u0432 \u0448\u043a\u043e\u043b\u0443 = I go to school (habitually). The same trip, different claim." } }
          ] },
          { num: "2.2", title: "Prefixes change meaning", blocks: [
            { p: "Prefixes turn a base motion verb into a family of related meanings \u2014 and usually force the perfective aspect." },
            { ul: ["\u043f\u043e- \u2014 start/set off: \u043f\u043e\u0439\u0442\u0438, \u043f\u043e\u0435\u0445\u0430\u0442\u044c", "\u043f\u0440\u0438- \u2014 arrive: \u043f\u0440\u0438\u0439\u0442\u0438, \u043f\u0440\u0438\u0435\u0445\u0430\u0442\u044c", "\u0443- \u2014 leave (away): \u0443\u0439\u0442\u0438, \u0443\u0435\u0445\u0430\u0442\u044c", "\u0432\u044b- \u2014 exit: \u0432\u044b\u0439\u0442\u0438, \u0432\u044b\u0435\u0445\u0430\u0442\u044c", "\u043f\u0435\u0440\u0435- \u2014 cross/transfer: \u043f\u0435\u0440\u0435\u0439\u0442\u0438"] },
            { callout: { k: "remember", body: "Learn motion verbs **as prefix families**. \u0438\u0434\u0442\u0438 \u2192 \u043f\u043e\u0439\u0442\u0438, \u043f\u0440\u0438\u0439\u0442\u0438, \u0443\u0439\u0442\u0438, \u0432\u044b\u0439\u0442\u0438, \u043f\u0435\u0440\u0435\u0439\u0442\u0438 \u2014 one root, five directions." } }
          ] }
        ],
        remember: ["\u0438\u0434\u0442\u0438/\u0435\u0445\u0430\u0442\u044c = one way now; \u0445\u043e\u0434\u0438\u0442\u044c/\u0435\u0437\u0434\u0438\u0442\u044c = general/repeated.", "Prefixes (\u043f\u043e-, \u043f\u0440\u0438-, \u0443-, \u0432\u044b-, \u043f\u0435\u0440\u0435-) mostly give perfective meaning.", "Learn motion verbs as prefix families."],
        quiz: { questions: [
          { q: "\u201cI go to school every day\u201d is\u2026", options: ["\u042f \u0438\u0434\u0443 \u0432 \u0448\u043a\u043e\u043b\u0443", "\u042f \u0445\u043e\u0436\u0443 \u0432 \u0448\u043a\u043e\u043b\u0443", "\u042f \u043f\u043e\u0439\u0434\u0443 \u0432 \u0448\u043a\u043e\u043b\u0443", "\u042f \u043f\u0440\u0438\u0448\u0451\u043b \u0432 \u0448\u043a\u043e\u043b\u0443"], answer: 1, explain: "Habitual movement uses the multidirectional \u0445\u043e\u0434\u0438\u0442\u044c.", fix: "\u0445\u043e\u0436\u0443 = habitual; \u0438\u0434\u0443 = one way now." },
          { q: "Which prefix means \u201carrive\u201d?", options: ["\u0443-", "\u043f\u0440\u0438-", "\u0432\u044b-", "\u043f\u0435\u0440\u0435-"], answer: 1, explain: "\u043f\u0440\u0438\u0439\u0442\u0438 / \u043f\u0440\u0438\u0435\u0445\u0430\u0442\u044c = arrive.", fix: "\u0443- = leave away; \u0432\u044b- = exit; \u043f\u0435\u0440\u0435- = cross." },
          { q: "For travelling by vehicle, \u201cone way now\u201d is\u2026", options: ["\u0435\u0437\u0434\u0438\u0442\u044c", "\u0435\u0445\u0430\u0442\u044c", "\u0445\u043e\u0434\u0438\u0442\u044c", "\u0438\u0434\u0442\u0438"], answer: 1, explain: "\u0435\u0445\u0430\u0442\u044c is the unidirectional by-vehicle verb.", fix: "\u0435\u0437\u0434\u0438\u0442\u044c = general/repeated." } ] } },
      { id: "i3", n: 3, title: "Complex sentences & opinion",
        goal: "Connect ideas and state a reasoned opinion in fluent B1 Russian.",
        sections: [
          { num: "3.1", title: "The connectors that matter", blocks: [
            { p: "Three conjunctions unlock most B1 sentence complexity." },
            { table: { head: ["Connector", "Meaning", "Example"], rows: [["\u043f\u043e\u0442\u043e\u043c\u0443 \u0447\u0442\u043e", "because", "\u042f \u0443\u0441\u0442\u0430\u043b, \u043f\u043e\u0442\u043e\u043c\u0443 \u0447\u0442\u043e \u043c\u043d\u043e\u0433\u043e \u0440\u0430\u0431\u043e\u0442\u0430\u043b"], ["\u0447\u0442\u043e\u0431\u044b", "in order to", "\u042f \u0443\u0447\u0443\u0441\u044c, \u0447\u0442\u043e\u0431\u044b \u043d\u0430\u0439\u0442\u0438 \u0440\u0430\u0431\u043e\u0442\u0443"], ["\u043a\u043e\u0442\u043e\u0440\u044b\u0439", "which/that (relative)", "\u041a\u043d\u0438\u0433\u0430, \u043a\u043e\u0442\u043e\u0440\u0443\u044e \u044f \u0447\u0438\u0442\u0430\u044e"]] } },
            { callout: { k: "important", body: "\u0447\u0442\u043e\u0431\u044b is followed by the **past form** even when the meaning is present or future: \u042f \u0443\u0447\u0443\u0441\u044c, \u0447\u0442\u043e\u0431\u044b \u043d\u0430\u0439\u0442\u0438 \u0440\u0430\u0431\u043e\u0442\u0443 (to find work)." } }
          ] },
          { num: "3.2", title: "Stating an opinion", blocks: [
            { p: "B1 expects you to give and defend a view. These frames do the job." },
            { ul: ["\u042f \u0441\u0447\u0438\u0442\u0430\u044e, \u0447\u0442\u043e\u2026 \u2014 I think that\u2026", "\u041f\u043e-\u043c\u043e\u0435\u043c\u0443, \u2026 \u2014 In my opinion, \u2026", "\u0421 \u043e\u0434\u043d\u043e\u0439 \u0441\u0442\u043e\u0440\u043e\u043d\u044b\u2026 \u0441 \u0434\u0440\u0443\u0433\u043e\u0439 \u0441\u0442\u043e\u0440\u043e\u043d\u044b\u2026 \u2014 On one hand\u2026 on the other\u2026", "\u042d\u0442\u043e \u0432\u0430\u0436\u043d\u043e, \u043f\u043e\u0442\u043e\u043c\u0443 \u0447\u0442\u043e\u2026 \u2014 This matters because\u2026"] },
            { callout: { k: "remember", body: "A B1 opinion needs three parts: a claim, a reason (\u043f\u043e\u0442\u043e\u043c\u0443 \u0447\u0442\u043e), and an example. Connectors are what turn three short sentences into one fluent statement." } }
          ] }
        ],
        remember: ["\u043f\u043e\u0442\u043e\u043c\u0443 \u0447\u0442\u043e = because; \u0447\u0442\u043e\u0431\u044b = in order to (+ past); \u043a\u043e\u0442\u043e\u0440\u044b\u0439 = relative.", "\u0447\u0442\u043e\u0431\u044b takes the past form regardless of time.", "An opinion = claim + reason + example."],
        quiz: { questions: [
          { q: "\u201cin order to\u201d is expressed by\u2026", options: ["\u043f\u043e\u0442\u043e\u043c\u0443 \u0447\u0442\u043e", "\u0447\u0442\u043e\u0431\u044b", "\u043a\u043e\u0442\u043e\u0440\u044b\u0439", "\u043a\u043e\u0433\u0434\u0430"], answer: 1, explain: "\u0447\u0442\u043e\u0431\u044b = in order to / so that.", fix: "\u043f\u043e\u0442\u043e\u043c\u0443 \u0447\u0442\u043e = because." },
          { q: "After \u0447\u0442\u043e\u0431\u044b the verb is in which form, whatever the time?", options: ["Present", "Past", "Future", "Infinitive only"], answer: 1, explain: "\u0447\u0442\u043e\u0431\u044b is followed by the past form.", fix: "\u0447\u0442\u043e\u0431\u044b \u043d\u0430\u0439\u0442\u0438 \u2014 the past-looking form is required." },
          { q: "A solid B1 opinion contains\u2026", options: ["Only a claim", "A claim, a reason and an example", "A list of facts", "A question"], answer: 1, explain: "Claim + reason + example reads as fluent B1.", fix: "Use \u043f\u043e\u0442\u043e\u043c\u0443 \u0447\u0442\u043e to link the reason." } ] } }
    ],
    project: {
      title: "Record a two-minute opinion monologue",
      git: "https://github.com/helpfy/ru-b1-capstone",
      gitNote: "Fork the template, add the audio and a transcript, then submit the link.",
      statement: [
        { p: "Record a 2-minute spoken opinion on a topic you care about, then submit the transcript." },
        { ul: ["State a clear claim and defend it with a reason and an example.", "Use at least five aspect pairs correctly (process vs result).", "Use two motion verbs with different prefixes.", "Use \u043f\u043e\u0442\u043e\u043c\u0443 \u0447\u0442\u043e and \u0447\u0442\u043e\u0431\u044b at least once each."] }
      ],
      deliverables: ["Audio (2 min)", "Transcript with aspect and connector labels", "Reflection on one aspect choice you revised"],
      milestones: [
        { t: "Outline the argument", verify: "Claim, two reasons, one example." },
        { t: "Write and label the transcript", verify: "Every verb marked P (perfective) or I (imperfective)." },
        { t: "Record", verify: "Delivered without reading word-by-word." },
        { t: "Reflect", verify: "Name one aspect choice you changed and why." }
      ],
      acceptance: ["The opinion has a clear, defensible claim.", "At least five aspect pairs are used correctly.", "Two prefixed motion verbs appear correctly.", "Connectors are used naturally, not inserted mechanically."],
      rubric: [
        { dim: "Aspect accuracy", evidence: "Perfective/imperfective chosen by meaning", w: 35 },
        { dim: "Motion verbs", evidence: "Two prefixed motion verbs correct", w: 25 },
        { dim: "Argument structure", evidence: "Claim, reason, example present", w: 25 },
        { dim: "Reflection", evidence: "Specific revision named", w: 15 }
      ],
      reviews: ["My aspect choices follow meaning, not habit.", "My motion verbs use the right prefix.", "My argument has a claim, a reason and an example.", "My reflection names a real revision."]
    }
  };
  add(c3);

  /* ==================================================================== c4 */
  var c4 = {
    id: "c4", spec: "lang", code: "EN \u00b7 B2",
    title: { en: "English B1\u2013B2 (IELTS track)" },
    level: { en: "Upper-intermediate (B2)" }, workload: { en: "~10 h" },
    summary: { en: "Tense control, academic vocabulary, cohesion and the IELTS task skills that move a band 6 to a band 7." },
    description: { en: "A focused upper-intermediate English course built around the IELTS band descriptors. You tighten tense and aspect control, build the academic vocabulary and linking devices that examiners reward, and practise Task 1 and Task 2 responses and the speaking long turn. Every element names the band-7 feature it targets and the band-6 error it removes, and the capstone is a full Task 2 essay under time." },
    info: { type: { en: "Guided course + capstone" }, xp: 1400, skills: [
      { name: { en: "Grammar range & accuracy" }, xp: 450, elements: [0] },
      { name: { en: "Academic vocabulary & cohesion" }, xp: 450, elements: [1] },
      { name: { en: "IELTS task response" }, xp: 500, elements: [2] }
    ], stats: [
      { k: "Elements", v: "3" }, { k: "Capstone project", v: "1" }, { k: "Total XP", v: "1400" },
      { k: "Est. workload", v: "~10 h" }, { k: "Learners", v: "2.8k" }, { k: "Level", v: "Upper-intermediate (B2)" }
    ] },
    roadmap: [
      { t: "Tense & aspect control", d: "Present perfect vs past simple, continuous forms, and the errors that cap a score at band 6." },
      { t: "Academic vocabulary & cohesion", d: "Precise word choice, nominalisation, and linking devices that read naturally." },
      { t: "IELTS task response", d: "Task 1 data description, Task 2 argument structure, and speaking fluency." }
    ],
    parts: [
      { id: "n1", n: 1, title: "Tense & aspect control",
        goal: "Remove the tense errors that hold a band 6 down.",
        sections: [
          { num: "1.1", title: "Present perfect vs past simple", blocks: [
            { lead: "This single contrast causes more band loss than any other. The rule is about **connection to now**, not about time itself." },
            { table: { head: ["Form", "Use", "Example"], rows: [["Past simple", "finished time, no link to now", "I visited Moscow in 2019"], ["Present perfect", "result or experience relevant now", "I have visited Moscow twice"]] } },
            { callout: { k: "important", body: "With a **finished time marker** (in 2019, yesterday, last week) use the past simple. With **unspecified time** (ever, never, twice, so far) use the present perfect." } }
          ] },
          { num: "1.2", title: "Continuous, and the -ing trap", blocks: [
            { p: "Continuous forms express duration or temporary states; using them with **state verbs** is a classic accuracy error." },
            { ul: ["I have been living here for three years. (duration to now)", "I am knowing the answer \u2715 \u2192 I know the answer \u2713", "She has been working since 7 a.m.", "State verbs (know, believe, belong, contain) resist the continuous."] },
            { callout: { k: "trick", title: "Exam trick", body: "If a verb describes a **state** rather than an action, prefer simple. Examiners treat \u201cI am knowing\u201d as an accuracy slip that caps Grammar at 6." } }
          ] }
        ],
        remember: ["Past simple = finished time; present perfect = link to now.", "Finished time markers force the past simple.", "State verbs avoid the continuous.", "For-duration-to-now \u2192 present perfect continuous."],
        quiz: { questions: [
          { q: "\u201cI ___ in Moscow in 2019.\u201d", options: ["have lived", "lived", "have been living", "live"], answer: 1, explain: "Finished time marker \u201cin 2019\u201d needs the past simple.", fix: "Finished time \u2192 past simple." },
          { q: "Which is correct?", options: ["I am knowing the answer", "I know the answer", "I have been knowing", "I am know"], answer: 1, explain: "\u201cknow\u201d is a state verb \u2014 simple form only.", fix: "State verbs resist the continuous." },
          { q: "Which needs the present perfect?", options: ["I saw him yesterday", "I have seen him twice this week", "I saw him last Monday", "I went there in May"], answer: 1, explain: "Unspecified time with present relevance \u2192 present perfect.", fix: "\u201ctwice this week\u201d has no finished-time marker." } ] } },
      { id: "n2", n: 2, title: "Academic vocabulary & cohesion",
        goal: "Use precise words and linking devices that read naturally at band 7.",
        sections: [
          { num: "2.1", title: "Precision and nominalisation", blocks: [
            { p: "Band 7 lexical resource means **precise and natural**, not merely \u201cbig words\u201d. Nominalisation \u2014 turning verbs into nouns \u2014 is a core academic move." },
            { table: { head: ["Verb phrase", "Nominalised"], rows: [["The number of cars increased sharply", "the sharp increase in car numbers"], ["People consume more energy", "rising energy consumption"], ["The data show that\u2026", "the data indicate that\u2026"]] } },
            { callout: { k: "note", body: "Nominalisation compresses ideas and raises register, but overuse makes prose heavy. Aim for one nominalised phrase per sentence, not one per clause." } }
          ] },
          { num: "2.2", title: "Cohesion that is not mechanical", blocks: [
            { p: "Examiners penalise over-obvious linking. Use devices that carry meaning, and vary them." },
            { ul: ["Contrast: however, whereas, by contrast (not just \u201cbut\u201d)", "Cause: consequently, as a result, owing to", "Addition: moreover, in addition, furthermore", "Concession: although, while it is true that"] },
            { callout: { k: "trick", title: "Exam trick", body: "Do not start every sentence with a linker. Cohesion also comes from **reference** (this trend, such measures) and **substitution**. A band-7 essay links with meaning, not decoration." } }
          ] }
        ],
        remember: ["Band 7 = precise and natural, not merely complex.", "Nominalisation raises register \u2014 use sparingly.", "Cohesion via reference and substitution, not just linkers."],
        quiz: { questions: [
          { q: "Which is the more academic nominalisation of \u201cenergy use rose\u201d?", options: ["energy got bigger", "the rise in energy use", "energy up", "energy went up"], answer: 1, explain: "\u201cthe rise in energy use\u201d nominalises the verb phrase.", fix: "Turn the verb into a noun phrase." },
          { q: "Overusing \u201cmoreover\u201d at the start of sentences is penalised because\u2026", options: ["It is wrong", "Cohesion becomes mechanical and repetitive", "It is informal", "It is too short"], answer: 1, explain: "Mechanical linking reduces the coherence score.", fix: "Vary linking and use reference/substitution." },
          { q: "\u201cThis trend\u2026\u201d at the start of a sentence is an example of\u2026", options: ["A linker", "Reference cohesion", "A nominalisation", "A concession"], answer: 1, explain: "It refers back to a previous idea \u2014 reference cohesion.", fix: "Reference links ideas without a formulaic linker." } ] } },
      { id: "n3", n: 3, title: "IELTS task response",
        goal: "Structure Task 2 and the speaking long turn to hit the band-7 descriptors.",
        sections: [
          { num: "3.1", title: "Task 2 structure", blocks: [
            { p: "A band-7 Task 2 essay answers the **whole** question, develops every idea, and stays coherent from introduction to conclusion." },
            { ul: ["Introduction: paraphrase the question and state your position.", "Body 1: one idea, explained, then a specific example.", "Body 2: a second idea, same structure.", "Conclusion: restate the position, no new ideas."] },
            { callout: { k: "important", body: "Task Response is where band 6 essays fail \u2014 usually by answering only half the prompt or giving underdeveloped, listed ideas. **Develop one idea fully** rather than listing three thinly." } }
          ] },
          { num: "3.2", title: "Speaking long turn and Task 1", blocks: [
            { p: "Task 1 needs an overview; the speaking long turn needs sustained, connected speech." },
            { ul: ["Task 1: describe the trend, then give the **overview** (\u201cOverall, \u2026\u201d) before details.", "Task 1: select and report **key features**, do not list every number.", "Speaking Part 2: use the 1-minute prep to bullet four points, then speak for the full two minutes.", "Speaking: extend with reasons and examples rather than stopping."] },
            { callout: { k: "remember", body: "Every band descriptor rewards **development**: a clear idea taken somewhere. Length without development is the most common band-6 trap." } }
          ] }
        ],
        remember: ["Task 2: paraphrase, position, two developed bodies, conclusion.", "Task 1: trend \u2192 overview \u2192 key features.", "Speaking Part 2: 1-minute prep, speak the full 2 minutes.", "Development beats listing."],
        quiz: { questions: [
          { q: "A band-7 Task 2 body paragraph should\u2026", options: ["List three ideas quickly", "Develop one idea with explanation and example", "Repeat the question", "Use as many linkers as possible"], answer: 1, explain: "Development, not breadth, drives Task Response.", fix: "One idea, explained, then exemplified." },
          { q: "In Task 1, the overview\u2026", options: ["Is optional", "Summarises the main trend before details", "Replaces the data", "Goes at the end only"], answer: 1, explain: "An explicit overview is required and is placed early.", fix: "\u201cOverall, \u2026\u201d after the trend sentence." },
          { q: "In speaking Part 2, you should aim to speak for\u2026", options: ["30 seconds", "the full two minutes", "as little as possible", "five minutes"], answer: 1, explain: "Sustained speech is rewarded; stopping early loses fluency marks.", fix: "Use prep to plan four points." } ] } }
    ],
    project: {
      title: "Write a full IELTS Task 2 essay under time",
      git: "https://github.com/helpfy/en-b2-capstone",
      gitNote: "Fork the template, add your essay and a self-marked band estimate, then submit the link.",
      statement: [
        { p: "Write a Task 2 essay (250+ words) in 40 minutes and self-assess it against the four band descriptors." },
        { ul: ["Paraphrase the prompt and state a clear position.", "Develop exactly two body paragraphs, each with explanation and example.", "Use at least three precise nominalised phrases.", "Include an overview-style conclusion with no new ideas."] }
      ],
      deliverables: ["Essay (250+ words, timed)", "Self-assessment against Task Response, Coherence, Lexis, Grammar", "One-paragraph reflection on the weakest criterion"],
      milestones: [
        { t: "Plan the essay", verify: "Position plus two developed ideas in note form." },
        { t: "Write under time", verify: "40 minutes, 250+ words." },
        { t: "Self-mark", verify: "Band estimate per criterion with one piece of evidence each." },
        { t: "Reflect", verify: "Name the weakest criterion and one fix." }
      ],
      acceptance: ["The essay answers the whole prompt, not half.", "Two body paragraphs are fully developed.", "Linking is varied and meaningful, not mechanical.", "Self-assessment cites evidence, not a bare number."],
      rubric: [
        { dim: "Task response", evidence: "Whole prompt addressed; position developed", w: 30 },
        { dim: "Coherence & cohesion", evidence: "Clear progression, varied linking", w: 25 },
        { dim: "Lexical resource", evidence: "Precise and natural, with nominalisation", w: 25 },
        { dim: "Grammar range & accuracy", evidence: "Few errors; range beyond band 6", w: 20 }
      ],
      reviews: ["I answered the entire prompt.", "Both bodies are developed, not listed.", "My linking is varied and meaningful.", "My self-mark cites evidence per criterion."]
    }
  };
  add(c4);

  /* ==================================================================== c5 */
  var c5 = {
    id: "c5", spec: "med", code: "MED \u00b7 DNT",
    title: { en: "Dentistry Theory" },
    level: { en: "Intermediate" }, workload: { en: "~12 h" },
    summary: { en: "Tooth anatomy and notation, caries and periodontal disease, and structured diagnosis and treatment planning." },
    description: { en: "A theoretical foundation for dental practice. You learn the anatomy and terminology of the tooth and supporting structures, the two conditions that dominate general dentistry \u2014 caries and periodontal disease \u2014 and how a clinician moves from chief complaint through examination and special tests to a phased treatment plan. Each element pairs the underlying science with the clinical reasoning a case demands, and the capstone is a full structured case write-up." },
    info: { type: { en: "Guided course + capstone" }, xp: 1400, skills: [
      { name: { en: "Dental anatomy & terminology" }, xp: 400, elements: [0] },
      { name: { en: "Caries & periodontal disease" }, xp: 500, elements: [1] },
      { name: { en: "Diagnosis & treatment planning" }, xp: 500, elements: [2] }
    ], stats: [
      { k: "Elements", v: "3" }, { k: "Capstone project", v: "1" }, { k: "Total XP", v: "1400" },
      { k: "Est. workload", v: "~12 h" }, { k: "Learners", v: "620" }, { k: "Level", v: "Intermediate" }
    ] },
    roadmap: [
      { t: "Dental anatomy & notation", d: "Crown, root and supporting tissues, plus the FDI system for naming teeth." },
      { t: "Caries & periodontal disease", d: "The two dominant diseases: mechanism, stages, and prevention." },
      { t: "Diagnosis & treatment planning", d: "History, examination, special tests, and a phased plan." }
    ],
    parts: [
      { id: "d1", n: 1, title: "Dental anatomy & notation",
        goal: "Name tooth structures and teeth precisely, so clinical communication is unambiguous.",
        sections: [
          { num: "1.1", title: "The tissues of a tooth", blocks: [
            { lead: "Every tooth is a layered structure anchored in bone. Knowing the layers explains why disease spreads the way it does." },
            { ul: ["**Enamel** \u2014 hardest tissue, outer crown, no nerves, does not regenerate.", "**Dentin** \u2014 bulk of the tooth, sensitive, has tubules that transmit stimuli.", "**Pulp** \u2014 nerves and vessels; pain and vitality originate here.", "**Cementum** \u2014 covers the root, anchor for the periodontal ligament.", "**Periodontal ligament** \u2014 suspends the tooth in the socket.", "**Alveolar bone** \u2014 the socket itself."] },
            { callout: { k: "important", body: "Pain localisation follows anatomy: enamel has no nerves, so decay is painless at first; once it reaches dentin and then the pulp, pain appears. This is why early caries is silent." } }
          ] },
          { num: "1.2", title: "Naming teeth: the FDI system", blocks: [
            { p: "Clinical notes must be unambiguous. The **FDI two-digit system** is the international standard: the first digit is the quadrant, the second is the tooth." },
            { table: { head: ["Quadrant", "Codes", "Region"], rows: [["1", "11\u201318", "upper right (permanent)"], ["2", "21\u201328", "upper left"], ["3", "31\u201338", "lower left"], ["4", "41\u201348", "lower right"], ["5\u20138", "51\u201385", "primary (deciduous) dentition"]] } },
            { callout: { k: "trick", title: "Exam trick", body: "The second digit counts from the midline: **1 = central incisor**, 6 = first molar, 8 = wisdom tooth. Read 36 as \u201clower-left first molar\u201d instantly." } }
          ] }
        ],
        remember: ["Enamel \u2192 dentin \u2192 pulp; enamel is insensitive and non-regenerative.", "FDI: first digit = quadrant, second = tooth from midline.", "1 = central incisor, 8 = wisdom tooth."],
        quiz: { questions: [
          { q: "Which tissue contains the nerve and blood supply?", options: ["Enamel", "Dentin", "Pulp", "Cementum"], answer: 2, explain: "The pulp houses nerves and vessels.", fix: "Enamel and dentin have no blood supply." },
          { q: "In FDI notation, tooth 36 is\u2026", options: ["Upper-right first molar", "Lower-left first molar", "Upper-left canine", "Lower-right premolar"], answer: 1, explain: "Quadrant 3 = lower left; tooth 6 = first molar.", fix: "First digit = quadrant, second = tooth." },
          { q: "Why is early caries often painless?", options: ["Enamel has no nerves", "Dentin has no nerves", "Pulp is absent", "Cementum covers it"], answer: 0, explain: "Enamel carries no nerve endings, so early decay is silent.", fix: "Pain appears once the pulp is involved." } ] } },
      { id: "d2", n: 2, title: "Caries & periodontal disease",
        goal: "Explain the two dominant diseases and their stages, and justify prevention.",
        sections: [
          { num: "2.1", title: "Dental caries", blocks: [
            { p: "Caries is a **demineralisation** process: bacteria (notably mutans streptococci) ferment sugars into acid that dissolves enamel, then dentin." },
            { ul: ["Initial lesion: white-spot demineralisation, potentially reversible.", "Cavitated lesion: surface breaks down, irreversible.", "Progression: enamel \u2192 dentin \u2192 pulp (pain, then infection).", "Prevention: fluoride, oral hygiene, reduced sugar frequency."] },
            { callout: { k: "important", body: "It is the **frequency** of sugar exposure, not the total amount, that drives caries. Ten small snacks are worse than one larger serving." } }
          ] },
          { num: "2.2", title: "Periodontal disease", blocks: [
            { p: "Periodontal disease attacks the **supporting** tissues. It is a spectrum from reversible gingivitis to destructive periodontitis." },
            { table: { head: ["Feature", "Gingivitis", "Periodontitis"], rows: [["Site", "gingiva only", "ligament and bone"], ["Reversibility", "reversible", "attachment loss is permanent"], ["Key signs", "bleeding on probing", "pockets, attachment loss, mobility"], ["Radiograph", "normal bone", "bone loss visible"]] } },
            { callout: { k: "remember", body: "The single most useful diagnostic sign is **bleeding on probing** with a measured **pocket depth**. Together they separate gingivitis from periodontitis." } }
          ] }
        ],
        remember: ["Caries = acid demineralisation; frequency of sugar matters most.", "White spot may reverse; cavitation does not.", "Gingivitis is reversible; periodontitis causes permanent attachment loss.", "Bleeding on probing + pocket depth are the key periodontal signs."],
        quiz: { questions: [
          { q: "Which is the key difference between gingivitis and periodontitis?", options: ["Bleeding", "Plaque presence", "Attachment and bone loss", "Redness"], answer: 2, explain: "Only periodontitis causes attachment/bone loss.", fix: "Gingivitis is confined to the gingiva and is reversible." },
          { q: "Caries is fundamentally caused by\u2026", options: ["Trauma", "Bacterial acid demineralisation", "Genetics alone", "Abrasion"], answer: 1, explain: "Bacteria ferment sugar into acid that demineralises the tooth.", fix: "Prevention targets sugar frequency and fluoride." },
          { q: "Which lesion can still reverse?", options: ["Cavitated", "White spot", "Pulpal involvement", "Abscess"], answer: 1, explain: "The initial white-spot lesion may remineralise.", fix: "Once cavitated, it is irreversible." } ] } },
      { id: "d3", n: 3, title: "Diagnosis & treatment planning",
        goal: "Move from chief complaint to a defensible, phased treatment plan.",
        sections: [
          { num: "3.1", title: "History and examination", blocks: [
            { p: "Diagnosis is a sequence, not a guess. Start with the **chief complaint**, then history, then examination." },
            { ul: ["History: complaint, pain character (site, duration, triggers), medical history.", "Extra-oral exam: lymph nodes, swellings, asymmetry.", "Intra-oral exam: soft tissues, teeth, periodontal probing.", "Special tests: vitality (cold/EPT), percussion, palpation, radiographs."] },
            { callout: { k: "trick", title: "Exam trick", body: "A tooth that is **tender to percussion** often points to periapical (pulp-related) pathology, whereas a tooth that reacts to **cold then settles** suggests reversible pulpitis. The special test localises the problem." } }
          ] },
          { num: "3.2", title: "A phased plan", blocks: [
            { p: "Treatment is sequenced so that urgent and foundational work precedes elective restoration." },
            { ol: ["Phase 1 \u2014 urgent: relieve pain and control infection.", "Phase 2 \u2014 stabilisation: hygiene, periodontal therapy, caries control.", "Phase 3 \u2014 definitive: restorations, prosthetics, orthodontics.", "Phase 4 \u2014 maintenance: recall and prevention."] },
            { callout: { k: "remember", body: "You do not place a crown on a tooth before controlling the periodontal and caries environment around it. **Stabilise first, then restore.**" } }
          ] }
        ],
        remember: ["Diagnosis: complaint \u2192 history \u2192 exam \u2192 special tests.", "Percussion tenderness suggests periapical pathology.", "Plan in four phases: urgent, stabilisation, definitive, maintenance.", "Stabilise before restoring."],
        quiz: { questions: [
          { q: "A tooth tender to percussion most likely has\u2026", options: ["Reversible pulpitis", "Periapical pathology", "Normal pulp", "Gingivitis"], answer: 1, explain: "Percussion tenderness suggests periapical inflammation.", fix: "Cold-then-settle suggests reversible pulpitis." },
          { q: "Which comes first in a phased plan?", options: ["Crowns", "Urgent pain and infection control", "Orthodontics", "Whitening"], answer: 1, explain: "Phase 1 manages urgent problems.", fix: "Definitive restoration comes only after stabilisation." },
          { q: "Why stabilise before restoring?", options: ["It is cheaper", "To control the caries and periodontal environment", "To save time", "Because crowns are optional"], answer: 1, explain: "A clean, controlled environment protects the restoration.", fix: "Phase 2 precedes Phase 3." } ] } }
    ],
    project: {
      title: "Write a structured dental case report",
      git: "https://github.com/helpfy/dentistry-capstone",
      gitNote: "Fork the template, add your case report and reasoning, then submit the link.",
      statement: [
        { p: "Using a provided (anonymised) patient scenario, write a complete case report from chief complaint to phased plan." },
        { ul: ["Record the chief complaint and relevant history.", "Name each tooth involved using FDI notation.", "State the diagnosis with the evidence that supports it.", "Present a four-phase treatment plan with justification."] }
      ],
      deliverables: ["Case report (diagnosis + evidence)", "FDI-annotated odontogram", "Four-phase treatment plan"],
      milestones: [
        { t: "Summarise the presentation", verify: "Chief complaint and history in clinical language." },
        { t: "Annotate the teeth", verify: "Every tooth named in FDI notation." },
        { t: "State the diagnosis", verify: "Diagnosis linked to the specific findings." },
        { t: "Write the phased plan", verify: "Four phases with a one-line justification each." }
      ],
      acceptance: ["Every tooth referenced uses FDI notation.", "The diagnosis cites specific evidence.", "The plan follows the urgent\u2192maintenance sequence.", "Prevention is addressed, not only restoration."],
      rubric: [
        { dim: "Clinical accuracy", evidence: "Anatomy and diagnosis are correct", w: 35 },
        { dim: "Notation", evidence: "FDI used consistently", w: 20 },
        { dim: "Treatment planning", evidence: "Phased and justified", w: 30 },
        { dim: "Prevention", evidence: "Preventive advice included", w: 15 }
      ],
      reviews: ["Every tooth is named in FDI.", "My diagnosis cites specific findings.", "My plan runs urgent \u2192 maintenance.", "I included prevention, not only restoration."]
    }
  };
  add(c5);

  /* ==================================================================== c7 */
  var c7 = {
    id: "c7", spec: "phys", code: "AI \u00b7 PHY",
    title: { en: "AI in Physics" },
    level: { en: "Advanced" }, workload: { en: "~12 h" },
    summary: { en: "Inverse problems, learned surrogates and symbolic discovery \u2014 where machine learning genuinely advances physical science and where it fails." },
    description: { en: "An advanced course for physicists and engineers who want to use machine learning responsibly in the physical sciences. You start from the inverse problem \u2014 reconstructing causes from measurements \u2014 and why such problems are ill-posed. You then study learned surrogates that replace expensive simulations (physics-informed neural networks, neural operators, graph networks) and what physical constraints buy you. A full element covers symbolic regression and equation discovery, including the traps of extrapolation and dimensional analysis. The capstone is a surrogate model for a physical system with an honest error and validity analysis." },
    info: { type: { en: "Guided course + capstone" }, xp: 1600, skills: [
      { name: { en: "Inverse problems" }, xp: 500, elements: [0] },
      { name: { en: "Learned surrogates & simulation" }, xp: 600, elements: [1] },
      { name: { en: "Symbolic discovery" }, xp: 500, elements: [2] }
    ], stats: [
      { k: "Elements", v: "3" }, { k: "Capstone project", v: "1" }, { k: "Total XP", v: "1600" },
      { k: "Est. workload", v: "~12 h" }, { k: "Learners", v: "510" }, { k: "Level", v: "Advanced" }
    ] },
    roadmap: [
      { t: "Physics data & inverse problems", d: "Forward vs inverse problems, ill-posedness, and what makes reconstruction hard." },
      { t: "Learned surrogates & simulation", d: "PINNs, neural operators and graph networks as fast approximations of physics." },
      { t: "Symbolic regression & discovery", d: "Recovering equations from data, and the traps of extrapolation and units." }
    ],
    parts: [
      { id: "p1", n: 1, title: "Physics data & inverse problems",
        goal: "Recognise inverse problems and understand why they are ill-posed before reaching for ML.",
        sections: [
          { num: "1.1", title: "Forward vs inverse", blocks: [
            { lead: "Physics usually gives you the **forward** model: parameters \u2192 observations. Measurement gives you the **inverse**: observations \u2192 parameters. The second is where ML is used \u2014 and where it is dangerous." },
            { ul: ["Forward: given a lens, compute the image \u2014 well-posed, deterministic.", "Inverse: given the image, recover the source \u2014 often ill-posed.", "Examples: gravitational lensing, CT reconstruction, particle tracking, seismic inversion."] },
            { callout: { k: "important", body: "An inverse problem is **ill-posed** if a solution may not exist, may not be unique, or may not depend continuously on the data. A tiny noise change then produces a large, wrong reconstruction." } }
          ] },
          { num: "1.2", title: "Regularisation and priors", blocks: [
            { p: "Because inverse problems are ill-posed, you must inject prior knowledge. Classical physics uses regularisation; ML encodes the same priors as a network architecture or a loss." },
            { table: { head: ["Approach", "Prior injected", "Note"], rows: [["Tikhonov", "smoothness", "classical, stable"], ["Sparsity", "few active sources", "compressed sensing"], ["PINN", "the governing PDE", "physics in the loss"], ["Learned prior", "data distribution", "powerful but can violate physics"]] } },
            { callout: { k: "trick", title: "Exam trick", body: "A network trained only to fit data will happily produce a reconstruction that violates conservation laws. **Physics constraints are the prior** that makes the answer admissible." } }
          ] }
        ],
        remember: ["Forward = parameters\u2192data; inverse = data\u2192parameters.", "Ill-posed: no solution, many solutions, or unstable.", "Regularisation and physics constraints supply the missing prior."],
        quiz: { questions: [
          { q: "An inverse problem is ill-posed when\u2026", options: ["It is slow", "The solution may be non-unique or unstable", "It needs a GPU", "The data is large"], answer: 1, explain: "Ill-posedness is about existence, uniqueness and stability.", fix: "Tiny data noise then causes large reconstruction error." },
          { q: "In a PINN, the extra prior is\u2026", options: ["A bigger dataset", "The governing PDE in the loss", "A deeper network", "Dropout"], answer: 1, explain: "A PINN embeds the physical equation as a penalty term.", fix: "This makes outputs respect known physics." },
          { q: "Why is a pure data-fit network risky in physics?", options: ["It is slow", "It can violate conservation laws", "It overfits images", "It needs labels"], answer: 1, explain: "Without physical constraints it may return inadmissible solutions.", fix: "Add physics-based priors or constraints." } ] } },
      { id: "p2", n: 2, title: "Learned surrogates & simulation",
        goal: "Decide when and how to replace an expensive simulator with a learned surrogate.",
        sections: [
          { num: "2.1", title: "What a surrogate is for", blocks: [
            { p: "Simulations (CFD, finite elements, molecular dynamics) are accurate but slow. A **surrogate** learns the input\u2192output map and runs orders of magnitude faster \u2014 for design, control and uncertainty quantification." },
            { ul: ["Speed: evaluate thousands of designs instead of one.", "Derivatives: differentiable surrogates enable gradient-based optimisation.", "Uncertainty: ensemble or Bayesian surrogates quantify confidence.", "Limit: a surrogate is only valid **inside its training distribution**."] },
            { callout: { k: "important", body: "A surrogate is interpolation, not physics. Extrapolating beyond the training regime can produce confident, physically impossible answers. Always report the validated domain." } }
          ] },
          { num: "2.2", title: "Architectures that respect physics", blocks: [
            { p: "The architecture encodes assumptions about the physics, which is exactly what makes these models work." },
            { table: { head: ["Model", "Respects", "Best for"], rows: [["PINN", "governing PDE", "solving/inverting PDEs"], ["Fourier Neural Operator", "translation invariance", "parametric PDE families"], ["Graph network", "particle/exchange structure", "many-body, meshes"], ["DeepONet", "operator learning", "function-to-function maps"]] } },
            { callout: { k: "trick", title: "Exam trick", body: "Match the **symmetry** of the problem to the architecture. If the physics is translation-invariant, a convolutional or Fourier operator will outperform a dense net with far less data." } }
          ] }
        ],
        remember: ["Surrogates trade accuracy for speed inside a validated domain.", "Differentiable surrogates unlock gradient-based design.", "Architecture should encode the physics symmetry.", "Never extrapolate a surrogate silently."],
        quiz: { questions: [
          { q: "A surrogate's main risk is\u2026", options: ["Being slow", "Extrapolating outside its training domain", "Using too little memory", "Having no parameters"], answer: 1, explain: "Outside the validated domain it can be confidently wrong.", fix: "Report and respect the validated region." },
          { q: "Which model best handles a translation-invariant PDE family?", options: ["Dense MLP", "Fourier Neural Operator", "k-means", "Decision tree"], answer: 1, explain: "Fourier operators encode translation invariance.", fix: "Match architecture to physical symmetry." },
          { q: "Why are differentiable surrogates valuable in design?", options: ["They look nicer", "They enable gradient-based optimisation", "They need no data", "They are exact"], answer: 1, explain: "Gradients let you optimise designs efficiently.", fix: "Differentiability is the enabling property." } ] } },
      { id: "p3", n: 3, title: "Symbolic regression & discovery",
        goal: "Use ML to propose equations \u2014 and know the traps that make discoveries false.",
        sections: [
          { num: "3.1", title: "From fit to equation", blocks: [
            { p: "Symbolic regression searches for a **closed-form expression** that fits the data, rather than a black-box function. It can rediscover real laws \u2014 and it can also find spurious ones." },
            { ul: ["Sparse identification (SINDy) recovers differential equations from trajectories.", "Genetic programming searches expression trees directly.", "Neural-guided search narrows the space of candidate terms.", "Success stories: rediscoveries of Kepler's third law, conservation laws, and simple physical relations."] },
            { callout: { k: "important", body: "A discovered equation is a **hypothesis**, not a law. It must be checked against independent data, conservation laws and known limiting cases before it is trusted." } }
          ] },
          { num: "3.2", title: "The traps", blocks: [
            { p: "Symbolic discovery is unusually easy to fool. These three traps catch most false results." },
            { ul: ["**Extrapolation**: a formula that fits the sampled range can diverge wildly outside it.", "**Units**: ignoring dimensional analysis admits physically meaningless expressions.", "**Degeneracy**: many different formulas fit finite data equally well; noise selects the wrong one."] },
            { callout: { k: "remember", body: "Insist on **dimensional consistency** and **independent validation**. If a discovered formula fails the units check, it is not a physical law no matter how well it fits." } }
          ] }
        ],
        remember: ["Symbolic regression returns closed-form expressions, not black boxes.", "A discovered equation is a hypothesis, not a law.", "Guard against extrapolation, unit errors and degeneracy.", "Independent validation and dimensional analysis are mandatory."],
        quiz: { questions: [
          { q: "Symbolic regression differs from a neural fit because it returns\u2026", options: ["A bigger model", "A closed-form expression", "A dataset", "A graph"], answer: 1, explain: "It searches for explicit formulas.", fix: "That makes it interpretable but also easy to over-trust." },
          { q: "Which check most quickly rejects a physically meaningless formula?", options: ["Dimensional analysis", "Training loss", "Batch size", "Learning rate"], answer: 0, explain: "Inconsistent units immediately falsify it.", fix: "Always apply a units check." },
          { q: "A formula fits the sampled data perfectly. Why might it still be wrong?", options: ["It is too simple", "Degeneracy and noise can select a spurious form", "It used no data", "It is dimensionless"], answer: 1, explain: "Many formulas fit finite data; noise picks the wrong one.", fix: "Validate on independent data and check limits." } ] } }
    ],
    project: {
      title: "Build a surrogate model for a physical system",
      git: "https://github.com/helpfy/ai-physics-capstone",
      gitNote: "Fork the template, add your surrogate and validation, then submit the repo link.",
      statement: [
        { p: "Pick a physical system with a known simulator (pendulum, heat equation, projectile with drag \u2026). Build a surrogate and validate it honestly." },
        { ul: ["State the input\u2013output map the surrogate learns.", "Report error inside and outside the training domain.", "Compare against a physics-informed or symmetry-aware baseline.", "State explicitly where the surrogate must not be used."] }
      ],
      deliverables: ["Surrogate implementation", "Error analysis inside vs outside the domain", "Validity statement (where it is trustworthy)"],
      milestones: [
        { t: "Define the map and domain", verify: "Inputs, outputs and the validated range written down." },
        { t: "Train and interpolate", verify: "Error inside the domain reported." },
        { t: "Probe extrapolation", verify: "Error outside the domain measured and discussed." },
        { t: "State validity", verify: "A clear boundary beyond which the surrogate must not be trusted." }
      ],
      acceptance: ["The validated domain is stated numerically.", "Extrapolation failure is measured, not hidden.", "At least one physics-based baseline is compared.", "The validity statement is specific and honest."],
      rubric: [
        { dim: "Problem framing", evidence: "Map and domain clearly defined", w: 25 },
        { dim: "Interpolation accuracy", evidence: "Error inside domain measured", w: 25 },
        { dim: "Extrapolation honesty", evidence: "Outside-domain behaviour reported", w: 30 },
        { dim: "Validity statement", evidence: "Clear usable boundary", w: 20 }
      ],
      reviews: ["I stated the validated domain numerically.", "I measured extrapolation, not just interpolation.", "I compared against a physics-aware baseline.", "My validity boundary is explicit."]
    }
  };
  add(c7);

  /* ==================================================================== c9 */
  var c9 = {
    id: "c9", spec: "clin", code: "MED CLN",
    title: { en: "Clinical Triage" },
    level: { en: "Intermediate" }, workload: { en: "~8 h" },
    summary: { en: "Triage acuity scales, the ABCDE red-flag assessment, and safe handover and documentation." },
    description: { en: "A focused course in the skill that decides who is seen first. You learn the principles of triage and the acuity scales that operationalise them, then the systematic ABCDE assessment that finds the patient who cannot wait. A full element covers handover and documentation \u2014 because a correct decision that is badly communicated is still a clinical risk. The capstone asks you to triage a set of simulated cases and justify each priority with evidence, with an honest note on the limits of self-assessment." },
    info: { type: { en: "Guided course + capstone" }, xp: 1200, skills: [
      { name: { en: "Triage principles & acuity" }, xp: 400, elements: [0] },
      { name: { en: "Systematic red-flag assessment" }, xp: 450, elements: [1] },
      { name: { en: "Handover & documentation" }, xp: 350, elements: [2] }
    ], stats: [
      { k: "Elements", v: "3" }, { k: "Capstone project", v: "1" }, { k: "Total XP", v: "1200" },
      { k: "Est. workload", v: "~8 h" }, { k: "Learners", v: "430" }, { k: "Level", v: "Intermediate" }
    ] },
    roadmap: [
      { t: "Triage principles & acuity", d: "Why we sort, and the scales (ESI, Manchester) that standardise the decision." },
      { t: "Red flags & the ABCDE approach", d: "A repeatable assessment that finds the time-critical patient." },
      { t: "Handover & documentation", d: "SBAR, closed-loop communication, and records that survive scrutiny." }
    ],
    parts: [
      { id: "t1", n: 1, title: "Triage principles & acuity",
        goal: "Explain why triage exists and place patients on an acuity scale defensibly.",
        sections: [
          { num: "1.1", title: "Why we triage", blocks: [
            { lead: "Triage does not decide who is **most unwell in absolute terms**; it decides who must be **seen first given finite resources**. That distinction is the whole skill." },
            { ul: ["Sort by urgency, not by arrival order.", "Use the greatest good for the greatest number of patients.", "Re-triage: a patient's acuity changes over time.", "Triage is a dynamic, repeated decision, not a one-off label."] },
            { callout: { k: "important", body: "A patient can be critically ill but stable right now (low priority) while another looks well but is deteriorating fast (high priority). Triage weighs **trajectory** as much as current state." } }
          ] },
          { num: "1.2", title: "Acuity scales", blocks: [
            { p: "Scales turn a judgement into a reproducible number. Know the ones used where you work and apply them consistently." },
            { table: { head: ["Scale", "Levels", "Anchor"], rows: [["ESI", "1\u20135", "1 = resuscitation, 5 = non-urgent"], ["Manchester", "red\u2013blue", "colour by time-to-see"], ["CTAS", "1\u20135", "Canadian, time targets"]] } },
            { callout: { k: "trick", title: "Exam trick", body: "ESI level 1 and 2 hinge on **high-risk presentation** and **danger-zone vitals**, not on the final diagnosis. You triage on the presentation, before the diagnosis is known." } }
          ] }
        ],
        remember: ["Triage sorts by urgency, not arrival order.", "Re-triage \u2014 acuity changes.", "ESI 1\u20135; 1 is resuscitation.", "Triage on presentation, before diagnosis."],
        quiz: { questions: [
          { q: "Triage primarily decides\u2026", options: ["Who is most unwell overall", "Who must be seen first given resources", "The final diagnosis", "Discharge order"], answer: 1, explain: "It is a resource-aware priority decision.", fix: "Not absolute severity \u2014 urgency of attention." },
          { q: "On ESI, level 1 means\u2026", options: ["Non-urgent", "Resuscitation", "Minor injury", "Routine review"], answer: 1, explain: "ESI 1 is immediate resuscitation.", fix: "Levels run 1 (highest) to 5 (lowest)." },
          { q: "Why re-triage?", options: ["Paperwork", "Acuity changes over time", "It is required hourly", "To bill more"], answer: 1, explain: "Patients can deteriorate or improve; the label must track them.", fix: "Triage is dynamic." } ] } },
      { id: "t2", n: 2, title: "Red flags & the ABCDE approach",
        goal: "Apply a repeatable assessment that reliably finds the time-critical patient.",
        sections: [
          { num: "2.1", title: "The ABCDE sequence", blocks: [
            { p: "ABCDE is the standard first assessment because it fixes the order in which threats kill: airway first, then breathing, circulation, disability and exposure." },
            { ul: ["**A**irway \u2014 is it patent? speak, stridor, obstruction.", "**B**reathing \u2014 rate, effort, oxygen saturation, chest sounds.", "**C**irculation \u2014 pulse, blood pressure, capillary refill, bleeding.", "**D**isability \u2014 consciousness (AVPU/GCS), pupils, glucose.", "**E**xposure \u2014 undress, temperature, full survey."] },
            { callout: { k: "important", body: "ABCDE is **repeated**, not done once. Treat the threat you find, then go back to A. Deterioration is detected by re-assessment, not by a single exam." } }
          ] },
          { num: "2.2", title: "Danger-zone vitals", blocks: [
            { p: "Certain numbers are red flags on their own, regardless of how the patient looks. They override a reassuring appearance." },
            { table: { head: ["Parameter", "Danger zone"], rows: [["Respiratory rate", "under 8 or over 30 /min"], ["Oxygen saturation", "below 92% on air"], ["Heart rate", "under 40 or over 130 /min"], ["Systolic BP", "under 90 mmHg"], ["Consciousness", "any new confusion"], ["Temperature", "under 35 or over 39 \u00b0C"]] } },
            { callout: { k: "trick", title: "Exam trick", body: "Hypotension is a **late** sign \u2014 young patients compensate and look well until they crash. Track respiratory rate and mental state, which change earlier." } }
          ] }
        ],
        remember: ["ABCDE: airway, breathing, circulation, disability, exposure.", "Repeat ABCDE after every intervention.", "Danger-zone vitals override a reassuring appearance.", "Hypotension is a late sign; watch respiratory rate and mentation."],
        quiz: { questions: [
          { q: "In ABCDE, which is assessed first?", options: ["Circulation", "Airway", "Exposure", "Disability"], answer: 1, explain: "Airway is first because it kills fastest.", fix: "Order: A, B, C, D, E." },
          { q: "A respiratory rate of 34/min indicates\u2026", options: ["Normal", "A danger-zone red flag", "Only anxiety", "A late sign only"], answer: 1, explain: "Over 30/min is a danger-zone red flag.", fix: "Respiratory rate is a sensitive early indicator." },
          { q: "Why is hypotension a poor early warning?", options: ["It is rare", "Young patients compensate until late", "It is hard to measure", "It is not important"], answer: 1, explain: "Compensation hides blood loss until decompensation.", fix: "Track earlier signs: RR, mentation." } ] } },
      { id: "t3", n: 3, title: "Handover & documentation",
        goal: "Communicate a triage decision safely, and document it defensibly.",
        sections: [
          { num: "3.1", title: "SBAR handover", blocks: [
            { p: "A correct decision that is communicated badly is still a clinical risk. **SBAR** is the standard structure for a safe handover." },
            { ul: ["**S**ituation \u2014 who the patient is and why you are calling.", "**B**ackground \u2014 relevant history and context.", "**A**ssessment \u2014 what you think is happening, with vitals.", "**R**ecommendation \u2014 what you want, and by when."] },
            { callout: { k: "important", body: "Always state the **recommendation** explicitly and ask for **read-back**. \u201cSo you will come now\u201d is a closed loop; a vague sign-off is not." } }
          ] },
          { num: "3.2", title: "Documentation that holds up", blocks: [
            { p: "Notes are both a clinical tool and a legal record. Write what you observed, what you decided and why." },
            { ul: ["Record vitals with times, not just a triage label.", "State the acuity decision and the reasoning behind it.", "Record the handover, including read-back.", "Note re-assessment times and any change in priority."] },
            { callout: { k: "remember", body: "\u201cPatient looked fine\u201d is a note that fails scrutiny. \u201cRR 22, SpO2 95% on air, GCS 15 at 14:10, priority 3\u201d is a note that defends the decision. **Numbers and times, not impressions.**" } }
          ] }
        ],
        remember: ["SBAR: Situation, Background, Assessment, Recommendation.", "State the recommendation and get a read-back.", "Document vitals with times and the reasoning for the priority.", "Record re-assessment and priority changes."],
        quiz: { questions: [
          { q: "In SBAR, the R stands for\u2026", options: ["Record", "Recommendation", "Review", "Referral"], answer: 1, explain: "R = Recommendation \u2014 what you want and by when.", fix: "S-B-A-R: Situation, Background, Assessment, Recommendation." },
          { q: "Read-back during handover ensures\u2026", options: ["Speed", "The message was received correctly", "Billing", "Consent"], answer: 1, explain: "Read-back closes the communication loop.", fix: "It confirms the receiver understood the action." },
          { q: "Which note is defensible?", options: ["Patient looked fine", "Seems OK", "RR 22, SpO2 95% on air, priority 3 at 14:10", "No concerns"], answer: 2, explain: "Specific numbers and times record the decision.", fix: "Avoid impressions; record observations." } ] } }
    ],
    project: {
      title: "Triage five simulated cases and justify each priority",
      git: "https://github.com/helpfy/triage-capstone",
      gitNote: "Fork the template, add your triage decisions and rationales, then submit the link.",
      statement: [
        { p: "Given five short simulated presentations, assign each an acuity category and justify it, then hand one over using SBAR." },
        { ul: ["Assign an acuity level to each of the five cases.", "Justify each with specific vitals or observations.", "Reorder the five into the order you would see them.", "Write one SBAR handover for your highest-priority case."] },
        { callout: { k: "important", body: "This is self-assessed and cannot replace supervised clinical practice. Say so explicitly and treat your answers as reasoning exercises, not clinical advice." } }
      ],
      deliverables: ["Acuity assignment + justification for five cases", "Ranked order with reasoning", "One full SBAR handover"],
      milestones: [
        { t: "Assess each case", verify: "Vitals flagged and an initial acuity assigned." },
        { t: "Justify each acuity", verify: "Each level tied to a specific finding." },
        { t: "Rank the five", verify: "An order with a one-line reason per move." },
        { t: "Write the SBAR", verify: "Situation, Background, Assessment, Recommendation all present." }
      ],
      acceptance: ["Every acuity is tied to a specific observation.", "Danger-zone vitals are identified where present.", "The ranking is internally consistent with the acuities.", "The SBAR includes an explicit recommendation."],
      rubric: [
        { dim: "Acuity accuracy", evidence: "Levels match the presentations", w: 35 },
        { dim: "Justification", evidence: "Specific vitals/observations cited", w: 30 },
        { dim: "Prioritisation", evidence: "Ranking follows acuity consistently", w: 20 },
        { dim: "Handover", evidence: "Complete, explicit SBAR", w: 15 }
      ],
      reviews: ["Every acuity cites a specific finding.", "I identified danger-zone vitals.", "My ranking is consistent with my acuities.", "My SBAR states a clear recommendation."]
    }
  };
  add(c9);

})();
