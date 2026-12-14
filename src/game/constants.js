// All tunable game numbers live here (CLAUDE.md rule: no magic numbers
// in logic). Pacing maths for meters/drops arrives in M2/M3 — for now
// this holds the fixed shape of the habit model.

// Habit tags are exactly 6 abstract symbols, stored only as a number
// 1..6. No words, no labels, anywhere (spec §4.1). What each symbol
// looks like is decided in T5.1; what it MEANS lives only in Kimia's head.
export const SYMBOL_COUNT = 6

// Difficulty determines how far a completion advances the expedition
// meter (exact amounts arrive in T2.1).
export const DIFFICULTIES = ['easy', 'medium', 'difficult']

// The six schedule shapes from spec §4.1:
//   daily     — every day
//   weekdays  — specific days of the week, e.g. Mon/Wed/Fri
//   nPerWeek  — any N days each week, e.g. 3× per week
//   nPerDay   — N times each day, e.g. drink water 3× a day; each of the
//               N completions counts on its own, and the day is fulfilled
//               at N (fewer is neutral data, never punished)
//   whenever  — unscheduled; done when done
//   oneTime   — a to-do, not a repeating habit (added 2026-07-13): done
//               once, then auto-archived. Undo-able only on the day it
//               was checked off; no streaks; listed under "tasks
//               completed" in the weekly view (T2.3).
export const SCHEDULE_TYPES = [
  'daily',
  'weekdays',
  'nPerWeek',
  'nPerDay',
  'whenever',
  'oneTime',
]

// The Habitat day starts at 3am, not midnight, so a habit finished at
// 1am counts for the evening before (spec §4.2). Configurable in
// Settings (stored in storage's settings). Whole hours only, 0–23;
// 0 means plain midnight-to-midnight days.
export const DEFAULT_DAY_CUTOFF_HOUR = 3

// How often an OPEN page re-checks the clock, so a tab left open
// overnight notices the new Habitat day by itself — no refresh needed
// (Kimia's requirement, 2026-07-15). Once a minute is far more than
// enough for a boundary that moves once a day, and costs nothing.
// (The page also re-checks immediately whenever the tab comes back
// into view, since browsers throttle timers in background tabs.)
export const CLOCK_CHECK_MS = 60 * 1000

// The daily startup moment (T4.5's slot, filled for real in T5.2e,
// design-notes §12f): once per Habitat day the rolling planet takes the
// screen, then the app fades in over it. Two numbers, and §12f is strict
// about the first one — "a few seconds. Anything long enough to want to
// skip is too long. If it ever feels like a wait, it has failed."
//
// The hold is how long the planet has the screen to itself; the fade is
// how long it then takes to give it back. A tap during the hold ends it
// early and goes straight to the fade — the fade itself is never
// skipped, because it IS the handover, not a delay before one.
export const STARTUP_HOLD_MS = 3200
export const STARTUP_FADE_MS = 1500

// The farewell an archived tile gets before it leaves the list (Kimia's
// call 2026-08-11): it sinks downward and fades instead of vanishing
// mid-blink. Long enough to be seen as a movement, short enough that it
// never becomes a wait — the tile is already archived in the data by
// then, so nothing depends on this number but the eye.
export const ARCHIVE_FAREWELL_MS = 420

// How long a meter's movement takes to play out and settle back
// (T5.2e, design-notes §4). A plain forward step is brief; a roll-over —
// an expedition segment completed, a new literacy level — is the
// celebratory beat and takes its time. index.css animates the bar for
// exactly these spans, and the two must be kept in step (the same
// arrangement ARCHIVE_FAREWELL_MS has above). Nothing waits on either
// number but the eye.
export const METER_MOVE_MS = 700
export const METER_ROLLOVER_MS = 1100

// How long the meters hold their PRE-check-in numbers before travelling
// to the new ones (T5.2e, design-notes §4; Kimia's call 2026-08-16).
// The check-in screen has no header, so closing it CREATES the meters
// rather than updating them — and a bar that is born at its new length
// has no distance left to cross. This is the pause that gives it one:
// long enough for the header to have arrived and the eye to have found
// the bars, short enough that nobody is waiting on it.
export const CHECKIN_MOVE_HOLD_MS = 700

