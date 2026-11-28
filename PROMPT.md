# HELPFY — Master Design & Build Prompt

> Send this whole file to GPT as the brief. One source of truth for vision, design, screens and rules.

---

## 1. What Helpfy is

**Helpfy** is a Telegram Mini App that gives one home to every service a person living in
Russia (especially Iranian students and newcomers) needs daily. Instead of juggling
bank-transfer chats, broker apps, visa agencies and language schools, the user opens one
mini app and finishes the whole task.

- **One line:** "Every service you need. One home."
- **Feels like:** a premium fintech + concierge product — calm, confident, fast.
- **Platform:** Telegram WebApp 6.x+, mobile-first, one hand, thumb reach.
- **Strategy:** front-end at full fidelity; backend / LLM / bot plug in later with zero UI change.

## 2. Users

| Persona | Needs | Language |
| --- | --- | --- |
| Iranian student in Moscow | roommates, sending money home, student visa | Persian (RTL) |
| Newcomer / expat | exchange to Toman, visa steps, language courses | Russian, Persian |
| Iranian professional (tour / work) | transfers, invitations | Persian, English |

Non-negotiable: **EN / RU / FA**, automatic RTL flip, Vazirmatn for Persian, all text
switching live without reload.

## 3. Files (no build step, no framework, no bundler)

```
index.html    all screens + markup            ← source of truth
app.js        all logic, i18n, routing        ← single script, no modules
styles.css    all styling                     ← append new blocks at the end
preview.html  device-frame iframe preview for demos
PROMPT.md     this brief
```

Legacy standalone pages (still working, not part of the SPA — keep in sync only if asked):
`exchange.html|js`, `hamkhoonefy.html`, `visafy.html`, `educational.html`, `platform.js`.

## 4. Design system

- **Aesthetic:** premium fintech, architectural, luminous. Light is the flagship;
  dark mode is first-class, not an afterthought.
- **Type:** Inter (Latin/Cyrillic 400–900), Vazirmatn (FA 400–800). Wordmark "HELPFY"
  uppercase, wide-tracked, weight 900, blue gradient dot.
- **Color:** paper `#ffffff` / `#fafafa`, ink `#0d0d0f`, navy `#1428a0`, violet `#8f7bff`.
  Semantic accents per service: green `#1fb35c` (buy/positive), red `#e5484d`
  (down/negative), blue `#2f6fed`, teal `#12a886`, violet `#7b4bd8`.
- **Surfaces:** hairline borders `rgba(17,17,17,.05)`, inner white top-highlight,
  inset glass, 2-level tiles.
- **Depth:** 3 shadow tiers (rest .03 / raised .08 / floated .28–.4) + colored accent glow.
- **Rounded:** cards 20–28px, pills 999px, icon buttons 34–42px.
- **Numbers:** always `font-variant-numeric: tabular-nums`, tight negative tracking,
  big weights (800) for prices — the price is the hero.
- **Motion:** 600ms `cubic-bezier(.22,1,.36,1)` reveals, blur-in, pressed scale states,
  letter-rise splash. All motion guarded by `prefers-reduced-motion`.
- **Interactions:** 40px+ touch targets, Telegram `HapticFeedback` (light on tap,
  success on confirm), focus-visible rings.
- **No emoji.** Icons and badges are inline SVG or typographic currency symbols (₽ $ ₮ € £ ¥).
  Trend arrows (▲ ▼) are typographic, not emoji.

## 5. The Exchange screen (chand-style ordering, most important screen)

Three stacked blocks, in this order.

### 5a. Currency tiles
2-column grid of 6 tiles: **US Dollar, Euro, Russian Ruble, Tether, Pound, Yuan**.
Each tile: colored circular badge with the currency symbol, name, code, today's change
(`▲ 286` green / `▼ 31` red) and the big live price in Toman. The selected tile gets an
accent border + soft ring in its own currency color. Tap to select.

### 5b. Detail + line chart
Selected currency header (badge, name, code, change), then a **large price** as the hero,
then `H` / `L` for the period, then a **filled area line chart** (gradient fill, 2.4px line,
dot with white ring at the last point) in that currency's color, then range buttons
**1D / 1W / 1M / 1Y / 5Y** — each range reshapes the series amplitude
(0.22% / 0.6% / 1.3% / 5.5% / 22%).

### 5c. Order panel (the point of the screen)
Plain-language flow, one input, one result:

1. Two big tabs: **I want to buy** / **I want to sell** — green when buying, red when selling.
2. A circular ⇅ swap button below the amount box flips buy ⇄ sell in one tap.
3. One big amount input: the customer types how much they want (e.g. `5000`), with the
   currency badge + code beside it. Label reads "I want to buy Russian Ruble".
4. Result line changes meaning with the tab: **You pay** (buy) / **You get** (sell), big
   number + "Toman".
5. Rate line `1 RUB = 703 Toman`.
6. Optional **Limit** checkbox → your own price input overrides the rate.
7. Big CTA that states the whole deal: "Buy 70,280 Toman" / "Sell 3,486,000 Toman".
8. Quick amount chips (100 / 1 000 / 5 000 / 25 000) fill the amount.
9. Footnote: Toman = 10 IRR · live reference rates · market rates on request.

