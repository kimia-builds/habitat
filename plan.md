# plan.md — HABITAT build plan

_This file is the roadmap — find the current task (the first unticked
checkbox) and read its entry. Session-by-session notes and the full
build notes of completed tasks live in **history.md** (the audit
trail), not here._

## How to use this file

- One task ≈ one 1–2 hour session. Do them in order unless noted.
- Every session ends the same way: **tests pass → commit → deploy →
  tick the checkbox here**. Never leave a session with broken code.
- At the start of each session, tell Claude Code: _"Read CLAUDE.md and
  plan.md's task X.Y, plus the spec.md / design-notes.md sections it
  touches. Ask me anything unclear before writing code."_
- Tunable game numbers (meter amounts, drop rates, pacing) all live in
  **one file** (`src/game/constants.js`) so we can retune without
  touching logic.

## Working agreements (from Addy Osmani's workflow)

1. Plan first, code second — this file is the plan; keep it updated.
2. Small chunks — never ask for more than one task at a time.
3. Context always — Claude reads CLAUDE.md + the current task + the
   spec sections that task touches before coding (the guardrails all
   live in CLAUDE.md, which is always read in full).
4. Human in the loop — Claude explains every change in plain language;
   we don't accept code we don't understand the _behaviour_ of.
5. Tests are the safety net — game logic gets tests before/with code;
   the date-attribution rules get the strictest tests in the project.
6. Commit constantly — each task = at least one commit, message says
   what and why. Commits are our save points.
7. If a session goes sideways: stop, `git reset` to the last good
   commit, break the task smaller, try again.
- [ ] **T6.26 Local community: friends beside their words** _(Kimia's
      brief, 2026-12-13)_ — one slice per session, in this order. Each
      reads only `GuestBookPage.jsx`, its test, the `.guestbook-*` rules
      in index.css, and what it names below. Each folds its own decision
      into spec §5 (Stream 2) and design-notes when built.
      - [ ] **a. Each friend's own card text.** 55 blank slots in the copy
            deck, one per individual, which Kimia writes. The popup card
            shows that friend's own words and no longer the species text;
            the species text stays on the page. A blank slot shows nothing.
      - [ ] **b. Canon colours.** Every individual wears one fixed colour
            of the ten, the same in every game and on every screen; the
            seeded shuffle goes (`friendColours.js` and its tests; no
            siblings share a colour, as now). **Ask Kimia first** how to
            fill the table: keep the colours in her game today (needs the
            world seed from a backup file), or pick them herself.
      - [ ] **c. Side by side, no boxes.** Species text on the left, its
            friends on the right, unboxed, evenly spread across the frame's
            full width (names stay under them). As the frame narrows the
            friends close into a tighter huddle and never drop below the
            text. Check at 740px and full width; mirrors in Farsi.
      - [ ] **d. Loosen the huddle.** Friends sit at staggered heights and
            spacings instead of one straight line, still evenly spread and
            never covering a name. Placement is fixed, not re-rolled on
            each visit. Kimia judges it on the live site.

---

## M0 — Foundations (1 session)

- [x] **T0.1 Repo + scaffold + first deploy.** _(done 2026-07-12)_

## M1 — Walking skeleton (4 sessions) → we start using it daily

- [x] **T1.1 Habit data layer.** _(done 2026-07-12)_
- [x] **T1.2 Day & schedule engine.** _(done 2026-07-13)_ ⚠️ riskiest logic in the app
- [x] **T1.3 Habit list UI (ugly on purpose).** _(done 2026-07-13)_
- [x] **T1.4 Morning check-in.** _(done 2026-07-14)_

**Milestone gate:** from here, Kimia uses Habitat daily as her real
tracker. Everything after this is delight, informed by real use.

## M2 — Meters & field notes (4 sessions)

- [x] **T2.1 Meter engine.** _(done 2026-07-15)_
- [x] **T2.2 Meters UI.** _(done 2026-07-16)_
- [x] **T2.3 Field notes (weekly view).** _(done 2026-07-16)_
- [x] **T2.4 Habit line graphs (in the field notes).** _(done 2026-07-18)_

## M3 — Drops engine (3 sessions)

- [x] **T3.1 Drop engine.** _(done 2026-07-19)_
- [x] **T3.2 Drop arrival + first-occurrence reveals.** _(done 2026-07-19)_
- [x] **T3.2b Unlimited tap counter for every shape.** _(done 2026-07-19)_
- [x] **T3.3 Gather / decline / compost.** _(done 2026-07-19)_
- [x] **T3.4 Narration content slots.** _(done 2026-07-19)_
- [x] **T3.5 Read now / read later + the spread popup.** _(done 2026-07-19)_

## M4 — The world of N-Z-D (5 sessions)

- [x] **T4.1 Map page** _(done 2026-07-19)_
- [x] **T4.2 Bookcase page** _(done 2026-07-19)_
- [x] **T4.3 Abode page** _(done 2026-07-20)_
- [x] **T4.3b Market page** _(done 2026-07-20)_
- [x] **T4.4 Guest Book + friendships.** _(done 2026-07-20)_
- [x] **T4.5 UX, copy & navigation pass** _(done 2026-07-21)_
- [x] **T4.6 Home-screen cameos** _(done 2026-07-21)_

## M5 — Design pass (3–4 sessions, collaborative)

- [x] **T5.1 The 6 charm symbols.** _(done 2026-07-21)_
- [x] **T5.1b Mobile & tablet block.** _(done 2026-07-23)_
- [x] **T5.1c Habit-card drag-to-reorder** _(done 2026-07-23, spec §4.1,
      design-notes §12a — build notes in history.md)_