// How long a just-dropped habit tile stays lit where it landed (Kimia's
// call 2026-08-11). Releasing a drag used to snap the tile into place
// and drop its highlight in the same instant, which made a re-order hard
// to follow. Now the tile glides into its new slot and KEEPS the raised,
// charm-lit look it had in hand for this long afterwards — long enough
// to see where it went — before easing back to its resting colour. The
// glide and the fade-back are CSS (index.css, .habit-row--settling);
// keep this number in step with them.
export const DROP_SETTLE_MS = 1000

// How long a muted tile takes to drift down to its new place (T6.23a).
// Closing an eye moves a tile, and a tile that simply APPEARED lower
// down would read as the list glitching — so it travels there, on the
// same easing a dropped tile glides with. Unlike a drop it arrives with
// no fanfare: it is on its way out of your eyeline, not being shown off.
// The drift itself is CSS (index.css, .habit-row--drifting); this is the
// same span, and it exists so the app knows when the movement is over
// and can take the class off again.
export const MUTE_DRIFT_MS = 420

// Weekday numbers use the ISO convention: 1 = Monday … 7 = Sunday.
// (Chosen over JavaScript's own 0=Sunday counting because ISO weeks are
// what the schedule engine in T1.2 will reason about.)
export const WEEKDAY_MIN = 1
export const WEEKDAY_MAX = 7

// ───────────────────────── T2.1: the three meters ─────────────────────────

// EXPEDITION METER — fully predictable (spec §5 Stream 1).
//
// Every completion advances it by exactly this many steps, no matter
// the habit's difficulty (Kimia's decision 2026-07-15: 1:1:1 — easy,
// medium and difficult all count the same here; the difficulty field
// stays on habits for later use, e.g. drop odds in M3). Extras beyond
// an N-per-day target count too: every tap is one step.
export const EXPEDITION_STEPS_PER_COMPLETION = 1

// 5-year pacing maths (spec §5: the earn curve is designed for years):
//
//   Kimia's real pace is ~3.5 taps/day (her estimate, 2026-07-15)
//   3.5 taps/day × 365 days ≈ 1,280 steps a year
//   1,280 × 5 years          ≈ 6,400 steps in 5 years
//
// So the Map (T4.1) should spread its regions across roughly 6,400
// steps for the planet to take ~5 years to know. RECALIBRATION
// (Kimia's decision 2026-07-15): revisit TAPS_PER_DAY_ESTIMATE every
// ~6 months against real completion history (plan T6.2). Safe to
// retune: the meter is always computed fresh from history, so changing
// a constant can never corrupt what's already been earned.
export const TAPS_PER_DAY_ESTIMATE = 3.5
export const EXPEDITION_FIVE_YEAR_STEPS = 6400

// The expedition meter's ROLLING BAR (T2.2, Kimia's decision
// 2026-07-16): a full 5-year bar would move ~0.016% per tap —
// invisible. Instead the bar fills over a small segment, rolls over,
// and starts again, with the running total shown beside it.
//
//   100 steps ÷ 3.5 taps/day ≈ 29 days — the bar refills about
//   monthly, so every single tap visibly nudges it (1% each).
//   6,400 five-year steps ÷ 100 = 64 segments, a number the Map
//   (T4.1) can later line its regions up with.
export const EXPEDITION_SEGMENT_STEPS = 100

// LITERACY METER — fed by reading-material drops (spec §5 Stream 2).
//
// Points per piece, by rarity: dictionaries are rare treasures,
// magazines everyday reading. PROVISIONAL values — the real pacing
// depends on drop rates, which are designed (with a 5-year simulation)
// in T3.1; retune these there. The shape is what matters now.
export const READING_TYPES = ['magazine', 'novel', 'dictionary']
export const LITERACY_POINTS = {
  magazine: 1,
  novel: 4,
  dictionary: 12,
}

