# spec.md — HABITAT

_This file is the current state of the product — read the sections
your task touches. The dated decisions log and the version-by-version
history live in **history.md** (the audit trail): consult it only when
you need to know how a rule came to be._

## 1. One-line pitch

**Habitat**: a personal habit tracker where completing habits carries us
through **ethical immigration to the alien planet N-Z-D** — getting to
know the land, gathering its flora, trading glowing fungi at the local
market for curiosities, learning the local language, and earning
friendships within the community. Habit by habit, we build a habitat.

**Framing note:** we are a newcomer, not a coloniser. We don't conquer,
claim, or extract. We arrive, we learn, we integrate. The planet and its
society were thriving before us; the privilege is being welcomed in.

## 2. Why this exists

Kimia has used habitica.com for 6 years and hit its "delight ceiling."
This project injects new energy into habit gamification, serves as a
learning project for AI-assisted development, and doubles as a public
portfolio piece.

**Design brief:** keep Habitica's bones (habits, streaks, progression),
replace its reward layer entirely. No pets, no pet food, no armour, no
battles.

## 3. Constraints & non-goals

- **Who uses it (revised 2026-08-17).** Built for Kimia, and friends
  and family use it too — each in their own browser, which is why
  accounts were never needed: a fresh browser is a fresh world, and the
  browser itself is what keeps one person's record apart from another's.
  Still **no login, no passwords, no multiplayer.** The optional
  two-device sync (§8) is named by a **pairing code, not an identity** —
  it never learns who anyone is.
- Web app. Hosted free on GitHub Pages; code public on GitHub.
- Personal habit data stays private in the browser (localStorage) — never
  committed to the repo.
- **No punishment mechanics.** Missed habits cause no damage, decay, or
  loss. They simply appear in weekly data.