**Pricing rules:** buy uses the **ask** (mid × 1.004), sell uses the **bid** (mid × 0.996),
limit overrides both. Amounts are plain numbers, formatted with thousands separators.

**Rate sources (with failover, 8s timeout each):**
`open.er-api.com/v6/latest/USD` (primary, gives IRR + all fiat) →
`api.frankfurter.dev/v1/latest?base=USD&symbols=IRR,RUB,EUR,GBP,CNY` (ECB, secondary) →
CoinGecko `simple/price?ids=tether` for USDT. Toman = IRR ÷ 10.
Refresh every 60s. On failure show `• offline · last known` and keep last values.
Day-open values persist in `localStorage.helpfy_open` under the date so the day's change is real.

## 6. Other screens (all in the same SPA)

- **Home:** splash → topbar (brand, theme, EN/RU/FA) → hero → Ask Helpfy AI → service bands.
- **Housing (Hamkhoonefy):** search, budget chips (≤20k/35k/50k), district chips, listing
  cards with roommate info, Request → "Requested", favorites.
- **Visa (Visafy):** 3 tracks (student / tour / work), step wizard with document checklist,
  submit gated until steps + docs complete, reset.
- **Courses (Educational):** catalog cards, enroll → "Enrolled", summary counter.
- **Account:** avatar chip in the topbar (only when logged in), housing requests, course
  enrollments, visa applications, sign out.
- **Ask Helpfy AI:** quick chips + input, typing indicator, structured answer card with
  facts (uses live rates). Local keyword KB today, drop-in LLM later.
- **Laya AI brain (live):** when the local KB has no confident match, Ask Helpfy calls
  the Laya decision API (`POST /v1/systemone`, `multilingual` checkpoint) for intent
  classification + complexity probability, then routes on `answer_confidence ≥ 0.55`
  (exchange / housing / visa / education) with live facts. Config lives in the `LAYA`
  block in app.js. Direct browser calls are refused by the API's CORS preflight, so
  production must point `LAYA.endpoint` at the included `laya-proxy-worker.js`
  (Cloudflare Worker, holds the key server-side); without it the KB answers alone.

## 7. Navigation & auth

- Bottom tab bar: Home / Exchange / Housing / Visa / Courses.
- **Browse-first gating:** the app opens and is browsable; signing in is requested at the
  moment it's needed (e.g. tapping Exchange shows an auth sheet, not a wall).
- Account is reached by tapping the avatar chip; when logged out a "sign in" pill shows.

## 8. Theming

`html[data-theme=dark]` flips the palette, persisted in `localStorage.helpfy_theme`,
auto-follows Telegram `colorScheme` on first launch. Every surface and sentence stays
legible in both modes — no hardcoded white/black text that disappears.

## 9. i18n rules (EN / RU / FA)

- `LANGS` holds screen copy; `GROWTH_T` holds feature-module copy. `applyLang()` merges
  them into a single `t` and writes every `data-i18n` / `data-i18n-title` node live.
- A string that isn't in all three languages doesn't ship.
- `t.dir` is `"rtl"` for Persian and drives `document.dir`; CSS flips arrows, rows and
  text alignment with `html[dir="rtl"]` rules. Use logical properties
  (`margin-inline-start`, `text-align: start`) so RTL needs no duplicated CSS.
- Persisted via `localStorage.helpfy_lang`.

## 10. Engineering rules that prevent recurring bugs

1. **Render only after i18n.** All boot renders run at the very end of `app.js`, after
   `applyLang(saved)`. Any render before that crashes on `undefined.replace(...)`.
2. **Merged dictionary.** The language getter must return the merged `t`
   (`LANGS + GROWTH_T`), never the raw `LANGS[lang]`, or feature keys are missing.
3. **Never format into `type="number"`.** Assigning `"69,720"` to a number input is
   silently dropped by the browser and the field reads empty. Read-only outputs are
   `type="text"`.
4. **Flex children need `min-width: 0`.** Number inputs refuse to shrink; without it a
   row blows out to ~900px inside a 300px card and gets clipped by `overflow: hidden`.
5. **Scope delegated handlers.** Generic listeners (`.seg`, `.qchip`) must be scoped to the
   markup they own, or a delegated `data-pair` lookup resolves `undefined` and throws.
6. **Cross-check the dictionary:** every `data-i18n` key in HTML must exist in the dict,
   otherwise the original English text silently stays.
7. No `node`/`bun` available for syntax checks — verify behavior in a real browser
   (Playwright) and keep the console error-free.

## 11. Quality bar

- Zero console errors, no dead CSS/JS, no broken states on load, theme switch or
  language switch. Splash always hands off to the app.
- Every affordance has rest / active / focus / reduced-motion states.
- Nothing overflows horizontally at 360px; check after every layout change.
- Works in EN, RU and FA (RTL) without a separate layout.

## 12. Roadmap

- **Phase 1 ✅** identity, i18n, theming, splash, navigation, growth screens.
- **Phase 2 ✅** chand-style exchange: tiles, detail chart with ranges, buy/sell order
  flow, limit orders, live rates with failover.
- **Phase 3 (next)** real backend: Telegram Bot, accounts, rate caching, listings,
  visa processing, payments; real LLM behind Ask Helpfy.