// The 10 friendship milestones — one per friend category, lowest
// literacy first (plips … hamdi bulos, spec §5). Reaching a threshold
// opens that door; the friend then arrives later as a drop (T4.4).
// PROVISIONAL thresholds, sketched for ~5 years assuming roughly a
// magazine a week, a novel a month and a few dictionaries a year
// (≈ 150 points/year ≈ 730 over 5 years — so hamdi bulos land near year 5).
// T3.1's simulation is the referee; retune there. Gaps widen as they
// climb because later friendships should be the long, patient ones.
export const LITERACY_MILESTONES = [
  10, // plips
  30, // baluhms
  65, // krupengks
  115, // zalas
  180, // liwi bi-jijis
  260, // meuhys
  355, // rassatts
  465, // woigolps
  590, // chitus
  730, // hamdi bulos
]

// READING STAGES (spec §5 Stream 2, Kimia 2026-10-08) — the SECOND
// measure fed by the same literacy points. The literacy level decides
// which friends can arrive; the reading stage decides what we can SEE
// inside our reading material. Six stages, from total bafflement
// (pictures only) to fully comprehensible text. PROVISIONAL: a stage
// starts at its threshold in literacy points, stage 1 from the start;
// tune in the drop simulation, here and nowhere else.
export const READING_STAGE_THRESHOLDS = [0, 30, 115, 260, 465, 590]

// How likely each stage is to be the one a new book's text comes from,
// among the stages the reader has reached (Kimia 2026-10-12: newer
// stages are LIKELIER). Entry 0 is stage 1. Only the stages reached
// count, so at stage 3 the odds are 1 : 2 : 3 (the newest is half of
// all drops), and at stage 6 they are 1 : 2 : 3 : 4 : 5 : 6 (the newest
// is 6 in 21). Earlier stages keep recurring for ever. Tune here.
export const READING_STAGE_WEIGHTS = [1, 2, 3, 4, 5, 6]

// How many different texts each stage holds per type — 16 : 4 : 1,
// the same ratio as the drops themselves. 6 x (16 + 4 + 1) = 126 texts.
export const READING_POOL_PER_STAGE = {
  magazine: 16,
  novel: 4,
  dictionary: 1,
}

// The literacy meter's hover reveals a plain 0–100 scale (T4.5,
// Kimia's call 2026-07-21): the 10 friendship levels × 10 each, so 10
// means the first door (plips) has just opened and 100 is hamdi bulos.
// A pure display mapping layered over the milestones above — it
// changes nothing about pacing.
export const LITERACY_LEVEL_SCALE = 100

// ──────────────── T2.4: habit line graphs (field notes) ────────────────

// Each graph's zoom levels unlock purely by the habit's AGE in days —
// never by completions (Kimia's decision 2026-07-16): a 12-week-old
// habit with zero marks still graphs a flat zero line. Age counts
// inclusively — the day a habit is created is day 1 — so day-by-day
// unlocks on the habit's 3rd day on the list, week-by-week after 3
// full weeks, 4-weeks-at-a-time after 12. The idea: a zoom level only
// appears once there's enough life to fill it (3 points minimum).
export const GRAPH_UNLOCK_AGE_DAYS = {
  day: 3, // 3 days   → 3 daily points
  week: 21, // 3 weeks  → 3 weekly points
  fourWeek: 84, // 12 weeks → 3 four-week points
}

// FUNGUS METER — a wallet, not a progress bar (spec §5 Stream 3).
// Fungi are whole mushrooms: every credit, price and refund is a
// positive whole number, and the balance can never go below zero.
// Drop rates live in the T3.1 section below; object prices arrive in
// M4/M6.

// …and yet in T4.5 the wallet's DISPLAY becomes a bar after all
// (Kimia's call 2026-07-21): full at this many fungi, empty at zero
// or below. Pacing maths, from the drop constants below:
//
//   ~15 fungi income per 28-lived-day rotation
//   40 ÷ 15 ≈ 2.7 rotations of patient saving to fill the bar
//   placeholder prices are 6/12/18, so a full bar buys the top tier
//   twice over
//
// The bar CLAMPS at both ends — past 40 it simply sits full; the
// exact number lives behind the meter's hover.
export const WALLET_BAR_MAX = 40