- [x] **T5.2 Visual identity** _(done 2026-08-16 over seven sessions from
      2026-08-10 — design-notes §11b, §11c, §11d, §12f, §13; the palette,
      the tokens file, the §13 layout pass, the rolling planet, the §4–§5
      feel enhancements and the glow scale. Typography (T5.2c) was built,
      rejected and dropped; §3's live-vs-retro shift was dropped unbuilt.
      Full task text and per-slice build notes in history.md)_
- [ ] **T5.3 Creature, flora & object art** — SVG art for friends (10
      categories), flora, fungi, market objects, planet regions. Several
      sessions of creative iteration; Kimia art-directs. Language and
      fixed counts in **design-bible.md** (2026-07-24); assets land on
      the temporary design-assets page first, then move into the game
      source before that page is removed (spec §5b).
      _In progress (2026-07-24): the shared **texture library**
      (design-bible §8) landed in `src/ui/textures.jsx` — seven filter
      surfaces (moss · bark · pores · sponge glow green; pumice ·
      weathered · cratered non-glowing per §3/§7) and four procedural
      hair modes — and renders as live swatches on the DesignPage
      workbench for the eyeball pass. The **environment skies**
      (design-bible §11a) also landed in `src/ui/sky.jsx` — the shared
      pure-CSS `NightSky` (white stars, rare unsynchronised twinkle) and
      the static `AbodeSky` in four muted palettes — surfaced on the same
      workbench._
      _Updated 2026-08-16, now that T5.2 has closed: TEX_COLORS and
      SKY_TOKENS are **no longer stand-ins waiting for the tokens file**.
      §11d settled the boundary — the tokens file holds the colours the
      STYLESHEET wears, and artwork keeps its own paints beside the
      drawings they paint — so they stay where they are. The one exception
      went as scheduled: the night sky's three ground colours moved into
      tokens.css when §13c mounted NightSky as the app background
      (2026-08-12), and sky.jsx says so where they used to sit.
      **AbodeSky reached the real Abode screen on 2026-08-21** under T5.4,
      and its workbench shelf came down with it. **Still to come here:** the
      actual friend / flora / fungi / object / region art that composes
      from these._
      **Glow (design-bible §7, Kimia 2026-10-11):** how strongly anything
      glows is an eyeball call on the real art, never a rule — there is
      no ranking of who glows more. The six named steps
      (`--glow-faint` … `--glow-max` in tokens.css) are a palette to
      pick from by eye.
      **Character sub-plan (2026-07-25, Kimia's calls: characters
      before the 8 new flora silhouettes land; one canonical eye;
      hand-drawn archetypes with code-derived individuals; pilot one
      friend end-to-end first — workflow rules in design-bible §9c):**
      - [x] **T5.3a The eye** — canonical glowing eye chosen (the orb)
            and recorded in design-bible §9c; reusable `<Eye>` in
            `src/ui/eye.jsx`.
      - [x] **T5.3b Pilot plip** — Kimia thumbnails plip bodies,
            draws the winner clean, Inkscape-traces to SVG; assembly
            (texture + eyes + glow) on the workbench; then the plip
            signature congratulation animation (design-notes §8). The
            first finished friend, proving the whole recipe.
      - [x] **T5.3c The ladder** _(done 2026-08-10 — checkpoint passed
            on Kimia's eyeball test: all ten read as one family. Build
            notes in history.md)_
      - [x] **T5.3d The size canon** _(done 2026-08-17 — `src/ui/friendCanon.js`
            + the pair-ratio test; also fixed which drawing is which
            species. design-bible §9c; build notes in history.md)_
      - [x] **T5.3e Individuals** _(done 2026-08-17 — an individual is a
            COLOUR, the ten-colour palette in `src/ui/friendColours.js` is
            settled, and who wears which is dealt at random per save with no
            sibling repeats. The species-by-species approval shelves are gone
            with it: a random deal has no fixed roster to approve. Also this
            session: the species keys renamed to the world's own names, and
            the workbench cleared to what is still waiting. design-bible §9c;
            build notes in history.md)_
      - [x] **T5.3f Animations** _(was T5.3e; retired unbuilt 2026-10-09,
            Kimia's call — all ten categories share the plip's drift-and-bob
            instead of nine more signature animations; design-notes §8)_
      - [x] **T5.3g The flora** _(done 2026-10-11, ticked once every part
            was finished — four silhouettes, two sizes, colours and the
            landmark size; the fills and colours were later replaced by
            T5.3k's neon. Full task text in history.md)_
      - [x] **T5.3h The friends reach the game** _(done 2026-08-29 — the
            ten drawings, their canon sizes and their dealt colours replaced
            the T4.4 placeholder on every screen that shows a friend: the
            Guest Book, the Abode's party and the habit list's arrival row
            2026-08-21, the arrival reveal and the home-screen cameo
            2026-08-29. `src/ui/Friend.jsx` is the one component they all go
            through, and each screen states its own base by saying how big
            the SMALLEST friend must be (`baseWhereSmallestIs`) — the rule
            is written up in friendCanon.js. Nothing renders FriendGlyph.jsx
            any more; retiring it is Kimia's call, not an art slice's.
            Build notes in history.md, in three parts)_

      - [x] **T5.3i The flora reach the game** _(done 2026-10-11, ticked
            once every part was finished — every screen that shows a flora
            draws the real art through `src/ui/Flora.jsx`, dealt from the
            save's seed. Full task text in history.md)_
      - [ ] **T5.3j The market objects** _(opened 2026-09-01 on Kimia's
            call, "build or at least document some items for the market,
            to show me on the design assets shelf")_ — the curiosities
            (design-bible §10a) become real drawings, replacing
            ObjectGlyph.jsx's four placeholder line forms. Runs as design
            slices: one family drawn, shown, judged, then the next.
            **The sizes are canon now** — `src/ui/objectCanon.js`, the
            third file in the one scale beside friendCanon.js and
            floraCanon.js, which is what floraCanon.js's header promised.
            Kimia gives a size in pixels read off the Abode; it converts
            once into a ratio of the same 1 the friends and flora count in.
            **Her rules, settled 2026-09-01 and written into §8/§10a:**
            texture NAMES are captions for a look and never decide who may
            wear a surface (§8's curiosities row was opened up for the bark
            columns); surface detail is ONE SIZE across a family, as the
            flora's fur is; outlines are hand-drawn in the sense of organic
            wobble, NOT sketchy, and corners curve.
            **Her list is explicitly not exhaustive**, and every item is
            subject to her eyeball test on the design-assets shelf, which is
            where they stand until they pass.
            **WHAT IS LEFT (2026-09-02):** all four families are drawn and
            have passed, so the shelf's part is done — but the Market stall
            and the Abode still draw ObjectGlyph.jsx's placeholder line
            forms, which is the other half of this task's first sentence.
            **Answered 2026-10-09 (Kimia):** the pool is **48** (3 per
            region × 16), not 64 (§10a corrected), and the **eight drawings
            (2 columns, 2 discs, 3 stones, 1 smoke) go into production as
            they are** — the Market stall and the Abode wear them in place
            of ObjectGlyph.jsx's line forms, and **all eight are on offer
            from the start**, a temporary state that deliberately ignores
            the one-region-at-a-time pool so she can play with them in the
            game and learn what the market needs next. Prices stay the
            placeholder 6 / 12 / 18 tiers until T6.1. When the Map work
            lands the stall goes back to growing region by region.
            - [x] **The curiosities reach the game** _(done 2026-10-09 — the
                  Market stall and the Abode draw the eight real drawings, all
                  eight on offer from the start; TEMPORARY, see below. Build
                  notes in history.md)_
            - [x] **The six charm objects** _(done 2026-10-10 — six line drawings of
                  the six charms (crown, cherry, shell, anchor, shield, key)
                  join the playtest stall as pool slots 2:2, 3:0, 3:1, 3:2,
                  4:0, 4:1, so the stall offers fourteen. Each is grabbed by
                  its whole frame, gaps included. Sizes are proposals, not
                  Kimia's numbers. Build notes in history.md)_
            - [x] **Six smokes, symbol colours, size slider** _(done
                  2026-12-12; see history.md)_
            - [ ] **Still to come** (Kimia, 2026-12-12) — colours for the
                  columns, discs and stones (she assigns them); curved bark
                  logs; arches, triangles, stars, crystals.
            - [x] **Keepsakes for sale** _(done 2026-12-12; see
                  history.md)_
            - [ ] **Play period, then decide** — Kimia lives with them for a
                  while and decides what to build for the market next. When
                  the Map work lands, delete `playtestStall()` and put the
                  stall back on its pool and rotation.
            - [x] **The columns** _(done 2026-09-01 — 10x60 and 40x300,
                  dark brown, bark turned 90° so the grain falls vertical,
                  curved corners, wobbled edges. `src/ui/handDrawn.js` and
                  `src/ui/Curiosity.jsx` landed with them. Approved on
                  sight. Build notes in history.md)_
            - [x] **The oval discs** _(done 2026-09-01 — 200x150 and
                  400x300, bright tangerine, the pore texture worn as
                  sunken pits, one shape at two sizes. `SunkenPoresFilter`
                  and `Curiosity.test.jsx` landed with them. Approved on
                  sight. Build notes in history.md)_
            - [x] **The smoke** _(done 2026-09-02 — 250x250, baby pink,
                  semi-transparent, and the one object with no edge: a soft
                  cloudy puff whose transparency varies. `SmokeFilter` landed
                  with it. Two passes — the first was too busy inside, and she
                  chose the flat centre over a domed one. Build notes in
                  history.md)_
            - [x] **The stones** _(done 2026-09-02 — three blob shapes at
                  250x250, one size and three seeds, in the texture library's
                  own cool grey. `CrateredFilter` lifted out of TextureDefs so
                  they can wear it. Approved on sight. Build notes in
                  history.md)_
      - [x] **T5.3k The flora lose their texture** _(done 2026-10-08 — six
            neon colours, a plain opaque fill with an outline, every flora
            (and now every friend) glowing at the lifted level. Colour names
            are still Kimia's to choose. Build notes in history.md)_
      - [ ] **T5.3l The flora, again: sixteen** _(opened 2026-10-09 on Kimia's call
            while sizing the Map work — NEXT, before any Map work)_ — four
            flora shapes are not enough: **each of the 16 Map regions has
            one distinct native flora**, and with textures gone and the six
            colours not very distinctive in play, **silhouette is what
            tells one species from another**. So: **12 new silhouettes**
            beside the 4 we have (16 in all). Replaces T5.3g's open
            "landmark class" line and widens it.
            **How a region's flora arrives, in order (Kimia, 2026-10-09):**
            1. a picture or symbol of the local flora appears on the newly
               discovered region of the Map;
            2. a **new-flora reveal** dialogue;
            3. the local shape starts dropping, in the existing 2 sizes and
               6 colours, as flora do now;
            4. about **midway through the region**, a **discovery dialogue**
               for the region's **mother tree** — the landmark, the same
               species at super-size (copy to be written);
            5. the **keepsake** (tendril, fruit, leaf, branch, blossom — ONE
               variety per region) starts dropping. It is an **EXTRA** drop,
               not one of the region's flora finds (Kimia's preference, 2026-10-09).
            Already-discovered shapes and keepsakes keep dropping for the
            rest of the game, but the **local flora is always the most
            common** in its own region.
            **The shape is STORED ON THE DROP** (Kimia's call, 2026-10-09), replacing
            floraDeal.js's shape roll; size and colour stay dealt. Finds
            that already exist have no stored shape and **keep the look
            they have now**; only new drops store one. **Keepsake rate
            (agreed):** once a region's mother tree is found, roughly one
            keepsake for every 3–4 flora finds — flat and patient; the
            real number is tuned later in constants.js. The
            16 keepsake drawings are this task's remaining design work. The Map itself is
            **hand-drawn**.
            Runs as design slices like the rest of T5.3: one family drawn,
            shown, judged, next. **The game logic for the five steps is
            built after the drawings**, in its own sessions.
            - [x] **The 12 new silhouettes** — drawn, traced and held in
                  `src/ui/newFloraSilhouettes.js`. See history.md.
            - [x] **Regional shapes in the game** _(done 2026-12-12 — step 3
                  of the five: new finds store their shape, older finds take
                  their region's. `game/floraShapes.js`; `FLORA_LOCAL_SHARE`
                  0.6 is a placeholder for Kimia to tune)_
            - [x] **Landmark size and look** _(done 2026-10-09 — 300px tall at
                  Abode scale, `LANDMARK_SCALE` in floraCanon.js; looks like
                  its ordinary flora, size is the only difference. Not yet
                  used by any screen. Build notes in history.md)_
            - [x] **Keepsake colours** _(done 2026-10-09 — `#ff0000`, `#ff2d95`,
                  `#ff9ecb`, `#ff5e00`, picked by eye from twelve;
                  `src/ui/keepsakeColours.js`; the shelf came down)_
            - [x] **The 16 keepsake drawings** _(done 2026-10-11 — final shapes in
                  `src/ui/keepsakeShapes.js`; not yet dropped. See history.md)_
            - [x] **Arrival logic** _(done 2026-12-12 — new-plant and mother
                  tree messages, keepsakes drop. See history.md)_
            - [ ] The Map pictures and mother tree marker.
            - [x] **A keepsake size, by eye** _(done 2026-12-12 — 2.5×)_
            - [x] **Pastel keepsake colours** _(done 2026-12-12 — set A)_
      - [ ] **T5.3m The 48 curiosities** _(opened 2026-10-09 on Kimia's call —
            AFTER T5.3l)_ — the 48-item Market pool (3 per region) mostly
            **recycles things already drawn or about to be**: charms, smoke,
            discs, reading-material graphics — plus simple objects that are
            easy to describe. So this is mainly a listing-and-assigning job
            with a little new drawing, not 40 new drawings. Which objects
            go in which region is decided here (part of T6.1).
            **Chosen 2026-12-13:** 11 more objects (design-bible §10a);
            the rest left undefined. Drawn in slices on the workbench,
            the two stars first.
      - [x] **T5.3n The reading material** _(done 2026-10-11 — beaded spines and
            covers with a wavy masthead band, almost solid; purple
            magazines, aquamarine novels, baby-pink dictionaries, five
            shades each; the cover keeps only the eye; drops arrive as the
            same cover on the shelf and first reveal. Build notes in
            history.md)_
      - [x] **T5.3o The reading pictures** _(done 2026-10-12 — 25 line
            drawings in the market charms' pen and the six charm colours
            fill every picture slot of stages 1 and 2: the six charms,
            the eight rail symbols and eleven new ones. Build notes in
            history.md)_
      - [ ] **T5.3p One recipe for friends and flora** _(opened 2026-11-15 on
            Kimia's call; the decisions are in design-bible §9d — read it
            first, and tools/art-pipeline/README.md for the how-to)_ —
            friends and flora were each consistent alone and not together.
            Decided on the workbench over five slices: flora are painted
            the friends' way, with an interior an image generator paints
            inside her silhouette; friend traces are cleaned; one flora
            size, small. On the shelf now: krupengk, zala and chitu
            cleaned, two flora painted (keys `6` and `1`). The cleaned friends
            are in the game (2026-12-12); no painted flora is yet. **The
            painted SVG layers for flora are parked for v2 (Kimia,
            2026-12-12): p3 and p5 wait, and in v1 the flora stay one flat
            shape in their new pastels.** As ever, one visible slice at a time, each
            judged by Kimia on the workbench before the next.
        - [x] **p1 The chitu, judged** _(approved for now 2026-12-12)_
        - [x] **p2 Clean the other friends** _(all approved 2026-12-12;
              build notes in history.md)_
        - [ ] **p3 Paint the other fourteen flora** _(PARKED for v2,
              2026-12-12)_ — the silhouette
              pictures are ready in `tools/art-pipeline/silhouettes/`.
              Kimia runs each through ChatGPT with the fixed prompt and
              saves it to `paintings/`; `export_flora.py` does the rest.
              Show them in batches on the shelf. Redo any whose overlap
              score is poor or whose painting looks unlike the others.
        - [x] **p4 The six flora pastels** _(done 2026-12-12, soft and
              solid; see history.md)_
        - [ ] **p5 Rougher flora edges?** _(PARKED for v2, 2026-12-12)_ —
              she prefers the friends' messier edge. Try nicks, bumps and
              a few wisps on one flora and let her judge; drop it if she
              says no.
        - [x] **p6a The cleaned friends into the game** _(done 2026-12-12,
              ahead of the flora on Kimia's call)_
        - [x] **p6 The flora pastels into the game** _(done 2026-12-12; see
              history.md)_
        - [ ] **p6v2 The painted flora into the game** _(PARKED for v2,
              2026-12-12)_ — after p3: `Flora.jsx` paints the painted
              layers in a pastel, and the workbench shelf is retired.
        - [x] **p7 One flora size** _(done 2026-12-12, ahead of the painted
              flora on Kimia's call; build notes in history.md)_
        - [x] **p8 Keepsakes** _(done 2026-12-12 — the flat flora recipe, four
          pastels, 2.5× a small flora; see history.md)_
        - [ ] **p9 Weight** — the layered artwork is heavy: three
              friends are 300 KB of source. Check the built app's size
              and simplify or load lazily if needed. (The painted flora's
              share of this is parked for v2 with p3.)
        - [x] **p10 Party mode goes dark** _(done 2026-12-12; see
              history.md)_ — answered 2026-12-12: the curiosities go
              charcoal too (done, under T5.6).
- [ ] **T5.4 The gameplay-page canvas** _(opened 2026-08-21, Kimia's
      call)_ — the Abode, the Map, the Library and the Market are the four
      places you go to LOOK at what you have, and they are now one fixed
      size: **1000 x 600 CSS pixels, which never shrinks**. A window too
      narrow to hold it shows part of it and scrolls; it does not squeeze
      the scene down. Her reason is the Abode: it is a place you ARRANGE,
      and an arrangement is only yours if it stays put — a ground that
      resized with the browser put your flora somewhere different on every
      screen. The other three take the same size so nothing resizes under
      you as you move between them; each still draws its own shape inside
      that frame (the Map's planet stays round, the Market's stall stays a
      row). Numbers in `src/tokens.css`, mirrored for the SVG viewBox in
      `src/ui/worldCanvas.js` and guarded by `worldCanvas.test.js`.
      **The phone gets DIFFERENT numbers and they are deliberately unset**
      (her call, same day) — M8 decides them by eye on a real phone, and
      nothing may invent one meanwhile, the same discipline floraCanon.js
      keeps about the landmark class. Recorded in spec §5b and
      design-notes §13e.
      - [x] **The Abode's ground** _(done 2026-08-21 — the canvas, the
            window that scrolls around it, and the page breaking out of
            the 40rem text column. Build notes in history.md)_
      - [x] **The nebula sky behind it** _(done 2026-08-21 — the four
            `AbodeSky` palettes are the Abode's background, opaque and edge
            to edge; the soil and horizon line are gone on Kimia's call;
            the chooser sits beside the quiet / party toggle and the choice
            is remembered in storage v12. The workbench's sky shelf came
            down with it, its question answered. Build notes in
            history.md)_
      - [x] **The other three pages** _(done 2026-08-21 — the Map, the
            Library and the Market hold the same 1000 x 600 frame. Only the
            FRAME is shared: the planet keeps its own square shape and
            stands centred, the shelf fills the frame like the Abode's
            ground, the stall stands at the top of it. Build notes in
            history.md)_
      - [ ] **What FILLS the three new frames** — _the Library's is
            accepted for v1 (2026-12-12)._ The frame is settled;
            what stands in it is not, and it is Kimia's eye that decides.
            Two known questions: a book now reaches about half its plank
            gap rather than seven tenths, because the canvas is a wider
            shape than the old shelf frame; and the Market's row of
            curiosities sits in a frame far taller than it needs. Both are
            deliberate holds — the placeholders were scaled to keep their
            on-screen size and nothing was redesigned unasked.

- [x] **T5.5 Rotate things in the Abode** _(done 2026-10-08 — a third
      word, **rotate**, under compost / sell on a held flora or curiosity;
      press and drag anywhere to turn it like a dial, **save** keeps the
      angle, **cancel** drops it; the angle rides on `abodeLayout`, no
      storage bump. Build notes in history.md)_

- [ ] **T5.6 Giving things back, and the rotate toggle** _(designed with
      Kimia 2026-12-12; spec §5b, design-notes §13e)_ — one visible change
      at a time:
      - [x] Rotate toggle; selecting and the held words go.
      - [x] Drag below the frame to compost.
      - [x] Sell the same way.
      - [x] New flora: gather or compost.
      - [ ] First-time explanations, for compost, sell and donate (split
            off 2026-12-12; Kimia writes the words).
      - [x] Donate books below the bookshelf.
      - [x] Party mode: the curiosities turn the flora's charcoal too, no
            neon _(done 2026-12-12)_

- [x] **T5.7 The bookshelf rework** _(Kimia's brief, 2026-12-12; the
      Library accepted as complete for v1 the same day)_
      - [x] The books update (design-bible §10b) _(done 2026-12-12: new
            books, plain shelf lines, the cover crack replaces the eye)_
      - [x] Books snap like magnets _(done 2026-12-12)_
      - [x] New books wait above the shelf: keep or read; earlier books
            tidied into place _(done 2026-12-12; more changes to come)_
      - [x] Turning a book gently pushes its neighbours and re-snugs them
            _(done 2026-12-12, with the full-shelf rules)_
      - [x] The bookcase starts as one row and gains rows as books arrive
            _(done 2026-12-12)_
      - [x] Full shelf: turning a book to face out turns other face-out
            books to spine; if still short, the book furthest from it, at
            either end, drops to the next shelf _(done 2026-12-12)_

## M6 — Hardening & content (ongoing)

- [x] **T6.24 Reading stages and the reading pool** _(done 2026-10-12 —
      six reading stages on the literacy points, the 126-text pool as
      keyed slots in `src/content/readingTexts.js`, each book remembering
      its text, and the open-book spread popup in Gaegu handwriting. The
      stage thresholds stay provisional for the drop simulation. Build
      notes in history.md)_

- [ ] **T6.1 Content pools** — write/name the actual flora, market
      objects (with prices), reading material, and friends; assign objects
      to regions (collaborative, fun, ongoing). Decide here which flora
      are **landmarks** (the large tree-like ones that appear on the Map,
      spec 2026-07-19).

      - [x] **T6.1a Every name becomes Kimia's to write** _(done
            2026-08-10 — `src/content/names.js` holds 10 species slots
            and 55 individual slots, all blank; build notes in
            history.md)_
      - [x] **T6.1b Enforce the 55-friendship roster cap** _(done
            2026-08-21 — build notes in history.md)_
- [ ] **T6.2 Pacing tune-up (recurring)** — after ~1 month of real use,
      then roughly **every 6 months** (Kimia's decision 2026-07-15): revisit
      all pacing constants against real historical averages (starting with
      the taps-per-day estimate behind the 5-year sizing). Safe by design —
      meters are computed from history, so retuning never corrupts earned
      progress.
- [ ] **T6.3 Portfolio polish** — README with screenshots, repo
      description, demo-friendly first-run experience.
- [ ] **T6.4 Backup habit** — keeping five years of history alive in a
      browser store that browsers are allowed to evict (threat reviewed
      2026-08-10; the size worry turned out to be unfounded — ~1 MB at
      five years — while the eviction one is real).
      - [x] **T6.4a Durability groundwork** _(done 2026-08-10 — build
            notes in history.md)_
      - [ ] **T6.4b The nudge** — the periodic "export your data"
            prompt, now that the backup-age line gives it something to
            read. Quiet, and never a scold.
      - [ ] **T6.4c Automatic export to a file** **[MOVED OUT OF v1
            2026-10-09, Kimia's call — v1.x]** (candidate, Kimia's
            call) — File System Access API: pick a backup file once,
            rewrite it on every launch. Points at an iCloud/Dropbox
            folder and backup stops being a chore. Chromium-only, so
            T6.4b stays the fallback everywhere else.
- [x] **T6.5 Safety net (error boundary).** _(done 2026-07-27, unplanned
      — added while fixing the field notes crash)_
- [x] **T6.6 Start a new game.** _(done 2026-08-11, unplanned — Kimia
      asked for a way to wipe the world and go again while keeping every
      habit and every completion; build notes in history.md)_
- [x] **T6.9 UI pass — the rail takes the doers, an empty list
      invites.** _(done 2026-08-12, unplanned — Kimia's five calls in
      one go: hover labels on the party toggle, the + / pencil / graph
      trio moved into the left rail, the "add a habit or task…" tile
      for an empty list, three clean buttons at the foot of the home
      screen, and the check-in's copy + the "mon DD-MM-YY" date
      convention; build notes in history.md)_
- [x] **T6.10 The two pages pair up, and starting over becomes a
      choice.** _(done 2026-08-12, unplanned — Kimia's calls: "view
      historical data →" at the foot of the home screen as the twin of
      the field notes' back button, the three footer buttons mirrored
      onto the field notes, and "start a new game" replaced by a
      two-step popup offering total refresh or keep habit data; build
      notes in history.md)_
- [x] **T6.12 The check-in gets quick.** _(done 2026-08-14, unplanned —
      Kimia's calls: yesterday's rows compressed so as many as possible
      fit without scrolling, the charm lens added at the top of the
      panel, a `…` that folds a long day and unfolds it again, done
      always landing you at the top of the page so the held meter
      movement is on screen when it plays, and a check-in you opened
      yourself becoming click-away-able — the morning's owed one still
      exits only through done; build notes in history.md)_
- [x] **T6.13 Habitat learns to hold a second language.** _(done
      2026-08-16, unplanned — Kimia's call: she wants to offer Habitat
      to Farsi speakers. This is the PLUMBING ONLY: every interface word
      moved out of the components into one keyed catalogue
      (`src/content/ui.js`, hers like every other content file), a
      language setting saved in the envelope (schema v11), and a switch
      at the foot of the page. A blank Farsi slot falls back to English
      — the one place a blank slot does NOT mean silence — so the
      translation can be filled one word at a time and the app is never
      half-broken. Nothing is translated yet, and nothing about LAYOUT
      or TYPOGRAPHY changed: right-to-left, the Persian typeface, the
      Jalali calendar and the Saturday-start week are all still ahead,
      and the week change in particular is not a language question at
      all — see history.md. Build notes in history.md)_
- **Farsi work: sizing and order (2026-10-09, about 8–10 sessions plus
  Kimia's review time).** The T6.14–T6.19 tasks below run in this order,
  because the deck must be complete before anything can be translated,
  and layout surprises should surface before any words land:
  T6.14 copy deck (2–3 sessions) → T6.15 week setting (1–2) → T6.16
  text direction (about 1) → T6.17 typeface and digits (about 1) →
  T6.18 Persian date (about 1) → T6.19 translation drafts (1–2 for the
  drafting; Kimia's slot-by-slot review is the long part) → a final
  check that the English–Farsi switch holds (it already saves, survives
  reloads and rides in backups). In-book texts (T6.24, built) are only
  partly written and join the Farsi work later. Decisions: history.md,
  2026-10-09.
- [x] **T6.14 The copy deck — one home for every word Habitat says.**
      _(Kimia's call 2026-08-16; built in four slices 2026-10-09, build
      notes in history.md.)_ Every interface word, the story, names,
      mishap and blocked words live in `src/content/ui.js`, key-first with
      a plain-English note on each entry; the weekday duplication is one
      list; and `src/test/copydeck.test.js` fails the suite when a
      component grows a hardcoded user-facing word.
- [x] **T6.15 The week gets a shape you choose.** _(done 2026-10-09,
      Kimia's call 2026-08-16; build notes in history.md.)_ Mon–Sun,
      Sun–Sat or Sat–Fri as its own saved setting, independent of
      language, chosen from a "week shape" pebble beside the language
      options; the marks never change, only how they are grouped.
- [x] **T6.16 Farsi text reads right to left — the layout does NOT
      move.** _(done 2026-10-09, narrowed by Kimia the same day; build
      notes in history.md.)_ With Farsi on, every piece of text works out
      its own direction while the page, rail, pebbles and scenes stay
      exactly where they are; the "←", "‹", "›" and "→" beside translated
      words keep their sides.
- [x] **T6.17 Farsi gets its own lettering — plain, and the same size.**
      _(done 2026-10-09; build notes in history.md. Kimia confirmed the
      12% enlargement by eye on 2026-10-11; the number is `size-adjust`
      in index.css.)_ Vazirmatn,
      bundled, loaded only for Farsi; letterspacing and casing off for
      Farsi; digits show as ۰–۹ in Farsi mode.
- [x] **T6.18 The Jalali calendar.** _(done 2026-10-09; build notes in
      history.md.)_ With Farsi on, the date line, the field notes' week
      range and the check-in panel's day labels show Jalali dates, worked
      out by the browser (no table, no fetching); day keys stay Gregorian.
- [x] **T6.19 The translation pass.** _(done 2026-10-11 — every
      Farsi slot reviewed by Kimia and live; the Gregorian month names
      and the design workbench door stay blank on purpose. Full task
      text in history.md)_
- [x] **T6.20 The cameo tells the truth, and can be asked** _(done
      2026-08-20)_
- [x] **T6.21 A past week's streak stops at that week** _(done
      2026-08-20)_
- [x] **T6.22 The visit shows that it can be pressed** _(done
      2026-08-20)_
- [ ] **T6.7 The first hour — storytelling & narration for a new
      player** (Kimia's call 2026-08-11) — revisit what arriving on
      N-Z-D actually feels like for someone who has never opened
      Habitat. Today the story slots (T3.4, design-notes §7) fire from
      the first drop onward, but nothing frames WHERE you are, WHY you
      are a guest, or what the meters are for; a brand-new world is
      also an empty one, so the quietest days are the first ones. Look
      at the whole arc — the first launch, the first check-in, the
      first drop, the first friend — and decide where narration
      belongs and where silence is better. Kimia writes every word
      (CLAUDE.md's standing rule); this task builds the slots and the
      moments they play in. Overlaps T6.3's "demo-friendly first-run
      experience" — do this one first and let T6.3 inherit it. Also
      the natural home for whatever T6.6's new-game path should say.
- [ ] **T6.8 Field notes — more graphs and data views** **[MOVED OUT OF v1
      2026-10-09, Kimia's call — v1.x]** (Kimia's call
      2026-08-11) — the weekly view (T2.3) and the per-habit line
      graphs (T2.4) are the whole of it today. Add more ways to look
      at the record: longer spans than one week, comparisons between
      habits, per-difficulty cuts, and whatever the shapes suggest once
      they are drawn. (The **per-charm cut already landed** later the
      same day — the home screen's charm lens now travels to the field
      notes and narrows the grid and the graphs; spec §5b. So this task
      starts from there, not from scratch.) Scope the actual list with
      Kimia before building — this is a "revisit and decide", not a
      fixed spec. Reads history only; the no-punishment rule binds
      here as hard as anywhere (a sparse month is neutral data, never
      a red patch).
- [x] **T6.11 The charm lens remembers itself** _(retired unbuilt
      2026-08-20 — absorbed whole into T6.23e, which saves the charm
      lens alongside the order and the mutings. Every persistence
      decision it had already made still stands and moves across with
      it. Original task text in history.md.)_


- [x] **T6.23 The lenses — ways of looking at the habit list** (Kimia's
      call 2026-08-20; spec §5b "The lenses", design-notes §11f). A long
      list could only be looked at two ways: all of it, or one charm
      combination that forgot itself the moment you reloaded. Four lenses
      joined the charms — **today · prioritise · to-dos · un-hide all**
      — plus an **eye** on every tile and the one pebble that saves, a
      miniature **padlock**. They are their own control family,
      not pebbles (§11e), and they belong to the home screen alone. **One sub-task per session, in this
      order** — each one is visible on screen the day it lands, and the
      last one saves what the others make. Kimia eyeballs every look
      before it settles (the T5.2c rule): smallest visible piece first,
      never a finished system.
  - [x] **T6.23a Muting — the eye on every tile.** _(2026-08-21)_
  - [x] **T6.23b The `today` lens.** _(2026-08-21)_
  - [x] **T6.23c The `prioritise` lens.** _(2026-08-21)_
  - [x] **T6.23d The `to-dos` lens.** _(2026-08-21)_
  - [x] **T6.23e The default view, and the padlock that saves it.**
        _(2026-08-21 — design mode retired unbuilt in favour of one
        press; presentation settled the same day. Original design in
        history.md)_

## M6.5 — v1 release (1 session)

Added 2026-10-09 on Kimia's request. **v1 = M0–M6 finished** — sync (M7)
and the phone version (M8) come after, as v1.x / v2. Do this only once
every box in M0–M6 above is ticked (or Kimia has explicitly moved it
out of v1).

**Parked for v2 (2026-12-12, Kimia):** the flora's painted SVG layers —
T5.3p p3, p5 and p6v2, and the flora's part of p9. v1 flora are flat
shapes in the six new pastels.

**Also outside v1 (2026-12-12, Kimia):** the book texts still unwritten
(four in stage 4, all of stages 5 and 6), and all remaining Farsi: the
in-book translations and the last interface lines (bookcase keep, read
and donate; the plain keepsake name). **The Library is accepted as
complete for v1** (2026-12-12): no further look or behaviour work on it
is owed before the release.

**Moved out of v1 (2026-10-09, Kimia):** T6.8 (more field-notes graphs)
and T6.4c (automatic export to a file); they stay in M6 above, marked,
for v1.x. **Staying in v1:** T6.24 (the reading pool), T6.4b (the backup
nudge), and the Map work with the landmark flora. The Map work is the
big one and gets sized, in both Kimia's hours and Claude's, in its own
session.

- [ ] **T6.25 Publish the v1 release on GitHub.** An official release on
      kimia-builds/habitat: (1) confirm all of M0–M6 is done and the
      tests pass; (2) make sure README's Status section and spec.md
      describe what v1 really is — CLAUDE.md's doc-sync rule; (3) bump
      `package.json` `version` from `0.0.0` to `1.0.0`; (4) add a
      LICENSE file if Kimia wants one (ask — her call, none exists
      today); (5) write short release notes in plain language — what
      Habitat is, what v1 includes, what is not in it yet (sync, phone);
      (6) tag `v1.0.0` and create the GitHub Release with those notes.
      **Tagging and publishing are public and hard to undo — Claude
      shows Kimia the exact notes and tag name and waits for a clear yes
      before pushing the tag or creating the release.**

---

## M7 — Two devices (sync) (5–6 sessions)

Planned 2026-08-17. Spec §8 holds the architecture; decisions in
history.md. **Built BEFORE the phone, deliberately** — a phone cannot
create habits, so a phone-first milestone has no data to test with,
while sync is testable on two desktop browsers on one laptop with no
phone involved. Ships **dormant**: nobody is affected until a pairing
code is issued by hand.

- [ ] **T7.1 The merge, as pure functions.** No network, no React —
      `src/sync/` gains the logic and nothing else, testable like
      `src/game/`. The field allowlist (habits, completions, flora
      decisions, purchases, world seed, day cutoff, `checkedInThrough`);
      everything outside it left to the local device, arrangements
      included. Completions union on their unique ids;
      `checkedInThrough` takes the later day. **The merge must be
      idempotent and the test must say so** — merging twice gives what
      merging once gave, or two devices correct each other forever. No
      schema bump: the envelope does not change (see the 2026-08-17
      refinement in history.md).
- [ ] **T7.2 Encryption on the device.** The pairing code doubles as the
      key; Web Crypto, no library. Encrypt before anything leaves,
      decrypt on arrival, so the host only ever holds ciphertext.
      Round-trip tests, plus the ugly cases: wrong code, truncated
      blob, junk — each must fail cleanly and never destroy local data.
- [ ] **T7.3 The host and its endpoint.** **Decide Cloudflare Worker+KV
      vs each user's own Dropbox/Drive here** (left open on purpose —
      spec §8). Read and update-existing ONLY: no public create, so a
      slot exists only because Kimia made one by hand. Rate limit per
      code and per IP, write size cap, per-code daily write cap, and an
      **off switch that works without a deploy** (GitHub Pages takes
      minutes; a burning quota does not wait). Write the one-line
      runbook for issuing a code, since that is the whole approval gate.
- [ ] **T7.4 The sync module — the only thing that touches the
      network.** The sibling of CLAUDE.md's one-storage-module rule.
      Local-first: load from `localStorage` and render instantly as
      today, fetch afterwards, never block on the network. Then every
      layer-1 and layer-2 guard from spec §8 — content-change guard
      (send only if the bytes moved), one request in flight, no polling
      timers (open / focus / debounced-save only), one tab syncs via Web
      Locks, hourly request budget that trips and simply stops, backoff
      with a ceiling, debounce and coalesce. **The three that matter
      most if anything gets cut: content-change guard, hourly budget,
      and the "run the cycle twice, expect zero requests" test.**
- [ ] **T7.5 Pairing, unpair, and the quiet line.** The settings row,
      the code entry, the QR the phone will scan (address + code in one,
      stripped from the address bar as it is read). Unpair deletes the
      remote copy. Status line follows the backup-age tone rule — a dim
      fact, no spinner, no alarm colour, no counting of neglect
      (design-notes §14).
- [ ] **T7.6 Canary, then the docs.** Run it on two desktop browsers for
      a fortnight before a second code is ever issued. **README's
      "No backend" line stops being true when this ships** — rewrite the
      Status section and that bullet in the same session (CLAUDE.md's
      doc-sync rule (c)), to something honest: no backend by default,
      optional two-device sync, encrypted before it leaves.

## M8 — Habitat on a phone (7+ sessions, collaborative)

Planned 2026-08-17. Scope in spec §5b, feel in design-notes §14.
Depends on M7. **The width gate is the feature flag** — nothing below
740px renders today, so every task here ships to the live site unseen
and softening the gate is the deliberate last one.

- [ ] **T8.1 The fork.** Below 740px, render a phone shell instead of
      the blocked message; 740px and up unchanged, so a portrait tablet
      still gets the full Habitat. Gate stays in place for real users
      until T8.9 — this task only builds the road.
- [ ] **T8.2 Today, on a phone.** The habit list, +1/done only, and the
      charm lens. No creating, editing, archiving, deleting,
      re-ordering or −1 — and no control for any of them, so nothing is
      hunted for. The easy page: phones are good at vertical lists.
- [ ] **T8.3 The morning check-in, yesterday only.** Must still be
      answered; the optional older days stay on the laptop.
- [ ] **T8.4 The meters and the drop reveals.** The first of the juice,
      and the proof that "all the juice on mobile" can hold — reveals
      are the POP moments and they have never had to work small.
- [ ] **T8.5–T8.8 One spatial page per design slice.** Abode (touch
      arrange, its own per-device layout), Bookcase, Map, Market, Guest
      Book, cameos — in whatever order Kimia wants, art-directed live,
      one visible change at a time. Touch dragging starts most of the
      way there: the existing drag is Pointer Events and
      `touch-action: none` is already set, so the work is finger-sized
      targets and affordances that do not need hover. **A page that
      cannot stay calm on a phone does not ship** — that is the whole
      reason these are slices and not a spec.
- [ ] **T8.9 Soften the gate.** The last task, on purpose. Update spec
      §3's device stance and README's Status in the same session.

---

## Credit-efficiency notes

- The skeleton-first order means real usage validates design before we
  spend credits on delight features.
- Constants-in-one-file means retuning costs one tiny edit, not a
  session.
- Strict tests on T1.2/T1.4 (dates) prevent the most expensive class of
  debugging conversation.
- history.md (2026-07-21) keeps the audit trail — decisions log,
  version history, completed-task build notes — out of session-start
  reading; each decision is recorded once, not four times.
- If a session stalls twice on the same bug: stop, commit what works,
  bring it to a fresh session with fresh context.