- Non-goals for v1: social features, seasonal events (candidate for v2).
  **A phone companion and cross-device sync left this list on
  2026-08-17** (Kimia's call): friends and family who use Habitat asked
  to mark habits away from a laptop, and habits are a
  several-times-a-day affair, so the laptop-only rule was costing real
  marks. Both are planned, neither is built — **M7 is sync, M8 is the
  phone**, in that order and for a reason (see plan.md). The phone is
  deliberately a LIMITED companion, not a second full Habitat: scope in
  §5b, feel in design-notes §14.
- **Device stance — wide screens, by width (2026-07-23; threshold
  lowered 2026-08-12).** Habitat is designed for wide screens and
  **small-screen layouts are parked indefinitely**. Below **740px**
  viewport width the whole app is replaced by a single full-screen
  message — Kimia-written copy in a content slot — and at 740px and
  wider the app runs unchanged. The gate is a **width rule, not a device
  rule** (Kimia's call 2026-08-12): it began at 1024px, which also kept
  phones and tablets out, but that was cutting a desktop window off long
  before the layout gave way. At 740px a portrait tablet renders the
  real app; that trade was made knowingly. The floor is where the layout
  actually breaks — the wordmark and the widest possible date need 656px
  side by side, and the left icon rail begins overlapping the habit
  tiles at about 704px, so 740 is the first width at which both still
  hold. This is a **reversible gate**, not a teardown: every existing
  feature stays built, so a future responsive pass simply
  removes/softens the gate and adds small-screen layouts. The
  desktop-only startup animation (§5) is one moment _inside_ this block,
  no longer a special case on its own.
  **What the gate becomes (2026-08-17).** M8 replaces the blocked
  message below 740px with the phone companion (§5b), so the gate stops
  being a wall and becomes a **fork**: below 740px the phone shell, at
  740px and above the app unchanged. Note what that means for tablets —
  a portrait tablet is already on the wide side of the line, so it gets
  the full Habitat, not the phone. Until M8 lands the gate is also the
  **feature flag** that hides the work: nothing below 740px renders
  today, so a half-built phone shell can ship to the live site session
  after session without any user seeing it, and softening the gate is
  the deliberate last task.
- **Safety net (2026-07-27).** If any screen ever fails to draw, one
  calm full-screen message replaces it — Kimia-written copy in a
  content slot — instead of the blank black page React otherwise
  leaves behind. It says something went wrong, asks that the maker be
  told, and points at a refresh; there is no in-app way back, by
  design. Nothing is lost when it shows: habits live in storage, which
  a drawing failure never touches. It is a net, not a cure — every
  crash it catches is still a bug to fix.

## 4. Core mechanics

### 4.1 Habits (one unified type)

There is exactly **one** task type: the customisable habit. No
dailies/habits/to-dos distinction. Each habit has:

- Name, optional description
- A schedule the user defines. Shapes: **daily**, **specific weekdays**
  (e.g. Mon/Wed/Fri), **N-per-week** (fulfilled by N _distinct_ days
  with at least one completion — three marks on one day advance the
  week by one, not three), **N-per-day** (each completion counts; the
  day is fulfilled at N; extras are recorded and kept), **whenever**
  (unscheduled, no streak — no expectation, no pressure), and
  **one-time** (a to-do: one completion finishes it for good and
  auto-archives it; undoing that mark the same day un-archives it).
  One-time is a _schedule shape_ of the single unified habit type — it
  does not reintroduce Habitica's habit/daily/to-do split.
- **Every repeating shape presents as a counter (2026-07-19, plan
  T3.2b):** the UI control for daily, weekdays, N-per-week, N-per-day
  and whenever is the same running count with an unlimited +1 — never
  a one-tap toggle. Fulfilment and streaks judge exactly as before;
  taps beyond the goal are recorded and kept, and every tap counts
  toward the expedition meter and drops (see decisions log). One-time
  is an empty tick-box (hover: "mark done"); ticking it finishes and
  archives the to-do (2026-07-21). The count
  reads as bare **count/goal** — since T4.5 the trailing "today" is
  gone, the date display above the list having taken that job — and the
  reversing control beside the **+1** reads **-1**.
- **One of exactly 6 symbols** (each paired with its own colour).
  Since 2026-07-19 these are the six **charms** — crown (gold),
  cherries (coral), shell (pink), anchor (lavender), shield (sky),
  key (teal); line-drawn SVGs, full spec in design-notes §11a. The
  symbol **is** the tag — no word labels, no naming, no renaming,
  ever. Meaning lives entirely in the user's head, never explicit
  categories like "diet".
- Difficulty, set at creation: **easy / medium / difficult**. (Amended
  2026-07-15: difficulty does NOT affect the expedition meter — every
  completion advances it the same one step. The field is kept for
  future use, e.g. nudging drop odds in M3.)

### 4.2 Day boundaries & the morning check-in

- Every completion is logged with an accurate timestamp against the day
  it belongs to.
- If **yesterday** ended with scheduled habits unresolved, the next
  visit opens with a **check-in**: "mark the habits you completed
  yesterday." The check-in **always refers to the actual calendar
  yesterday**, no matter how long we've been away — and yesterday
  **must be answered**; only older days are optional. Only an
  unresolved yesterday triggers the check-in: older editable days never
  nag (optional means optional), they're simply reachable from it —
  or any time via "edit past days".
- **Owed vs asked for (Kimia's call 2026-08-14).** The two ways into the
  check-in leave by different doors. The one you are **owed** — the
  morning's, or a day rolling over while the page is open — keeps every
  rule above: yesterday must be answered, and **done is the only exit**.
  One you **asked for**, from the rail's "edit past days", is a visit,
  and a visit can be left: a press outside the panel closes it. Marks
  are saved as they are made either way, so nothing is lost by leaving;
  what a click-away does not do is record yesterday as answered.
- **Done lands you at the top (Kimia's call 2026-08-14).** Pressing done
  returns you to the top of the habit list however far down the page you
  were when the check-in opened, because the meters sit in the header
  bar and the movement they held through the check-in (design-notes §4)
  plays the moment it closes — the answer's whole payoff is up there.
  Clicking away from a check-in you asked for does **not** jump: nothing
  was held, so the page stays where it stood.
- **The backfill window (2026-07-14, replaces the earlier "no data"
  idea):** a past day can be filled in or corrected only while its week
  is still the current one. Every day of the current week stays
  editable until the week ends; once a week has passed, its days are
  frozen. **The week's shape is a setting (2026-08-16, T6.15)** — Mon–Sun,
  Sun–Sat or Sat–Fri, the user's choice and independent of language —
  so which days are frozen moves with it. Changing the shape re-groups
  the same marks and rewrites none of them: the unit of analysis moves,
  the record does not. A Sunday spike lands in a different bar because
  the bars are drawn differently, not because anything was edited. It is
  chosen from a **"week shape" pebble** beside the language options at the
  foot of the **field notes** (the historical-data page) — and nowhere
  else — which opens a small popup of the three shapes (Kimia's calls
  2026-10-09 and 2026-10-11). The language options themselves stand at
  the foot of every page. The one thing the shape does
  not drive is the **habit form's weekday boxes and the habit list's
  schedule line** (`tue/thu/sun`): they follow the
  language (Farsi starts on Shanbeh, English on Monday; Kimia 2026-10-09).
  The Sunday ritual stays tied to the literal Sunday for v1. The one exception is **calendar yesterday, which is always
  editable** — so a Monday-morning check-in can still fill in Sunday,
  and last week's numbers simply update. Days never filled in just
  count as **not done**, which (as always) is neutral data, not a
  punishment. There is no separate "no data" state.
- **Critical correctness requirement:** retroactive marks are recorded
  against the day they were _done_, not the day they were _entered_. If
  Monday morning we mark Sunday's habits, the data says Sunday. Habitica
  gets this wrong; we will not. This rule gets its own automated tests.
- **Definition of a "lived day":** a day counts as lived once it has at
  least one habit marked against it — including marks added
  retroactively via check-in/backfill. Lived days are the clock for the
  market rotation (see Stream 3). (Renamed 2026-07-20; this was called
  a "cron" until then, after Habitica's term. The word is retired
  everywhere — it collided with the scheduling sense of cron and with
  the daily startup, which fires on day rollover, not on this.)
- **Day cutoff: 3am by default**, configurable in settings. A habit
  completed at 1am counts for the evening before.
- **A "visit" includes returning to an already-open tab** (2026-07-15):
  the page re-checks the clock once a minute and the moment the tab
  comes back into view, so a tab left open overnight flips to the new
  day — and owes its check-in — without a refresh, like Habitica.

## 5. Rewards: three independent streams

Reward pacing principle (learned from Habitica): **no front-loading, no
retention hooks.** Habitica showers new users with rewards then tapers —
fine for acquisition, fatal for long-term delight. Habitat has one
patient super-user who will show up every day. Rewards are steady, slow,
and never come too early. The earn curve is designed for years, not
weeks.

### The three meters (permanent fixtures)

All three meters sit **permanently at the top of the app** (amended
2026-07-16: on the habit list and the pages reached from it — the
morning check-in stays meter-free and focused). Each is clickable,
opening its own growing world:

- **Expedition meter** → opens the **Map**: the discovered planet,
  populating region by region over time — **16 regions at full
  discovery** (design-bible §11c), sized for ~5 years. The meter
  itself grows infinitely.
- **Literacy meter** → opens the **Bookcase**: every magazine, novel,
  and dictionary we've ever received, filling shelves over time. Grows
  infinitely.
- **Fungus meter** → opens the **Market**. This one is a **wallet**: it
  rises with fungus drops and falls with purchases. The only meter that
  can go down — and only ever by our own choice to spend. (Since T4.5
  it is a bar like the others — clamped 0–40 fungi — with the exact
  balance behind its hover; decisions log 2026-07-21.)

### Stream 1 — Expedition: getting to know the planet

- **Expedition meter:** fully **predictable**. Each completion advances
  it a fixed amount — the same for every habit regardless of difficulty
  (decision 2026-07-15). No randomness in the meter itself.
- Meter progress = **planet discovery**: new regions of the planet
  gradually revealed on the Map as we get to know our new home.
- Along the way we **come across flora** as drops — the plant life of
  N-Z-D, discovered as we get to know the land. Collecting is
  **optional**: flora can be gathered and grown, or left where they
  are. Any gathered flora can be **composted** back to the world at any
  time (a Habitica lesson: non-returnable rewards forced clutter).
  Composted flora re-enter the world and may be encountered again —
  nothing is ever truly lost, so there's no pressure to hoard.
  **Composting yields nothing** (no fungi) — flora are discoveries, not
  money.
  A new find offers **gather** or **compost**; composting one already at
  home is a drag (§5b, "Giving things back").
- Gathered flora live in the **Abode**, arrangeable like everything
  else there.
- **Each region's native flora and its mother tree (2026-10-09,
  replacing the 2026-07-19 landmark-flora rule).** Every Map region
  has **one distinct native flora** — 16 silhouettes in all (design-bible
  §9a) — and silhouette is what tells species apart. A region's flora
  arrives in five steps, in order: (1) a picture or symbol of it appears
  on the newly discovered region of the Map; (2) a **new-flora reveal**
  dialogue; (3) its **shape starts dropping**, in one size (small) and
  six soft pastels, as every flora does (design-bible §9a); (4) about **midway through the region**, a
  **discovery dialogue** for the region's **mother tree** — the same
  species at super-size, too big to carry — whose **marker is revealed on
  the Map and is permanent** (undoing the very completion that dropped it
  takes the reveal back, consistent with all drops); (5) the region's
  **keepsake** starts dropping — a tendril, fruit, leaf, branch or blossom,
  **one variety per region**, an **extra** drop rather than one of the
  region's flora finds. Gathering from a mother tree means collecting the
  keepsake, never the tree itself: the keepsake goes to the Abode and is
  compostable as usual, while the tree stays where it grows, on the Map,
  regardless. Small flora don't appear on the Map. There are **16 mother
  trees — exactly one per Map region, enforced** (2026-07-24): the drop seeding
  guarantees each region receives its own, placed as the expedition passes
  through it.
  Shapes and keepsakes already discovered **keep dropping for the rest of
  the game**, but a region's **local flora is always the most common** in
  that region. _(Built 2026-12-12: a find's shape follows its region. Flora
  found before then, which had no stored shape, **take the local flora of
  the region they were found in** — Kimia's call 2026-12-12, replacing her
  2026-10-09 "keep the look they have now". The new-plant message, the
  mother tree message and the keepsakes are built too (2026-12-12); only
  step 1 and the Map marker wait for the Map work.)_ **A flora drop stores its shape** (one of the 16, from the
  regions discovered so far); size and colour are dealt.

- **How the arrival plays out (built 2026-12-12).** A completion brings at
  most one of the two messages: the plant of the region we are in, if not
  yet announced, else the earliest mother tree already walked past — so
  nothing is skipped, and catching up goes one completion at a time, in
  region order. The mother tree shows 300px tall in its message.
  Keepsakes drop once per 88 expedition steps (provisional), only from
  trees already found, usually the local one; colour is dealt from four.
  A keepsake is gathered or composted like a flora; its longest side is
  2.5 times a small flora's height (Kimia, 2026-12-12). Its first
  arrival per plant reads "[plant] has yielded …", later ones "you found
  …". All of these are stored drops, so **undo takes them back**.

### Stream 2 — Literacy & society: earning our place

- **Reading material drops** are **less predictable and rarer** than
  object finds — the surprise-reward stream:
  - **Magazines** (common)
  - **Novels** (medium)
  - **Dictionaries** (rare)
- Every piece of reading material goes straight to the Bookcase and
  fills the **literacy meter**, our growing command of the local
  language. Books may later be **donated** (§5b, "Giving things back"):
  a donated book leaves the shelf for good; the literacy it gave is kept.
- **Two separate measures, two separate rewards (Kimia 2026-10-08).**
  The **literacy level** (the bar) is fed by reading drops and decides
  which **friend** drops can happen. The **reading stage** (new) is a
  second measure with its own thresholds, fed by the same drop points,
  and decides **what we get to see inside** our reading material —
  which is a reward in itself. Neither replaces the other.
- **Reading stages** (internal names, never shown in the app). Six,
  building over time; Habitat's way of letting us pick up N-Z-D's
  language, from total bafflement to full comprehension:
  1. **Illiterate** — pictures only.
  2. **Collecting words** — a random scatter of single-word captions,
     each paired with a picture (e.g. "hello", "N-Z-D", "sale",
     "baluhm"). The scatter is the point.
  3. **Somewhat verbal** — words cobbled together, grammar still wonky;
     still abstract, so the reader needs outside context (e.g. "baluhm
     finds new stranger", "too many plips").
  4. **Grammar sorted** — basic, coherent, literal sentences (e.g. "a
     plip school got hit by a meteor. luckily the plips are not
     injured."; "market goods are selling fast! purchase your objects
     before the seller moves back to their hometown").
  5. **Higher education** — more sophisticated expression of ideas
     (e.g. "the skies began to change colour as the krupengk's mother
     began to leave N-Z-D. be sure to continue my legacy, child! she
     said on her way out. the plips cheered in ecstasy. a new era was
     finally beginning.").
  6. **Subtlety elite** — poetry, allegory, metaphor; fully
     comprehensible text.
- **Stage thresholds ride on the literacy meter's own points** (Kimia
  2026-10-08) — the same drop points that move the literacy level, not
  a separate count. **PROVISIONAL**, to be tuned with the drop
  simulation (as the friend milestones were): stage 1 from the start,
  then stages 2–6 at 30, 115, 260, 465 and 590 points.
- **Drop rule.** A reading drop may come from the current reading stage
  or any stage already passed — **never a higher one**. Early material
  can keep recurring forever; stage 1 is always available, so we can
  always begin. (Same shape as friend drops, on different thresholds.)
- **The reading pool — 126 texts** (Kimia 2026-10-08): **6 dictionaries
  (one per stage), 24 novels (4 per stage) and 96 magazines (16 per
  stage)**, following the drop ratio of roughly 16 magazines : 4 novels
  : 1 dictionary. Repeats are expected and accepted — the volume of
  drops is very high and the effort to build this asset class is
  deliberately ringfenced.
- **What a text is.** Under **100 words**, always **English** text (never
  an invented script, never presented as a translation), written by
  **locals** — a journalist, a neighbourhood community callout, an
  educational institution — never by foreigners like us. Subject matter
  stays **varied at every stage**. The material **looks outward**: it is
  not about our in-game persona, since the game already revolves around
  our own habits. Meaning comes from the other discovery moments of play
  (plips and baluhms are creature species met through the game), never
  from a text explaining itself.
- **Old stays old.** An early text keeps its original design forever and
  is never re-read differently as the stage grows.
- **Magazines** carry headlines, callouts, advertisements and
  information; **novels** carry scenes and moments from fictional
  stories; **dictionaries** carry definitions, encyclopedia entries and
  data. Free-floating words pair with a picture in the early stages,
  except stage-2 magazines, which are words only (Kimia 2026-10-12).
  **Which text a book holds comes from any stage up to the current
  one, with newer stages likelier** (Kimia 2026-10-12; default weights
  1 : 2 : 3 : 4 : 5 : 6 by stage, so at stage 6 the newest is 6 in 21 and
  stage 1 is 1 in 21). A book received
  before the pool existed holds a stage-1 text chosen from its own id.
- **Early-stage pictures** look like **children's drawings**:
  deliberately simpler versions of in-game objects (curiosities, flora,
  friends, charms) — things we have met, are meeting, or are about to
  meet — an extra layer of simplification on top of the already simple
  in-game graphics, evenly across all pictures. A stylistic choice only.
- **Texts and covers are separate (Kimia 2026-10-08).** A publication's
  cover and spine are not canonically tied to the text inside. Each
  received book remembers which text it holds, so re-reading from the
  Bookcase always shows the same text. Revisit at the cover-design
  phase (T6.1).
- **Translation.** The in-book texts are translated for the Farsi
  version like everything else, as the **lowest-priority** translation
  work in the game. **Outside v1** (Kimia 2026-12-12), as are the
  English texts still unwritten; a book whose slot is blank opens to its
  cover mark and name, with no pages.
- **AI never writes the texts** — human-written by Kimia only (the
  standing content rule); Claude Code builds the empty, keyed slots. The texts
  written so far live in `reading-texts.md`. **No day words** (today,
  tomorrow, yesterday) appear in any text — N-Z-D has no days.
- Each publication can be **read** (2026-07-19, plan T3.5): a popup
  opens a spread of it — **its text, with its pictures** (Kimia
  2026-10-08, replacing the single provided image per publication;
  images remain Kimia-provided, never AI-generated). **The pictures
  (2026-10-12):** line drawings in the market charms' style: one pen
  weight, a slight wobble, no fill, no glow, in the six charm colours,
  each at a fixed 130px. They cover the six charms, the eight rail
  symbols and eleven new drawings; a description with no drawing yet
  shows its bracket. **How it looks
  (2026-10-12):** one fixed size per kind, from the books' own
  proportions — dictionary 500px wide, novel 462px, magazine 404px —
  all set in Gaegu handwriting. It is one landscape page; the middle
  fold exists only for a picture plus words, or for words long enough
  (over 100 characters) to pour into two columns. The close pebble sits
  below the book, outside its card; Escape or a press on the dimmed
  backdrop closes it too. A slot Kimia has not written shows "something
  will be here soon". A
  held arrival offers **read now / read later**; either way the piece
  is in the Bookcase, and any publication is re-readable from there
  anytime. No read/unread tracking exists anywhere.
- Literacy milestones unlock **friendships**, which also arrive **as
  drops** — the top of the reward hierarchy. A milestone **opens the
  door**: it makes that friend category possible, and the friend then
  arrives as a surprise drop sometime in the following days —
  anticipation first, surprise second.
- N-Z-D has **10 categories of friend** on a sliding scale of required
  literacy — the way Earth has animals, child humans, and adult humans,
  N-Z-D has a whole ecology of beings reachable at different depths of
  language. The ladder below is a WORKING DESCRIPTION, not the names:
  the ten species names are Kimia's to write (T6.1a, 2026-08-10), and
  they live in the copy deck (`src/content/ui.js`, the `name.*` entries)
  alongside a slot for each of the 55 individuals. What "plips", "baluhms" … name here is the RUNG —
  each species' place on the literacy ladder and what it is like — and
  those same words survive in code as permanent internal ids that are
  never shown on screen. A species with a blank name slot simply shows
  no name in the app; nothing invents one. Lowest literacy first:
  1. **plips** — ambient beings; no language, just presence
  2. **baluhms** — small critters that respond to routine and warmth
  3. **krupengks** — creatures that echo our sounds and gestures back
  4. **zalas** — beings who converse in light and gesture patterns
  5. **liwi bi-jijis** — young locals; first spoken words
  6. **meuhys** — everyday conversation, small talk, jokes
  7. **rassatts** — real relationships; we get invited in
  8. **woigolps** — share N-Z-D's folklore and history
  9. **chitus** — the local professors; deep, technical language
  10. **hamdi bulos** — language at its most subtle; the rarest friendship
- Each category has a **fixed roster of individuals** — 10 plips
  down to a single hamdi bulo, **55 in all** (design-bible §9c). A category
  refills — the next friend arriving a seeded 20–50 days after the
  previous — **only until its roster is exhausted**; 55 friendships is
  the lifetime maximum (2026-07-24, amending the 2026-07-20
  repeat-friends rule). The roster lives in code as `FRIEND_ROSTER`,
  the copy deck carries exactly one name slot per individual,
  and **`nextFriendDue` obeys the ceiling** (T6.1b, 2026-08-21): a
  category whose individuals have all arrived goes quiet for ever, and
  when every open category is quiet no friend is due at all. Nothing
  else about the stream changes — the doors, the delays and the
  one-friend-per-tap rule are untouched.
- Friendships live in the **Guest Book** — a page like the Abode, a
  record of everyone who has welcomed us. (We are the guest here, not
  the owner.) Titled **local community**. Friends stand in **one section
  per species** (2026-12-12), each under its plural name ("plips",
  `name.plural.*` in the copy deck), in literacy-ladder order and in
  arrival order inside; a species not yet met has no section. **The
  words and the friends stand side by side (2026-12-13):** the subheading
  and that species' **card text** in one column on the left, its friends
  unboxed to the right of it, names underneath, spread over the rest of
  the frame in a **loose huddle** (T6.26d): each stands a little higher
  or lower, and a little nearer or further, than its neighbours, never
  covering one or its name. A friend's stance comes from who they are,
  so it is the same on every visit. As the window narrows the friends close up and never
  drop below the words; if they cannot all stand in one line they fold
  into more lines beside them. The same in Farsi (layout never changes
  with language). Clicking a
  character opens a
  **popup card** (2026-07-20): their art, their name, **their own
  text**, and the friends' shared drift-and-bob animation playing. That
  text is one slot per friend (2026-12-13, `story.friendNotes.*` in the
  copy deck, 55 in all), separate from the species text and from the
  momentary arrival narration, and re-readable any time — who they are,
  not the night you met them. Blank until Kimia writes it, and an empty slot
  renders nothing (the T3.4 rule).
- The emotional endgame: consistency → literacy → community.

### Stream 3 — Fungi & the Market: taking part in the local economy

- **Glowing local fungi** drop occasionally on habit completions — same
  drop mechanic as flora and reading material; difficulty nudges the
  odds. Fungi operate as **currency on N-Z-D**.
- Fungi fill the **fungus meter** — a wallet balance, spent at the
  **Market**.
- The Market sells the **objects and curiosities**: weird trinkets and
  lights, musical instruments, cushions, things with no obvious
  purpose. Gravity is not guaranteed on this planet. Objects are
  **purchased, never dropped**.
- **The rotating stall:** the Market shows a small selection at a time,
  rotating every **4 weeks of lived days** — 28 _lived days_, not
  calendar days. Days with no habits marked don't advance the rotation
  clock.
- **TEMPORARY (2026-10-09, widened 2026-12-13):** until the real
  rotating stall comes in, the stall shows every drawn curiosity **and
  every keepsake** all at once, from the start, ignoring the rotation,
  the pool's growth and whether a keepsake has dropped, so buying them
  can be tried (`playtestStall()` in `game/market.js`). Nothing below
  changes: it all applies again the day that function is deleted.
- **Each object's size is chosen at the stall (2026-12-12):** a slider
  under it, from small to large (keepsakes, the mushroom and the line drawings
  excepted: see below). The copy bought keeps that size.
- **The price follows the size (2026-12-13):** bigger, or more, is dearer.
  The slider stays smooth; the price is a whole number of fungi, and each
  price in an object's range covers an equal stretch of the slider. Ranges:
  spiral and other symbols (charms, stars, arch, basket) 4–12; smoke 5–15;
  rock 3–18; disc 3–18; vessel of liquid 2–5; bark (both logs) 1–6;
  crystals and the pyramid 7–13; specks 3–8. The mushroom is 1 and a
  keepsake 12, each in one size. A copy already bought keeps the price paid.
- **The line drawings come in one small size (2026-12-14):** the six
  charms, both stars, the arch and the basket have no slider and cost the
  lowest symbol price, 4. Copies already bought show at this size and keep
  the price paid. The spiral keeps its slider and its 4–12 range.
- **What the slider changes depends on the object (2026-12-13):** most
  objects simply grow and shrink. The spiral grows by adding yarn to its outer end, at one thickness.
  The specks change in number, never in size, within one patch. The
  bowl stays one size and the liquid in it rises and falls.
- **Keepsakes are sold too (2026-12-12):** only those from plants whose
  keepsake has already dropped, so the stall spoils nothing. The buyer
  picks one of the four keepsake colours. A keepsake has one canon size,
  the same bought or dropped, so it has no size slider (2026-12-13). The same goes for the mushroom. A bought keepsake is
  owned like any object: it goes to the Abode and sells back for exactly
  its price.
- **The stall's pool grows with the Map:** newly discovered regions add
  their goods to the rotation pool, so the Market gets _more_
  surprising over the years, never less. (Deliberate soft link:
  expedition shapes what's _on offer_; it never earns fungi.)
- **Nothing is ever missable:** every object eventually cycles back
  into rotation. No limited-forever items, no FOMO.
- **Symmetric prices, always:** buying an object costs its price;
  returning it to the world refunds exactly that price. No penalty, no
  spread, ever. Purchased objects live in the Abode alongside flora.

### How rewards arrive

- Flora, reading-material, and fungus drops **arrive the same way**
  (one drop mechanic); they differ in what happens next — flora are
  optional to gather and compostable, reading material is always kept,
  fungi go straight to the wallet.
- **Each reward type introduces itself differently the first time it
  occurs** — first flora, first magazine, first fungus, first friend,
  etc. each get their own distinct reveal moment.

The three streams stay independent in their **earning**: completions
feed each separately, and no stream's rewards can be converted into
another's (composting flora yields no fungi; fungi can't buy literacy
or map progress). The one deliberate link is on the _spending_ side:
region discovery expands what the Market can offer.

## 5b. App structure (pages)

- The **HABITAT header** on every page is the home link back to the
  habit list (2026-07-16) — except during the morning check-in, whose
  done button stays the only exit. Since the M5 layout pass (T5.2d,
  built 2026-08-12) every page carries the same **full-width header
  region** above the 40rem content column: wordmark left, date right,
  and the meters filling everything between them — identical everywhere
  so nothing shifts as you move between pages (Kimia's call
  2026-08-12). The **charm filter is
  not part of it** — it is the habit list's own lens, and sits centred
  beneath the header on the pages that have something to filter (the
  home screen and the field notes). Every secondary page renders its
  title in a shared **page-header region above its box** rather than
  inside it — layout in design-notes §13.
- **Home screen:** the habit list, with the three meters and the **date
  display** (below) fixed in the full-width header (design-notes §13a).
  The list is manually re-orderable by dragging a habit's tile anywhere
  but its buttons (order persists; disabled while a symbol filter is on
  — design-notes §12a) and filterable by symbols (multi-select; a temporary lens that
  resets each visit). **While the lens shows exactly one charm, a new
  habit's draft opens already wearing it** (2026-08-11) — filtering to
  one charm and then adding a habit almost always means "another one of
  these"; two or more filtered is no longer a hint, so the draft falls
  back to the first charm. **The lens narrows the whole screen, not just
  the live list (2026-08-11):** the archived drawer holds only the
  archived habits wearing the chosen charms (and counts only those), and
  the lens travels to the field notes, where the same row of charms sits
  at the top of the page and narrows the week grid, the completed tasks
  and the graphs alike. It is one filter, held on the home screen, and
  since T6.23e a reload restores the SAVED charms rather than clearing
  them (**The lenses**, below, which built out the rest of this).
  Habits can be archived (history kept) or permanently
  deleted (with confirmation). Every action on the home screen is an
  **icon with a hover label** (T4.5) — no action words on the page. On
  a big-win day a **cameo** visits (T4.6): a friend celebrating — a big
  day (8 completions), a record streak, a lived-day milestone (every 50,
  the crossing day only). It performs its animation once beside Kimia's
  message slot, then settles back to the calm list — once per visit,
  nothing stored (design-notes §8). The message's numbers come from the
  win, never from a fixed sentence, and a record streak visits on the
  day the record falls and then every 5 fulfilled days (every week for
  an N-per-week habit) — not daily, which is what "beats its own
  record" means on its own. **Pressing a streak cameo** opens the field
  notes on that week with every record that fell today spotlit in a
  blackout, click to escape: the way to ask what a momentary notice
  meant (all three, Kimia's calls 2026-08-20).
- **The left rail (T4.5):** icon buttons down the left edge, each
  revealing its name on hover, in two groups (2026-08-12):
  - **the three doers**, on top — **+ (add a habit) · pencil (edit past
    days) · graph (field notes)**. They sat in a row at the foot of the
    habit list until 2026-08-12 and moved here whole: same order, same
    hover labels, same conditions (the pencil appears only when a past
    day is editable). Because the rail is on every screen, the + carries
    us home before opening the draft — the form is only ever drawn in
    the habit list.
  - **the five places**, below — **map · abode · community · library ·
    market**, the five world pages. The three meters stay clickable as
    well — meter and rail are two ways to the same page.

  Since 2026-07-21 the rail **persists on every screen but the
  check-in** (Kimia's call) — the check-in's done button stays the only
  exit there.
- **The add baguette is always there (2026-08-12; permanent 2026-10-09):**
  the habit list always ends with a tile of the same shape reading
  **"add a habit or task…"**, which opens the draft form — the same door
  as the rail's +, which stays. With no charm or several charms in the
  lens it is neutral and the form uses its own default charm. With
  exactly one charm in the lens it wears that charm (even if that charm
  has no habits yet) and the draft opens already on it. It steps aside
  while the new-habit form is open.
- **The foot of the home screen (2026-08-12):** three clean buttons on
  one centred line — **export backup · import backup · start a new
  game** — with no text beside any of them. The explanations they used to
  carry are hover labels (the backup's age on export; "export a backup
  first" on the dimmed new-game button).
- **Dates read "mon DD-MM-YY" (2026-08-12):** lowercase weekday, then
  the day-first short date. One convention everywhere a dated day is
  named — the field notes' week range and the check-in's day summaries
  alike. (The home screen's own large date display is the exception it
  always was: it spells the calendar date out in full.)
- **Map** (via expedition meter or the rail): the discovered planet so
  far, standing square and centred in the shared canvas — a round thing
  does not become an oval to fill a wide window. Titled **map of N-Z-D**.
  Each region opens **its own map page** (2026-12-14), titled with the
  region's name: a rectangular map filling the standard frame, which never
  shrinks (a smaller window covers part of it). Only discovered regions
  open; while the region maps are being designed, all 16 do
  (`MAP_PLAYTEST_ALL_REGIONS`, plan T5.9).
- **Bookcase** (via literacy meter or the rail's _library_): one
  **bookshelf that grows** (below) holding every publication ever received
  — draggable books, each spine or face-out, the arrangement
  remembered. **A book let go of snaps like a magnet (T5.7, 2026-12-12):**
  onto the nearest shelf, and sideways against the nearest book or shelf
  end. **Let go between books, it opens a space for itself (2026-12-12),**
  as a habit tile does: the others shift aside and the space it left closes
  up, with the full-shelf rules below if there is no room. It moves as a habit tile does (floats after the hand, lifted
  and lit, glides into place).
  **A new book waits above the shelf (2026-12-12),** glowing, as a new
  flora waits above the Abode, with **keep** and **read**. Read opens the
  spread and leaves it waiting. Keep glides it, still glowing, spine out,
  to the free space nearest the top of the shelf; the glow settles once it
  has. Only kept books can be moved, turned or donated.
  **Turning moves the neighbours (2026-12-12):** a cover pushes them
  aside; a spine lets them slide back in snug. On a full shelf, other
  covers turn to spine, furthest from the clicked book first and only as
  many as needed; then the end book furthest from it drops to the shelf
  below, at the same end it left, pushing that shelf along (the same rules
  apply there). Off the lowest shelf it lands on the next row down.
  **Rows (2026-12-12):** the shelf starts as one row and always keeps one
  empty spare below the lowest book, to drag books onto; the frame grows
  with it. A row with nothing on it disappears and the books below move up.
  Books saved on the old three planks closed up the same way (storage v16). Turning back undoes none of this; every shelf stays snug. Books received
  before this were stood on the shelves, snug (storage v15); the right side of a face-out cover opens its double-page spread for
  (re-)reading (T3.5). Bare shelves when empty — no prose, no count, no
  dates. Titled **readers library**.
- **Market** (via fungus meter or the rail): the rotating stall; buy and
  return objects. Titled **local market**.
- **The four gameplay pages are one fixed size (T5.4, 2026-08-21;
  except that the Library grows taller with its rows, 2026-12-12):**
  the **Map, Abode, Library and Market** — the pages you visit to look at
  what you have — each hold a picture frame of **1000 x 600 CSS pixels**,
  and that frame **never shrinks to fit the window**. A window too narrow
  to show all of it shows part of it and scrolls sideways. Kimia's reason
  is the Abode: it is a place you ARRANGE, and a ground that resized with
  the browser put your flora in a different spot on every screen. The
  other three share the size so nothing resizes under you as you move
  between them; each still draws its own shape inside the frame (the
  Map's planet stays round, the Market's stall stays a row). Layout in
  design-notes §13e. **The phone's canvas is a different size and is
  deliberately not decided yet** — M8 settles it by eye on a real phone
  (§the phone, below); nothing may invent one meanwhile.
  **The Guest Book's frame is the same width (2026-12-12),** and the words
  under each species heading run across all of it; it keeps its own height.
- **Abode** (via the rail): open ground under sky (T4.3). **Since T5.4
  (2026-08-21) the ground is one opaque nebula sky filling the whole
  canvas** — no soil, no horizon line — with everything standing cleanly
  on top of it. Kimia picks which of **four skies** it wears, from a
  chooser beside the quiet / party toggle, and the choice is remembered
  with the save (storage v12) so it travels in backups. Gathered
  flora and (since T4.3b) purchased objects are freely draggable anywhere
  on the scene, each place remembered. **Nothing is selected** (T5.6,
  2026-12-12): a drag moves a thing, or gives it back (below). A gathered
  flora or bought object arrives in the middle of the scene, in front.
  Tapping, dragging and turning leave the layers alone (2026-12-14).
  Flora waiting to be
  decided (gather / compost) sit in a plain list above the ground. Bare ground
  when empty — no prose, no dates. Titled **your abode**. Carries the
  **quiet / party mode toggle** (below).
- **Order and lock (built 2026-12-14, T5.8).** Two toggles beside
  rotate; at most one of the three is on. A drag still moves an unlocked
  thing while order or lock is on.
  - **Order:** only the things the clicked one overlaps count, so every
    click shows. The first click sends it to the back (unless nothing it
    overlaps is behind it); each further click brings it forward past the
    next thing it overlaps; when none is in front of it, the next click
    sends it to the back again. A thing overlapping nothing does not
    change. Overlap is judged by the things' frames, turn included. "First click" means the last order click was on something else,
    or the toggle has just been turned on.
  - **Lock:** a click locks or unlocks a thing. While the lock toggle is
    on, locked things are slightly dimmed; with it off they look as ever
    (no padlock or other mark). A locked thing behaves like the sky: it
    cannot be moved, turned, reordered, composted or sold, and presses
    pass through it to what is behind (except while the lock toggle is
    on). It keeps its layer; others may pass in front of or behind it. The
    lock is saved with the arrangement and travels in backups.
- **Giving things back (built 2026-12-12, T5.6).**
  - **Rotate is a toggle above the Abode.** While on, dragging a thing
    turns it like a dial about its own centre, and nothing can be moved or
    given back. There is no save or cancel; a turn keeps itself.
  - **One space below the frame,** shown only while something is being
    dragged. It reads **compost** for a flora and **sell** for a curiosity.
    It is meant to be out past the frame, even off screen: the page always
    has room to scroll to it, and it never floats up to meet the pointer.
    A drag that reaches the bottom of the window walks the page down.
    Letting go anywhere else outside the frame only moves the thing, to
    the frame's edge.
  - **No undo.**
  - **A new flora** offers **gather** or **compost** as pressed choices.
    One left undecided still waits in the Abode.
  - Composting yields nothing; selling returns fungi.
  - **[TO-BUILD] First time only** (compost, sell, donate): a plain
    explanation appears before the item goes, with the choice to go ahead
    or keep it; the compost choice on a new flora counts too. A sold
    curiosity can be bought back at the same price when it returns to the
    Market, so its explanation must not say it is gone for ever. The words
    are Kimia's (blank slots until she writes them).
  - **Donating books** (built 2026-12-12): dragging a book out of the
    bookshelf's frame shows the same space below it, reading **donate**.
    It yields nothing.
- **Guest Book** (via the rail's _community_): friends made so far.
  Titled **local community**.
- **Field notes:** the weekly view (T2.3) — browsable weeks in the
  chosen week shape (§4.2),
  opening on the last completed one; reached from the graph icon at the
  foot of the habit list, and opens by itself on the first visit of each
  Sunday (after any check-in _and_ after the startup animation). Has a
  "back to habits" link. It carries the **charm lens** (above): the same
  row of charms, in the same place and at the same size as the home
  screen's, sits **above the page's outline** — a lens over the notes,
  not part of them — narrowing the grid and the graphs, and adjustable
  without going back. Below it the page is **two outlined sections**
  (2026-08-11): the week being browsed, then the graphs, with the back
  button below both — and, under it, the **same three footer buttons the
  home screen ends with** (export · import · start a new game,
  2026-08-12), so backing up is possible from either page. The home
  screen's own door here is its twin: a wide **"view historical data →"**
  in the same shape, just above those three buttons. The week is headed
  by its dates alone in
  **DD-MM-YY** — `03-08-26 – 09-08-26`, no "week of" — with a small,
  quiet "still unfolding" on its own line underneath when the week on
  show is the current one, so the earlier / later buttons keep the two
  ends of the row.
- **Settings:** day cutoff, data export/import, and **start a new game**
  (§8) — the one door that wipes the world.
- **Design assets (TEMPORARY, T5 prep — 2026-07-21):** a workbench page
  where a new image asset is shown for Kimia to judge before it dresses
  a real screen. Reached from a door at the foot of the home screen; it
  leaves or becomes deliberate when the design pass lands.
  **It is a waiting room, not a gallery (Kimia, 2026-08-17):** a shelf
  stands only while a question about that asset is still open, and comes
  down once she has answered it — every settled asset left on the page is
  another screenful between her and the one she came to look at. As of
  2026-08-21 what waits there is the seven FILTER surfaces of the texture
  library alone — the hair textures left with the flora they were being
  judged for once the ordinary flora design closed (2026-08-19), and the
  abode sky left when T5.4 made it the real Abode's background.

### The lenses (M6 · T6.23 — BUILT)

Kimia's call 2026-08-20, after a long list made the two existing ways of
looking at it — all of it, or one charm combination that forgets itself —
both unusable. **A lens is a way of LOOKING at the habit list.** The
charm filter is the first one; five more join it, and one of them
remembers. (The verb over the one-time to-dos is called **to-dos** — her
renaming, 2026-08-21; it was drafted as `tasks`.) They belong to the home
screen alone: the field notes and the
check-in keep the charm lens they already carry and gain nothing else,
because these are about arranging a list you are working through, not
reading a record. Their look and their family rules are design-notes
§11f; they are deliberately not pebbles (§11e).

**The arrangement on screen** is three things at once: an **order**, a
set of **muted** tiles (dimmed, still fully tappable), and a set of
**hidden** ones. It starts each visit as the saved default view and is
otherwise temporary — a refresh or the 3am day turn brings the default
back. The charms obey the same rule as of T6.23e: a reload no longer
clears them, it restores the saved ones.

**The eye (muting) [BUILT — T6.23a, 2026-08-21].** The first of the
three icons on every tile — the eye, then edit, then archive. Closed eye
= muted: the tile dims and drifts softly down to just under the LIVE
list — below everything still in your eyeline, and **above anything
muted earlier**, so the dim ones read newest-first (2026-08-21). Open
eye = visible. **Muting sinks; un-muting moves nothing** — the drift is
a one-time movement, not a rule that muted tiles live at the bottom, so
a muted tile can be dragged back up afterwards and stays where it is
put, still dim. And muting only ever sinks: a tile already lower than
that landing spot does not move at all. Muted is "out of my eyeline",
never "disabled": +1 still counts.

**The three verbs — today · prioritise · to-dos.** None of them holds a
view. Each reaches into whatever is on screen, changes it, and lets go,
so they stack in any order and never start over:

- **today [BUILT — T6.23b, 2026-08-21]** keeps what applies today
  (daily, N-per-day, a weekday habit whose day this is — including one
  already completed); mutes to the bottom what could apply today
  (N-per-week, whenever, one-time tasks — an N-per-week already at its
  number is muted like any other, never hidden); and hides everything
  else. **What applies today comes back to full brightness** (Kimia's
  call 2026-08-21): today is the day's list, so nothing belonging to it
  is left dim — the one place a verb un-mutes. It does not un-hide,
  though: a lens narrows what is on screen rather than re-deciding the
  whole list, and **un-hide all** is the way back. The muted block sinks
  by the eye's own rule, keeping the order it was already in, and sinks
  past hidden tiles as well as live ones — invisible either way now, and
  the tidier list once an un-hide brings them back.
- **prioritise [BUILT — T6.23c, 2026-08-21]** re-orders into three
  tiers, **stably**: owed today · owed this week (N-per-week) ·
  everything else — whenever, a weekday habit whose day this is not, and
  one-time tasks, which have no deadline by design (§4.1). Two habits of
  the same tier keep the order they were in: a daily and a daily are the
  same priority, so a manual arrangement of them survives. It is the one
  verb that only ever RE-ORDERS: a dim tile is sorted exactly like a
  bright one and stays dim, and nothing is hidden or un-hidden (Kimia's
  call 2026-08-21). **Anything already finished sinks to the last tier**
  — a ticked daily, an N-per-day at its count, an N-per-week at its
  number for the week — because there is nothing left to do on it for
  now. It sorts by what it knows **at the moment it is pressed**: tick a
  habit afterwards and it does not slide away under your hand; the list
  waits for the next press.
- **to-dos [BUILT — T6.23d, 2026-08-21]** cycles the one-time to-dos
  through four presses: to the top · to the bottom and muted · hidden ·
  off. It is the one lens that keeps a memory — the control remembers
  which press comes next. The first press **only moves them** (Kimia's
  call 2026-08-21): a to-do already dim arrives at the top still dim,
  because un-dimming belongs to the last press and nothing else. The
  second sinks them by the eye's own landing rule, the third hides them —
  which locks the order and brings out **un-hide all** — and "off"
  un-hides and un-dims **where they stand**, restoring no earlier
  position: to-dos that began scattered through the list end the cycle
  gathered at the bottom, plainly visible. **`un-hide all` sends the
  cycle back to its start** (Kimia's call 2026-08-21), since un-hiding is
  exactly what the third press did and a control left standing there
  would spend its next press appearing to do nothing. The word is
  permanent furniture, unlike `un-hide all`: it shows even with no
  to-dos on the list, and pressing it then changes nothing. (A shortened
  three-press form was planned for inside design mode; it went with
  design mode itself on 2026-08-21, so there is one cycle.)

**un-hide all [BUILT — T6.23b, 2026-08-21]** un-hides everything and
clears the charms, and leaves mutings alone. It is the way back to a
re-orderable list, and it shows only when it has work to do — which is
exactly when the order is locked.

**Nothing re-orders while anything is hidden [BUILT — T6.23b]** — the
general form of the existing no-dragging-under-a-charm-filter rule
(design-notes §12a). A tile dropped into a list with gaps in it would make Habitat guess where it belongs in the full order, and the
deliberate order must be exactly knowable at all times. Muted tiles never
block dragging: they are visible.

**The default view, and the one press that saves it.** The **default
view** is a saved arrangement — **order + charms + mutings**, and only
those three. A refresh and the new day restore it. A new player has one
from the start, decided for them: the order habits were created in, no
charms, nothing muted.

**There is no `default` word** (Kimia's call 2026-08-21, on seeing the
line full): a refresh and the day turn already do it, so a control that
duplicated them was one word too many on a line that had no room to
spare.

**Dragging is always temporary.** Only the **padlock** ever writes an
order down. Kimia's reason, 2026-08-20: "temporary reorders feel fun to
do… they should feel throwaway and flexible, without fear of commitment."
(A newly created habit still joins the default order at its end, as it
always has; adding a habit is not a ceremony.)

**The padlock** is that one press, and it **asks first** — Kimia's
sentence, in `src/content/ui.js`, which names the refresh as the way back
— because it overwrites an arrangement that may have taken an evening to
build. It is the one control on the lens line that is a **pebble** and
not a lens (§11e/§11f): every other word there only changes how the list
is being looked at, while this one acts on the world and settles. It is
drawn rather than worded — a shut padlock in the counter trio's circle,
kept miniature so it sits inside the words' own line (design-notes §11f)
— with its name on hover, like the rest of the home screen's furniture.

**Nothing is saved hidden.** Hidden is not one of the three things a
default holds and cannot be — a saved view you cannot find your habits in
is a trap. So anything hidden at the moment you press save is saved
**muted** instead, keeping the place it stands in, and the screen shows
that straight away rather than waiting for the next visit.

**The two tiers it is written to** (Kimia's call 2026-08-21). The
**order** goes into the versioned envelope as the habits array, where it
has always lived, so it rides along in a backup like the rest of the
record. The **charms and mutings** go under their own localStorage key
**outside** the envelope: they describe a browser rather than a record, so
they are never written into a backup file, never restored by an import,
and never carried to another device (§8). A restored backup therefore
brings your arrangement back but not your charm-and-mute defaults. Both
new-game doors clear the key, and a missing or junk value reads as "no
default", never a crash. (This tier was decided 2026-08-12 for the charm
lens as T6.11, and moved across whole when that task was absorbed.)

**A mute pointing at a habit that has since been deleted reads as no
mute** — a mute is a note about a tile, and with the tile gone the note
means nothing.

**Design mode was retired before it was built** (Kimia's call
2026-08-21). It would have been the ceremony that wrote an order down: a
padlock, a confirm pop-up, a glowing window edge, a pulsing lock, a
stripped screen, inert tiles, hiding that muted instead, a shortened
`to-dos` cycle and two exits. One press and a confirm keep the part that
mattered — dragging never commits — at a fraction of the size. The one
thing given up is the inert tiles, which existed so a stray tap during a
long arranging session could not write a completion; arranging now
happens on the ordinary live screen, as it always did. history.md holds
the full original design.


### The date display (T4.5)

At the right-hand end of the header bar (design-notes §13a), on every
page, the date shows **large and letterspaced**:
`M O N D A Y   2 0   J U L   2 0 2 6`. It holds that corner at every
width — when the bar folds to two rows it stays up top beside the
wordmark, and it is kept to one line always (§13a).

It shows the **real calendar date**, not the Habitat day. Between
midnight and 2:59am the two disagree — the habit list beneath is still
yesterday's — so during that window only, a quiet line sits under the
date: _"your habits will switch to a new day at 3 a.m."_ (The wording
moves with the configured cutoff.) Outside that window there is no
note. The date is display only; nothing is clickable.

### The check-in as a pop-up (T4.5)

The done-yesterday check-in becomes a **pop-up layered over the habit
list** rather than a page that replaces it. The habit list stays
visible behind it, so it reads as a temporary view you are passing
through. Its rules are untouched (§4.2): yesterday must still be
answered, its done button is still the only exit, and the meters still
do not show above it.

### Quiet mode / party mode (built live in T4.4)

The Abode carries a **toggle switch with an icon on either side** —
quiet mode and party mode.

- **Quiet mode** is the Abode as built: flora and objects on the open
  ground, draggable, arrangement remembered.
- **Party mode** adds the friends we have made, popping up **among**
  the flora in a **randomised formation**. The arrangement of flora and
  objects is untouched and stays draggable — party mode only ever adds.
  Switching either way **cross-fades the scene gently, over 1.2
  seconds** (decided 2026-12-12).
  Friends themselves are **not** draggable and their positions are not
  remembered: a **refresh** re-rolls the formation. Nothing about a
  party is stored. **No two friends ever overlap** in the formation, and
  every friend glows its own colour, as on every other screen.
- **Party mode goes dark.** While party mode is on, every flora is one
  flat charcoal shape (`#242424`) with no glow, in the same place, and
  the sky is drained of colour at about 30% brightness. The friends keep
  their own glow, so they are what the eye finds. Quiet mode is as ever;
  nothing is moved and nothing is stored. **Every other object goes the
  same charcoal, with no neon** — curiosities included (decided
  2026-12-12): each keeps its shape and
  texture and loses only its colour. Friends are the exception: they keep
  their glow.
- Party mode is **greyed out and inactive until at least one friend has
  been found**. (Decided as "ship visible-but-dead in T4.5, alive in
  T4.4" — but T4.4 landed first, so the toggle shipped whole in T4.4:
  greyed with zero friends, alive with the first.)

### The daily startup (T4.5 plumbing, T5.2 animation)

On the **first visit of each Habitat day** (after the 3am cutoff), a
short animated startup graphic plays: a black screen with a slither of
slowly spinning, glowing planet across the bottom edge. It lasts only a
few seconds, then the normal screen **fades in**.

The order of the daily sequence is fixed:

1. the **done-yesterday** check-in pop-up (if one is owed),
2. the **startup animation**,
3. the **field notes** (Sundays only).

It plays every Habitat day, whether or not a check-in was owed. It runs
on **wide screens only**: anywhere narrower it is skipped entirely and
the screen plain-fades in instead. (Since 2026-07-23 the whole app sits
behind the width gate — see §3 device stance — so this animation simply
lives on the wide side of that block; the plain fade is the resting
behaviour just below the line, which has been 740px since 2026-08-12.)
Full visual treatment in design-notes §12f.

### The phone (M8 — planned 2026-08-17, not built)

Below 740px Habitat becomes a **deliberately limited companion**, not a
second full app. Kimia's constraint, in her words: "the only mobile
experience I can accept is a limited one, before it gets too busy." It
is not a separate app or a separate codebase — the same URL, a different
shell inside the width fork (§3), sharing every pure function in
`src/game/`.

**The phone requires a laptop.** It cannot create a habit, so it can
never be someone's only Habitat: a phone-only browser would be an empty
screen with nothing to do. Setting up is a laptop act, and the phone is
where the days get marked.

**What the phone can do:**

- see today's habits and mark them — **+1 / done only**
- filter today's view by charm (the same lens as the home screen)
- the **morning check-in, yesterday only**
- the game, near enough in full: the meters, drop arrivals and their
  reveals, the Abode, the Bookcase, the Map, the Market, the Guest Book
  and the cameos — **all the juice** (Kimia's call: "pretty much all the
  game juice features should exist on mobile")
- **arrange** the Abode and the Bookcase by touch — its own arrangement,
  see below

**What the phone cannot do — every one of these is an EDIT, and edits
live on the laptop:**

- create a habit, or edit one (name, symbol, difficulty, schedule,
  description)
- archive, unarchive or delete a habit
- see the archived-habits view
- reverse a mark (**no −1**)
- re-order the habit list
- see the field notes, including the graphs
- edit any past day other than yesterday's check-in
- change any time-shape setting — the day cutoff, and the week shape

The line is **marking versus editing**, not "some of the app versus the
rest". A phone adds to the record; only a laptop can rewrite it. That is
also what makes sync easy: marks from a phone are purely additive, so no
deletion ever has to travel between devices (§8).

**Two arrangements, on purpose.** The Abode and Bookcase layouts are
**per-device and never synced** — screen size massively changes what
arrangement you want, so a phone abode and a laptop abode are meant to
differ and are never reconciled. The gameplay persists across devices;
the arrangements do not talk to each other. They still live inside the
versioned envelope, so a backup file keeps them (the 2026-08-12 rule
that sent the charms and mutings outside it stands, and did not move
these); it is sync, not storage, that leaves them alone.

**The world pages arrive one at a time.** The list above is the
destination, not one task. A vertical habit list is the easy thing to
fit on a phone; the Map, Abode, Bookcase and Market are wide 2D layouts
and are the hard ones. So M8 ships the daily core first and then adds
one spatial page per design slice, each judged on a real phone, the way
every other design task has been done (Kimia's call 2026-08-17 —
committing to six spatial redesigns on paper is the spec-then-implement
trap). If a page cannot stay calm on a small screen it does not ship,
and nothing is lost by finding that out late.

## 6. Data & reflection

- Every completion/skip logged locally, timestamped, attributed to the
  correct day (see 4.2).
- A **weekly view** summarises the week: completions and streaks —
  presented as field notes, not a guilt dashboard. Kept simple in v1.
  ("Patterns" were dropped from the brief — Kimia, 2026-07-16; the
  grid speaks for itself.) Per-habit line graphs live at the foot of
  the field notes (built in T2.4). Their line has **rounded corners,
  never smoothing** (Kimia's call 2026-08-11): the readings and the
  straight runs between them stay exactly where the data puts them, and
  only the last few pixels either side of a change of direction are
  curved. Nothing on a graph may ever be resampled, averaged or
  invented — a graph here is raw frequency, and it stays honest.
- **Streaks in an older week (2026-07-27).** Each week's streak is told
  as of that week's end. Switching a habit between a day-counted and a
  week-counted schedule restarts its streak at the switch (§4.2), so
  weeks BEFORE such a switch fall outside the streak now running: they
  simply show no streak, the same blank a broken streak shows. The
  grid, the marks and the graphs are unaffected. **A week's streak is
  told on the evidence that existed by then (2026-08-20):** the walk
  sees only what had been marked by that week's end, never what came
  after. Without that, a finished week borrowed the following week's run
  — four unbroken weeks read 2, 3, 4, 4 instead of 1, 2, 3, 4, and a week
  genuinely missed reported a streak instead of the blank it earned,
  which made a broken run look intact all the way back.
- **The streak spotlight (2026-08-20).** Arriving here from a cameo
  opens the page on the week the record stands in — not the last
  completed week it opens on otherwise — and blacks the page out around
  the run: the habit's name and its length, and every other record that
  fell the same day. Click anywhere to escape onto the week underneath.
  It stores nothing and leaving the page puts it out, exactly like the
  visit that opened it (design-notes §8).

## 7. Look & feel

- **Dark mode only.** Deep-space blacks and near-blacks as the base.
- Text and elements in a **mix of white, pastels, and basic colours** —
  with **bright, bold neons reserved as the POP** (drops, reveals,
  milestones, key accents). Neon is the exclamation mark, not the body
  text.
- Atmospheric and moody — contemplative, not cute. The planet feels
  bioluminescent. Behind all content sits a full-bleed **night-sky
  background** on every device — sparse CSS stars that twinkle rarely
  and unsynchronised, atmosphere that never competes with the POP
  (T5.2, design-notes §13c).
- All visuals **SVG / code-drawn**: crisp, glowing, animatable, fully
  vibe-codeable, ideal for neon-on-dark.
- **Visual identity (2026-07-19, design-notes §11):** background
  `#080910`; the six charm colours as the accent palette with
  0.18-alpha faint variants for borders; dim-white text tiers.
  Typography: **the reader's own system font, settled as-is
  (2026-08-12)** — a two-typeface plan was built that day and rejected
  on sight, so the lettering Habitat already had became the final
  answer (design-notes §11c). Lowercase is Habitat's voice throughout;
  size and letterspacing, never boldness, mark a display moment.
  Every colour, glow strength and spacing number
  lives in one **CSS design-tokens file** of named, commented values —
  the visual twin of `constants.js` (T5.2, design-notes §11d).
- **The world-art language and full asset catalogue** (every family's
  form rules and fixed counts) live in **design-bible.md**
  (2026-07-24) — the reference for asset-creation sessions.

## 8. Architecture (v1)

- Static single-page web app: HTML/CSS/JavaScript (framework decided in
  plan phase — likely React or plain JS, whichever keeps us simplest).
- No backend. All state in `localStorage`, with a manual "export/import
  data" button as backup insurance.
- **Durability (2026-08-10).** Browsers may evict a site's storage, and
  they evict a whole origin at once — which here would mean every day of
  history, silently and with no error. Size is not the risk: five years
  at the planned pace is about 1 MB, well inside the ~5 MB localStorage
  allowance. Eviction is. Two defences, neither a backend:
  - on first run **with data present**, the app asks the browser to mark
    its storage persistent (`navigator.storage.persist()`). Chrome and
    Edge decide silently from their own engagement heuristics — a
    bookmark or frequent visits make a grant far likelier — and Firefox
    asks. A refusal changes nothing and is never surfaced. It is asked
    only when there is something to protect, so a first-time visitor is
    never prompted to keep nothing.
  - the export button carries the **backup's age** ("backed up 12 days
    ago") as its hover label — a line of text beside it until
    2026-08-12, when the foot of the home screen became three clean
    buttons. Persistence is a request, not a guarantee, and it does
    nothing against WebKit's rule that clears script-writable storage
    after seven days without a visit — so an exported file kept
    elsewhere remains the only real safety net, and its age is the only
    thing that says whether it still counts. It states a fact and
    stops there: no colour change, no urgency, no counting of neglect
    (§ no punishment mechanics applies to chores too).
- **Languages (2026-08-16; T6.13 built the mechanism, T6.14–T6.19
  complete it).** Habitat is built to speak **more than two** languages:
  Farsi is the first additional one, not a special case.
  - **Layout never changes with language (2026-10-09).** The Farsi user
    also switches to English to learn it, so the icon rail, the controls
    and the scenes sit in the same place in both. Only Farsi text runs
    right to left inside its own box; the "←" in "back to the habits"
    keeps its side and still points left. The words on a habit tile
    (name, description, frequency · difficulty) are the one exception:
    pinned to the left edge in both languages, with Farsi's line spacing
    tightened so a tile is no taller than its English twin (Kimia
    2026-10-09). Farsi uses one plain typeface
    sized to match the English copy, and Persian digits (۰–۹) — built in
    T6.17. Persian digits belong to Farsi only: a future Arabic mode
    would keep Western digits (Kimia 2026-10-09).
    **Only site copy gets Persian digits (2026-10-09).** What the user
    types — habit names and descriptions — shows exactly as typed, in
    every language, never converted to ۰–۹.
  - **The Persian date is display only and computed, never fetched
    (2026-10-09).** The day keys stay Gregorian and drive every streak.
    The browser's own Persian calendar was checked against the
    equinox-before-noon rule for 1990–2100 and agrees; a test pins known
    Nowruz dates and Esfand lengths.
  - **One copy deck.** Every word Habitat says — interface, story,
    names, blocked and mishap messages — lives in ONE keyed file, which
    is Kimia's. It is a copy file first and a translation file second:
    the place English copy is edited too, so no wording is ever hunted
    for inside a component.
  - **Key-first layout.** Each entry carries a plain-English `note`
    saying what it is and where it shows, then every language beside
    each other. **Adding a language is adding a line per entry** — this
    shape is the one that makes further languages cheap, and it is why
    it was chosen over a block or a file per language.
  - **Two blank-rules, one per section, stated in the section header.**
    **Interface** blanks fall back to English — a blank button is a
    broken control, not restraint, and this fallback is what lets a
    language be filled one word at a time without the app ever being
    half-broken. **Story and names** blanks stay silent, exactly as
    before: never invented prose, never an invented name. Every screen,
    including the two safety messages, shows the chosen language's words
    (built 2026-12-12).
  - English is the fallback and so is the one language that must never
    contain a blank; tests enforce that, that every language carries the
    same keys, and — from T6.14 — that no component holds a hardcoded
    user-facing string, so the deck cannot drift out of date.
  - Each language names itself **in its own script** in every entry, so
    the switch reads the same whichever language is on and there is
    always a way back out of one you cannot read.
  - The chosen language is a **setting inside the storage envelope**
    (schema v11): it survives a reload and travels in a backup.
  - **The wordmark is not copy.** HABITAT stays in Latin letters in
    every language (Kimia 2026-08-16) — a constant, with no key to
    translate and no way to change it from a content edit.
  - **What rides with the language and what does not.** Direction,
    lettering and the calendar ride with it (T6.16–T6.18). **The shape
    of the week does not** — see §4.2. That split is deliberate: the
    first three change how things are DRAWN, the week changes what the
    data MEANS.
  - **Translation is AI-drafted and human-reviewed** (T6.19, Kimia's
    call). A machine draft is a suggestion in a review queue, never a
    slot filled in her name; an unreviewed slot stays blank, and a blank
    interface slot shows English. So Habitat can be partly translated,
    but never wrongly translated.
- **Starting a new game (2026-08-11; two doors since 2026-08-12).**
  "start a new game" opens a popup that asks WHICH kind of fresh start,
  then asks "are you sure?" and names exactly what goes and what stays
  for the door chosen. "no, take me back" returns to the choice; "not
  now" closes and changes nothing. The two doors:
  - **total refresh** — a brand-new Habitat. Habits, every completion,
    the whole world and every setting go; it starts exactly as it did on
    its very first day. Only an exported backup can bring any of it
    back, and it carries no forced-backup guard: it is the deliberate
    throw-it-all-away choice and its confirmation says so.
  - **keep habit data** — the world begins again and the habit record
    survives whole (described in full below). This is the door the
    forced backup guards.
- **Keeping the habit record while the world restarts (2026-08-11).**
  The world can be wiped and begun
  again, and doing so **keeps the whole habit record**: every habit and
  every completion survives, so the grid, the streaks, the graphs, the
  field notes and the check-in are untouched. What goes is the planet —
  every flora, book, friend and fungus, everything bought at the Market,
  the abode and bookcase arrangements, the expedition trail, and the
  world seed itself (a kept seed would make the new game a replay, not a
  new planet). Mechanically it is two moves, because the world hangs off
  history in two ways: drops are stored on completions, so they are
  emptied; and the meters that COUNT completions read only the marks not
  stamped as belonging to a past game. The stamp is on the record, never
  a date — the morning check-in always asks about yesterday, so days
  before the fresh start go on being marked inside it, and those marks
  must earn their steps.
  The one guard is a **forced backup**: since 2026-08-12 it sits on the
  **"keep habit data"** choice inside the popup, which stays disabled
  until a backup has been exported in that visit. So the discarded world
  is always recoverable by importing the file. While it is disabled it
  says why — **"export a backup first"**, as a hover label.
- **Two devices (M7 — planned 2026-08-17, not built).** One person's
  laptop and one phone or tablet showing the same record. Two devices is
  the whole design target; nothing here tries to be a general sync
  system. The shape, decided before any code:
  - **Local-first, always.** `localStorage` stays the source of truth on
    every device and nothing ever waits on the network: a device loads
    from its own store and renders instantly, exactly as today, and the
    fetch happens afterwards in the background. So **sync failing is
    never Habitat failing** — offline, bad signal, or the host being
    down all degrade to "Habitat works normally, syncs later". Sync is a
    **mirror, not a replacement.**
  - **Opt-in, and dormant until asked for.** A laptop-only user makes no
    network request to anything Kimia runs — not a failed one, not an
    empty one, none. The feature is one quiet settings row, and until
    someone uses it their pairing slot does not exist.
  - **A pairing code, not an account.** A long random string, generated
    by Kimia by hand (below), entered on the laptop once; the laptop
    then shows a QR the phone scans, which carries both the address and
    the code. **The two devices need to be together once, for seconds,
    ever** — after that they talk through the host, not to each other.
    No email, no password, no reset. The app strips the code out of the
    address bar as it reads it.
  - **Encrypted on the device.** The pairing code doubles as the
    encryption key: the envelope is encrypted before it leaves and
    decrypted on arrival, so the host stores ciphertext and **Kimia
    cannot read her friends' habit data even though she is hosting it**
    — nor can anyone who breaches the host. The price is real and
    decides other things: lose both devices and the code and the data is
    unrecoverable, which is what makes the exported-file habit (T6.4)
    mandatory rather than nice to have.
  - **Unpair** deletes the remote copy and returns that person to
    local-only. This is what makes "delete my data" a request that can
    actually be honoured.
  - **What syncs, and what stays put.** Sync merges an **allowlist of
    fields** — habits, completions, flora decisions, purchases, the world
    seed, the day cutoff, `checkedInThrough` — and leaves everything else
    to whatever the local device says: the Abode and Bookcase
    arrangements (§5b), `startupShownOn`, `fieldNotesShownOn`,
    `lastExportedOn`. So **the envelope does not change and there is no
    schema bump**: device-scoped-ness is a rule sync obeys, not a new
    storage tier, and a backup file goes on carrying everything as it
    always has. The pairing code itself is device-scoped state and lives
    under its own `localStorage` key outside the envelope, following the
    precedent the default view sets (§5b, T6.23e — the tier T6.11
    decided and handed on).
  - **Merging.** Completions carry unique ids and a frozen `dayKey`, so
    two devices' marks are a union; the phone cannot delete anything
    (§5b), so no deletion ever has to travel; `checkedInThrough` only
    moves forward, so the later day wins. The merge must be
    **idempotent** — merging the same data twice gives what merging it
    once gave — or two devices will correct each other forever.
  - **Where it lives: deliberately undecided until M7 builds** (Kimia's
    call 2026-08-17). Two candidates, and the encryption boundary is what
    keeps them swappable: a **Cloudflare Worker + KV** store Kimia runs
    (cheapest, free tier fails closed rather than billing, five-second
    setup for a friend), or **each user's own cloud** — Dropbox or
    Drive — where Kimia hosts nothing at all but every friend needs an
    account and a sign-in flow.
  - **No public create.** Whichever host: the public endpoint supports
    read and update-existing only. A slot exists **only because Kimia
    made it by hand** and sent the code — so the "someone generates a
    thousand slots" abuse route is not gated, it is absent. Plus a rate
    limit per code and per IP, a write size cap, and a per-code daily
    write cap on the host.
  - **Guarding against Habitat's own bugs.** The realistic way this
    burns quota is not an attacker but a runaway loop in our own sync
    code. Three layers: (1) make loops impossible — send only if the
    bytes actually changed, an idempotent merge, one request in flight,
    no polling timers (open / focus / debounced-save only), one tab syncs
    via Web Locks; (2) cap the damage from bugs nobody foresaw — a
    client-side hourly request budget that trips and simply stops
    syncing, exponential backoff with a ceiling, debounce and coalesce
    (five taps are one upload), the per-code daily cap; (3) catch it
    early — keep the merge a pure function tested with a call-counting
    fake, a "run the cycle twice, expect zero requests" regression test,
    Kimia's own two devices as the canary before a second code is ever
    issued, and a host-side off switch that works without a deploy
    (GitHub Pages takes minutes; a burning quota does not wait). **If
    only three get built, build the content-change guard, the hourly
    budget, and the run-it-twice test.**
- Deployed via GitHub Pages from the public repo.

## 9. Testing strategy

- Automated tests for all game logic — habit scheduling, meter maths,
  drop rates, literacy milestones, wallet arithmetic (buy/return
  symmetry), lived-day counting and market rotation, data export, and
  **especially check-in date attribution and backfill** (4.2). These
  run on every change and act as the non-coder's safety net.
- Manual playtesting checklist for UI after each feature.
- UI tests assert structure and behaviour (roles, aria labels, counts,
  state) — never incidental wording, and never Kimia's content words.
  Exact-word assertions are reserved for words a spec decision pins
  (2026-07-21; keeps copy passes from breaking the suite).
- CI on GitHub runs tests on every push.

## 10. Decisions log

Moved to **history.md** (2026-07-21, docs housekeeping). Every dated
decision entry lives there now. When a new decision is made: add one
dated entry to history.md's log AND fold the current rule into the
section of this file it changes — this file must always describe the
present, on its own.