// ───────────────────────── T3.1: the drops engine ─────────────────────────

// FLORA (Stream 1) — steady finds tied to expedition progress.
//
// Kimia's decision 2026-07-19: every consecutive window of this many
// expedition steps is guaranteed to contain exactly ONE flora find,
// at a random step inside the window. Steady like the plan asks — a
// drought is impossible (the longest possible wait is just under two
// windows) — yet each find still lands as a small surprise.
//
//   25 steps ÷ 3.5 taps/day ≈ a find a week
//   6,400 five-year steps ÷ 25 ≈ 256 flora in 5 years
export const FLORA_WINDOW_STEPS = 25

// READING MATERIAL (Stream 2) — rarer and surprising: a plain chance
// per tap, nothing guaranteed. Targets follow the sketch in the
// literacy notes above (a magazine about weekly, a novel about
// monthly, a few dictionaries a year), sized so the last friendship
// door (hamdi bulos, 730 points) opens just inside 5 years:
//
//   3.5 taps/day × 365 ≈ 1,278 taps/year
//   magazine   0.045/tap → ~57/yr × 1 pt  ≈ 57 pts
//   novel      0.011/tap → ~14/yr × 4 pts ≈ 56 pts
//   dictionary 0.0028/tap → ~3.6/yr × 12 pts ≈ 43 pts
//   total ≈ 157 pts/year → ≈ 785 pts over 5 years (≥ 730 ✓)
//
// The referee for these numbers is the 5-year simulation test in
// drops.test.js; retune here, never in logic.
export const READING_DROP_CHANCES = {
  magazine: 0.045,
  novel: 0.011,
  dictionary: 0.0028,
}

// FUNGI (Stream 3) — occasional currency. A tap has this chance of
// dropping a small CLUSTER of mushrooms (sizes weighted below,
// average 1.5), giving ~0.15 fungi per tap:
//
//   28-lived-day rotation × 3.5 taps/day ≈ 98 taps → ~15 fungi/rotation
//
// Kimia's decision 2026-07-19: income should afford about one
// mid-priced object per rotation — so when M6 prices the Market, a
// mid-priced object should cost ≈ 10–12 fungi.
export const FUNGUS_DROP_CHANCE = 0.1
export const FUNGUS_CLUSTER_WEIGHTS = [
  { amount: 1, weight: 6 },
  { amount: 2, weight: 3 },
  { amount: 3, weight: 1 },
]

// ───────────────────────── T4.1: the Map ─────────────────────────

// The planet has 16 equal regions (Kimia's decision 2026-07-19), each
// spanning an equal slice of the 5-year expedition:
//
//   6,400 five-year steps ÷ 16 regions = 400 steps per region
//   400 steps ÷ 3.5 taps/day ≈ 4 months — a new region roughly three
//   times a year, steady for 5 years (flat pacing, spec §5: no
//   front-loading, no droughts).
//   400 steps = 4 bar-segments of 100, so regions line up exactly
//   with the rolling bar the meter already shows.
//
// Steps beyond the 16th region stay in the 16th — the planet's ~5-year
// practical sizing (spec §5). The T6.2 recalibration is where the
// numbers get revisited when real pace drifts from the estimate.
export const MAP_REGION_COUNT = 16
export const MAP_REGION_STEPS = EXPEDITION_FIVE_YEAR_STEPS / MAP_REGION_COUNT

// TEMPORARY, while the region maps are being designed (Kimia, 2026-12-14):
// every region on the Map can be opened, discovered or not. Set back to
// false once the designs are finished (plan.md T5.9).
export const MAP_PLAYTEST_ALL_REGIONS = true

// Which flora species are LANDMARKS — the large tree-like finds that
// appear permanently on the Map in the region where they dropped
// (spec §5 Stream 1, decision 2026-07-19). Flora have no species at
// all until the T6.1 content pools name them, so this set ships empty
// and the Map shows no landmark markers yet — the mechanics beneath
// (game/map.js) are built and tested, waiting for T6.1 to fill it.
export const LANDMARK_FLORA = new Set([])

