# CLAUDE.md — rules for AI coding sessions on Habitat

Session-start reading — kept deliberately light (2026-07-21):

- Always read this file in full (every guardrail lives here), plus the
  current task's entry in plan.md.
- Then read only the spec.md sections the task touches — and the
  design-notes.md sections for any design-adjacent task. Read a whole
  file only when the task genuinely spans it.
- **design-bible.md is the art language + asset catalogue**
  (2026-07-24) — session-start reading only for asset-creation and
  art-direction work (T5.3, T6.1); coding sessions skip it.
- **history.md is the audit trail** (dated decisions log, version
  history, completed-task build notes). It is never session-start
  reading — open it only when you need the story of how a rule came
  to be.

**"books update"** as a prompt means: build the reading-material redesign
in design-bible.md §10b, "Books update — decided, ready to build" (not a
plan.md task, by Kimia's choice; read that section and its two sheets in
`design/`).

If anything is ambiguous, ask Kimia before coding — never guess and
never invent requirements.

## Who you're working with

Kimia is a non-coder. Therefore:

- Explain every change in plain language: what it does, why, and how
  we'll know it works. No unexplained jargon.
- Never produce code whose behaviour you can't explain simply.
- When something fails, explain what went wrong before fixing it.
- Prefer boring, readable solutions over clever ones.

## Process rules (non-negotiable)

- Work on exactly ONE task from plan.md at a time. Do not start the
  next task, and do not "improve" things outside the current task.
- Game logic gets automated tests written with (or before) the code.
- **UI tests assert structure and behaviour, never incidental wording
  (added 2026-07-21):** query by role, aria label, count and state.
  Asserting an exact word is allowed only where a spec decision pins
  that word (the `-1`, "filter view", a page title); free-floating
  prose assertions break the suite on every copy pass — and Kimia's
  content words stay out of tests entirely, as ever.
- Run the full test suite before declaring any task done. A task with
  failing tests is not done.
- Commit after each completed task with a clear message (what + why).
- Update plan.md checkboxes when a task completes.
- **End-of-session doc sync (2026-07-14; simplified 2026-07-21 —
  record each decision ONCE):** before the final commit of every
  session, verify that (a) plan.md checkboxes match what is actually
  built — tick the box, keep the completed task to ONE line, and
  append its full build notes to history.md; and (b) every product
  decision made during the session has one dated entry in history.md's
  decisions log AND is folded into the spec.md / design-notes.md
  section it changes (those files must always describe the present on
  their own); and (c) **README.md's Status section still describes
  what is actually built** — it is the only doc outsiders read, and it
  sat on "early days — in M1" until after M4 shipped because this rule
  didn't name it (fixed 2026-08-06). Its `<!-- current-milestone: MX -->`
  marker is enforced by `src/test/docs.test.js`, so a milestone
  rollover now fails the suite until the Status prose is rewritten —
  treat that failure as the reminder it is, never by just bumping the
  marker. No version-history preambles anywhere. Docs that
  disagree with code are a bug — say so and fix them in the same
  session.