// How often a new flora find is the LOCAL flora of the region we are in;
// the rest of the time it is one from a region already discovered. Kimia
// asked for the local one to be the most common (2026-10-09); this number
// is Claude's placeholder, to be tuned in play.
export const FLORA_LOCAL_SHARE = 0.6

// ───────────────────────── T5.3l: mother trees and keepsakes ──────

// How many expedition steps into a region its mother tree is found —
// "about midway through the region" (spec §5).
export const MOTHER_TREE_STEPS_IN = MAP_REGION_STEPS / 2

// KEEPSAKES: an EXTRA find, on top of the flora. Every window of this many
// steps holds one, once any mother tree has been found (Kimia's call
// 2026-10-09: about one keepsake for every 3–4 flora finds).
//   25 steps per flora × 3.5 = 88 steps ≈ 25 days at 3.5 taps a day
export const KEEPSAKE_WINDOW_STEPS = Math.round(FLORA_WINDOW_STEPS * 3.5)

// ───────────────────────── T3.2: drop arrival ─────────────────────────

// How long an arriving drop sits at the top of the page before fading
// away (Kimia's decision 2026-07-19: the object lingers a few seconds,
// clickable; clicking holds it). First-occurrence reveals never fade —
// they wait to be dismissed.
export const ARRIVAL_LINGER_MS = 6000

// Composting (T5.6): how long a flora takes to crumble into the soil, and
// into how many specks. Momentary, and nothing waits on it.
export const COMPOST_CRUMBLE_MS = 900
export const COMPOST_SPECKS = 30

// DIFFICULTY nudges the odds of the CHANCE-BASED drops — reading and
// fungi (Kimia's decision 2026-07-19 — this is the future use that
// difficulty was kept for on 2026-07-15). Flora finds are
// window-guaranteed, so
// difficulty doesn't apply there. The nudge is deliberately modest:
// difficulty should flavour luck, never become a strategy.
export const DIFFICULTY_DROP_MULTIPLIER = {
  easy: 0.9,
  medium: 1.0,
  difficult: 1.2,
}

// ───────────────────────── T4.4: friendships ─────────────────────────

// The 10 friend categories (spec §5 Stream 2), lowest literacy first —
// one door per LITERACY_MILESTONES threshold above, in the same order.
//
// KEYS ONLY, no words (T6.1a, Kimia's call 2026-08-10). These used to
// carry drafted names written by Claude on 2026-07-20 and classed as
// game data. They are words a player reads, so they are copy, and copy
// is human-written (CLAUDE.md): the names now live in
// `src/content/names.js`, where Kimia writes them, and a species with a
// blank slot is simply shown without a name.
//
// What survives here is the key — an internal id that is never
// displayed. It orders the ladder, names the CSS animation classes
// (`friend-anim-plip`) and keys the narration slots in narration.js.
//
// THE KEYS ARE THE WORLD'S OWN WORDS (Kimia, 2026-08-17). They were
// Claude's own draft words, kept on the argument that
// an internal id is nobody's reading material. Kimia's ruling is that
// there is no such place in Habitat: she should never open a file and
// read a word her world does not use. So the keys were renamed to the
// species' names on N-Z-D, and nothing here may be given a drafted
// English word again. Renaming them cost nothing and broke nothing,
// because saved games store a category NUMBER, not a key — which is
// still true, so a future rename is equally cheap if she renames a
// species. The display name in names.js is separate and stays hers to
// change at any time.
export const FRIEND_CATEGORIES = [
  { key: 'plip' },
  { key: 'baluhm' },
  { key: 'krupengk' },
  { key: 'zala' },
  { key: 'liwi-bi-jiji' },
  { key: 'meuhy' },
  { key: 'rassatt' },
  { key: 'woigolp' },
  { key: 'chitu' },
  { key: 'hamdi-bulo' },
]

// How many individuals each category ever sends, lowest literacy first
// — the fixed roster of design-bible §9c and spec §5: 10 plips down
// to a single hamdi bulo, 55 friendships in a lifetime. Indexed like
// FRIEND_CATEGORIES above. `src/content/names.js` carries exactly this
// many name slots per species.
export const FRIEND_ROSTER = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1]

// WHEN a friend arrives (Kimia's decisions 2026-07-20):
//   - a category's FIRST friend is due 1–5 Habitat days after its door
//     opens (its milestone is crossed) — "sometime in the following
//     days" (spec §5): anticipation first, surprise second;
//   - repeats are allowed: each NEXT friend of the same category waits
//     20–50 days after the previous one ACTUALLY arrived, so friends
//     can never bunch up, however long the app sat closed.
// Both waits are seeded per category + individual — pure functions of
// the world seed, so undo/redo returns the identical friend on the
// identical day. Rough pacing at ~150 literacy points/year: the first
// door opens within weeks and hamdi bulos near year 5; a category refills
// roughly monthly, so the community feels alive early and busy late.
// The T6.2 recalibration retunes these if it ever feels crowded.
export const FRIEND_FIRST_DELAY_DAYS = { min: 1, max: 5 }
export const FRIEND_REPEAT_GAP_DAYS = { min: 20, max: 50 }

// ───────────────────────── T4.3b: the Market ─────────────────────────

// The stall rotates on LIVED DAYS — days with at least one habit
// marked, including retroactive check-in/backfill marks (spec §4.2's
// definition) — never on calendar days. Counted straight from
// completion history, so gap days don't advance the clock and undo
// quietly turns it back. 28 lived days per rotation (spec §5 Stream 3:
// 4 weeks of showing up) ≈ 112 calendar days at Kimia's daily pace —
// the stall feels unhurried, like everything else here.
export const MARKET_ROTATION_LIVED_DAYS = 28

// The stall's size and the pool behind it (both Kimia's calls
// 2026-07-20). Every discovered Map region adds its curiosities to the
// pool (spec §5 Stream 3: the one deliberate link between streams), so
// the stall grows more surprising over the years, never less:
//
//   3 objects × 16 regions = 48 curiosities across the ~5-year planet
//   a stall of 4 slides 4 further along the pool each rotation,
//   wrapping — every object is back on offer within ⌈pool/4⌉
//   rotations, so nothing is ever permanently missable (spec §5).
//
// Until the second region is discovered the pool holds only 3, so the
// stall simply shows 3 — the stall never shows more than the pool.
export const MARKET_STALL_SIZE = 4
export const MARKET_OBJECTS_PER_REGION = 3

// Kimia's prices (2026-12-13), in whole fungi: [smallest, largest]. The
// Market's size slider picks the price inside the range — bigger (or, for
// the bowl and the specks, more) is dearer. A keepsake has one price,
// MARKET_KEEPSAKE_PRICE below. Which drawing is in which family is in
// market.js.
export const MARKET_PRICE_RANGES = {
  symbol: [4, 12], // the spiral; the one-size charms, stars, arch, basket sell at 4
  smoke: [5, 15],
  rock: [3, 18],
  disc: [3, 18],
  vessel: [2, 5], // by the amount of liquid
  bark: [1, 6], // both logs
  crystal: [7, 13], // the crystals and the pyramid
  fungus: [1, 1], // one size, one price
  specks: [3, 8], // by the number of specks
}

// Price tiers for pool slots that have no drawing yet (Kimia's call
// 2026-07-20). Each region offers one object per tier. Sized
// against the fungus income worked out at T3.1 (~15 fungi per
// 28-lived-day rotation at Kimia's pace):
//
//   12 — the mid object: about one per rotation, the pacing target
//        from 2026-07-19 ("~1 mid-priced object per rotation")
//   18 — the dear one: asks for saving across a rotation or two
//    6 — the small one: always within easy reach
//
// Buy and sell prices are ALWAYS identical (spec §5: no penalty, no
// spread) — these numbers are both.
export const MARKET_PRICE_TIERS = [6, 12, 18]