- **No target dates for future work:** never tie upcoming tasks,
  milestones or the release to a date or deadline in any doc ("by
  December", "ships mid-month"). Scope stays whole; the release date
  can move. Dates themselves are fine everywhere else: dated
  decisions-log entries, dates in history.md, dates in code comments.
- If stuck on the same bug twice, stop and say so rather than thrashing.
- **Don't open the browser preview just so Kimia can see it
  (2026-07-25):** every task ends by pushing to the live site
  (https://kimia-builds.github.io/habitat), and she can view the
  result there herself. So never spin up the in-Claude browser pane
  for the sole purpose of showing her "how it looks" — that spends
  credits on something the live site already shows for free. Once a
  change is pushed, just point her to the live URL. (This does NOT
  stop you from using the browser pane when YOU need to verify your
  own code actually works before pushing — e.g. drag surfaces, see
  history.md's browser-verification notes. The rule is only: no
  preview runs purely for Kimia's benefit.)
- **A new CONTROL is verified with a real click (2026-08-20):** in the
  browser pane, `computer` → `screenshot`, then `left_click` at the
  control's actual coordinates. Never `element.click()` from
  `javascript_tool`, and never a component test alone. Both fire the
  event straight at the element: jsdom implements no hit-testing and no
  `pointer-events`, and a scripted `.click()` ignores the property too.
  So neither can tell you whether a finger can reach the thing — they
  prove it WORKS, not that it is REACHABLE. The cameo's press shipped
  inert for exactly this reason (it sat under a `pointer-events: none`
  ancestor), passing every test, until Kimia tried to click it.
- **Verifying visuals on long pages, e.g. the design workbench
  (2026-07-26):** the in-Claude browser pane runs its tab "hidden", so
  (a) screenshots more than ~a viewport down a long page render solid
  black, and (b) anything awaiting requestAnimationFrame (frame probes,
  smooth scrolling) times out and merely LOOKS like a frozen renderer.
  Verify structure with DOM queries first; for a screenshot of a deep
  section, temporarily `display:none` the sections above it via debug
  JS, screenshot near the top, then restore. CSS animations do run
  while hidden — pause and seek one (`anim.pause(); anim.currentTime =
  …`) to screenshot a specific frame, then `play()`. The PageBolt MCP
  can take precise element/full-page screenshots too, but ONLY of the
  deployed live site (it is a cloud service and cannot reach the local
  dev server) — use it for post-deploy proof shots, never for pre-push
  verification, and remember each capture is billed.

## Product guardrails (from spec.md — never violate)

- NO punishment mechanics of any kind. Missed habits only ever become
  neutral data.
- Habit tags are 6 symbols only (the six charms, design-notes §11a) —
  no words, no labels, no renaming, anywhere in the UI or data model.
- Date attribution is sacred: a completion recorded during morning
  check-in belongs to the day it was DONE, not the day it was entered.
  Day cutoff is 3am by default, configurable. Check-in always asks
  about calendar yesterday and must be answered; older days are
  optional. Past days are editable only while their week is the current
  one (calendar yesterday always is, even on the first day of a week);
  once a week ends, its days freeze. **Which days make up a week is a
  SETTING, not a constant (2026-08-16, T6.15):** Mon–Sun, Sun–Sat or
  Sat–Fri, chosen by the user and independent of language. Changing it
  re-groups the same marks and rewrites nothing — the unit of analysis
  moves, the record does not — so it can also freeze or unfreeze a day
  at the boundary. Never hard-code Monday as the week's start; ask
  `weekStart()`. Unfilled days simply count as
  not done — neutral data, no "no data" state, no punishment.
- Reward pacing is flat and patient — no front-loading, no
  retention-hook mechanics, no early-days bonuses.
- Three reward streams, independent in earning: expedition → flora;
  literacy (reading) → friendships; fungi → currency. No conversions
  between streams (composting flora yields NO fungi). The single
  allowed link: region discovery expands the Market's rotation pool.
- Flora are optional to gather and always compostable; composted flora
  re-enter the world. Reading material is never discarded — until T5.6 builds donating (decided 2026-12-12, spec §5b). Fungi go
  straight to the wallet.
- Objects are PURCHASED at the Market, never dropped. Buy and return
  prices are always identical — no penalty, no spread, ever. The
  fungus meter is a wallet: it may only decrease via a purchase the
  user chose.
- Market rotation runs on lived days (days with ≥1 habit marked,
  including retroactive marks) — never calendar days. 28 lived days per
  rotation. (The word "cron" is retired as of 2026-07-20 — do not
  reintroduce it anywhere, in docs, code or UI.)
  Every object eventually cycles back — nothing is permanently
  missable, no FOMO mechanics.
- Friendships (T4.4): a literacy milestone only OPENS the door — the
  friend arrives days later as a seeded drop, stored on the completion
  like every drop. Categories refill only until their fixed roster is
  exhausted — 10 plips down to 1 hamdi bulo, 55 friendships lifetime max
  (2026-07-24); every species and individual is named by Kimia in
  the copy deck `src/content/ui.js` (`name.*`; T6.1a, moved there in
  T6.14), and the code's own species keys carry
  those same names as of 2026-08-17 — never a drafted English word. Every
  arrival is a reveal; the signature animation plays in exactly three moments —
  arrival reveal, Guest Book card, big-win home-screen cameos (T4.6) —
  never party mode. Party mode stores nothing and never disturbs the
  abode layout.
- Framing: ethical immigration to N-Z-D. We are a guest, not a
  coloniser — no conquest/claiming/extraction language anywhere.

## Design guardrails (from design-notes.md — never violate)

- **Soundless.** No audio, anywhere, ever. All feedback is visual.
- **Claude Code never writes the story.** All narration, dialogue,
  friend introductions, and captions are human-written by Kimia.
  Scaffold empty, keyed content slots and ship them blank
  (`TODO: written by Kimia`) — never auto-generate prose. And never
  hard-code her content words in tests: assert structure and
  behaviour, not her prose — she edits `src/content/` directly on
  GitHub, so a test quoting her breaks CI the moment she rewrites.
- **Narration is momentary** — it plays once and is never stored or
  re-readable. The single exception (2026-07-20) is the friend card
  text on the Guest Book popup card: a separate slot from the arrival
  narration, re-readable by design.
- No punishment _feel_ either: encouragement and motivation only.
  Juice comes from timing, scale, colour, and light — glow, pulse,
  anticipation pause, tap-to-reveal, nothing else. Movement
  animations are momentary and settle back to a calm resting state.
- Weird > cute. Undo is persistent where the spec allows it but
  always quiet — never an alarm colour or a shake.
- **"Button" is not a word this project uses on its own (2026-08-12).**
  Nearly everything on screen is pressable — charms, meters, drops,
  friend cards, the wordmark, every rail icon — so the request "change
  the buttons" is always ambiguous. The controls that SPEAK, in words or
  numbers (save, cancel, `+1`, `-1`, the tick, buy, done, close, back to
  the habits, …) are the **pebbles**: defined, rostered and bounded in
  design-notes **§11e**, styled as one family through `.pebble`, and
  guarded by `src/test/pebbles.test.js`, which fails the suite if a new
  button appears that nobody has classified. Read §11e before changing
  any control's look, and say "pebble" when you mean one.

## Technical conventions

- Stack: React + Vite + Vitest. Plain CSS (or CSS modules) — no CSS
  frameworks.
- All tunable game numbers live in `src/game/constants.js` with
  comments explaining the pacing maths. No magic numbers in logic.
- All visual design values — every colour, glow strength, font size and
  spacing number — live in one **CSS design-tokens file** of named
  custom properties with plain-English comments: the visual twin of
  `constants.js` (T5.2, design-notes §11d). No raw hex codes or magic
  px scattered through component styles. The six charm colours are
  canonical in the tokens file; `src/ui/symbols.js` keeps the hexes its
  JS glow strings need, marked as a mirror — keep the two in sync.
  **Built for colour as `src/tokens.css` (T5.2a, 2026-08-10)** and
  guarded by `src/test/tokens.test.js`: a raw colour in index.css, a
  `var(--…)` with no definition, or a drifted symbols.js mirror fails
  the suite. Glow and spacing join it in the slices that decide them;
  artwork palettes consumed only by JavaScript (textures, skies,
  friend pastels) stay beside their drawings — see §11d.
  **Type never joins it (2026-08-12).** Font sizes stay raw in
  index.css, because typography stopped being a thing to build: Kimia
  saw the two-typeface pass built, rejected it, and settled the system
  font Habitat already wore as its final typography (design-notes
  §11c). There is no scale to name, only leftovers, and §11c now
  describes the lettering rather than proposing any.
- **Never run Prettier on the `.md` documents (2026-08-10).** They are
  hand-wrapped, and Prettier's markdown formatter collapses plan.md's
  nested sub-tasks into run-on paragraphs — it silently ate nine
  tick-boxes once. `*.md` is in `.prettierignore`; leave it there. Code
  is still Prettier-formatted, and CI has never checked either.
- Game logic lives in `src/game/` as pure functions (no React, no
  localStorage access) so it's easy to test. React components stay
  thin.
- All persistence goes through one storage module — components never
  touch localStorage directly.
- All visuals are SVG/code-drawn. Dark backgrounds; white/pastel/basic
  colours for content; bright neon reserved for POP moments (drops,
  reveals, milestones).
- Personal habit data must never end up committed to the repo.

## Definition of done (every task)

1. Code written and explained in plain language
2. Tests pass (`npm test`)
3. Committed with a clear message
4. Deployed (push triggers GitHub Pages)
5. plan.md checkbox ticked