// A keepsake bought at the stall (2026-12-12): Kimia's one price for every
// plant and colour (2026-12-13).
export const MARKET_KEEPSAKE_PRICE = 12

// ───────────────────────── T4.6: home-screen cameos ─────────────────────────

// The third (and last) moment a friend's signature animation may play
// (design-notes §8): a friend turns up on the habit list to celebrate a
// BIG WIN, performs once, and the moment settles back to the calm list
// — nothing stored, no scoreboard. The three win types and their
// thresholds are Kimia's calls (2026-07-21):

// A BIG DAY: this many completions against one Habitat day. At her
// ~3.5 taps/day pace, 8 is a genuinely big day — a few times a month
// at most, never routine.
export const CAMEO_BIG_DAY_COMPLETIONS = 8

// A RECORD STREAK: a habit's current streak beats its own all-time
// record. The floor is the shortest run worth a visit, in the streak's
// own unit — a day-counted habit (daily, weekdays, Mondays-and-
// Thursdays, N-per-day) says nothing until five fulfilled days are
// banked, because the reward pacing is flat and patient and a
// congratulation on day one is an early-days bonus.
//
// The week floor went to 1 earlier on 2026-08-20 — one fulfilled week
// is already a week of work — and came straight back to 2 the same day,
// when Kimia read what it produced: "1-week coding practice streak
// record!". A run of one is not a run of anything, whatever the
// arithmetic behind it says, so two consecutive weeks is where a week
// habit's first celebration lives. Her rule that every new best after
// that is celebrated is untouched — it just cannot start at one.
export const CAMEO_STREAK_RECORD_MIN = { day: 5, week: 2 }

// …and how far the run must travel before the SAME record streak may
// be celebrated again (Kimia's call 2026-08-20, the fix for T4.6's
// worst bug: a run that has beaten its record beats it again every
// single day, so the "rarest" cameo was visiting daily forever).
//
// The visit anchors on the day the record actually falls — the first
// day the run passes the old best AND clears the floor — and then
// recurs one step at a time from there:
//
//   old best 6, daily      → 7, 12, 17, 22 …   (step 5)
//   never broken, daily    → 5, 10, 15, 20 …   (the floor is the anchor)
//   old best 3, N-per-week → 4, 5, 6, 7 …      (step 1 — every new best)
//
// The anchor is fixed for the life of the run (the old best cannot
// change while the run is alive), so the pattern never drifts.
export const CAMEO_STREAK_RECORD_STEP = { day: 5, week: 1 }

// A LIVED-DAY MILESTONE: every this-many lived days (50, 100, 150 … —
// her draft message read "50 lived days!"). Fires only on the crossing
// day itself; at daily use that's ~7 cameos a year.
export const CAMEO_LIVED_DAY_STEP = 50

// How long the cameo visits before settling back to the calm list: one
// full performance of the slowest signature animation (~4s, see the
// friend-anim-* keyframes in index.css), plus an unhurried beat to read
// the message, plus the fade. Then it's gone until the next visit that
// still qualifies — no persistence, no nagging.
export const CAMEO_LINGER_MS = 9000

// …and how long a visit you can PRESS stays (Kimia's call 2026-08-20).
// Roughly double, because the two visits ask different things of you: a
// big day or a milestone is watched, and nine seconds is a whole
// performance and a beat to read the words. A record streak also has to
// be NOTICED as pressable, read, and decided about — and nine seconds
// to spot something, understand it and reach for it is not a moment, it
// is a reflex test. Only the pressable visit waits; the others stay as
// momentary as they were.
export const CAMEO_OPENABLE_LINGER_MS = 18000

// How many of yesterday's habit rows the check-in shows before it folds
// the rest behind a `…` (Kimia's call 2026-08-14). The check-in is meant
// to be a glance and a few taps, so the offer to update earlier days —
// and the done pebble — must stay near the question rather than a scroll
// below a long list. At the compressed row height 8 rows still leave
// both within one screenful on a laptop; press the `…` to see the rest.
export const CHECKIN_ROWS_BEFORE_MORE = 8
