# design-bible.md — HABITAT (art language & asset catalogue)

_The standing reference for making Habitat's world art. **Part I is the
language** — how anything on N-Z-D looks and feels. **Part II is the
catalogue** — every asset family, its rules and its exact counts. Read
this file for asset-creation and art-direction sessions (T5.3, T6.1);
coding sessions skip it. Dated decisions and version history live in
**history.md**, as ever._

**How assets ship:** art is made in dedicated asset sessions (separate
from coding sessions), lands first on the temporary **design assets**
workbench page (spec §5b), and only then moves into the game source —
after which the workbench page is removed.

**What binds every asset from the other docs:** spec §7's look & feel
(dark only; all visuals SVG / code-drawn; bright neon reserved for POP
moments) and design-notes §8 (weird > cute, semi-abstract beings).

**Out of scope (already designed):** the six charms, left-rail icons,
action icons, quiet/party toggle, date display, startup animation, and
all other UI chrome (design-notes §11–§12). This file is only the
**depicted world**.

---

## Part I — the language

### 1. Visual DNA

The fundamental ideas that make Habitat feel like Habitat:

- Ritual over productivity.
- Mystery over explanation.
- Discovery over reward.
- Place over interface.
- Encouragement over achievement.
- Scarcity over abundance.
- Organic over engineered.
- Strange over cute.
- Respect over ownership.
- Quiet over loud.

### 2. Design Genome

**Core feeling:** ritual · mysterious · alive.

**We always…**

- Reveal instead of explain.
- Glow instead of flash.
- Reward with discovery.
- Reveal a real place.
- Let the local ecology feel ancient and quietly wise.
- Relax into the unexplainable.
- Treat every inhabitant with respect, regardless of size or importance.
- Earn friendship rather than expect it.
- Fill the world with varied organic textures.
- Let light originate from living things and natural materials.
- Keep the world wrapped in darkness.
- Make bioluminescence feel normal.

**We never…**

- Create urgency.
- Punish.
- Use loud UI.
- Show human faces or obvious anthropomorphism.
- Make corny jokes or visual gags.
- Drift into cute or cartoonish.
- Use white backgrounds.
- Suggest external light sources or cast shadows from them.
- Use clean cartoon outlines.
- Make the world feel hand-sketched or illustrated (except charms,
  icons and the holistic map; region maps follow §11c).

**Recurring motifs:** omnipresent darkness · twinkling stars · fungi ·
bioluminescence · blobbish lifeforms.

### 3. Visual constraints

Stated once so no asset family has to repeat them:

- **Silhouette first, texture second, colour last.** A thing must be
  recognisable in black-on-black outline before any surface or hue
  reads.
- **Every living thing glows equally, always.** Glow is intrinsic to
  the organism, never an effect applied on top; only intensity
  conventions differ (§7). Its **colour is the thing's own body colour**
  (revised 2026-07-25, T5.3b — reverses the earlier "one green, never
  varies"): **friends** each carry their own body colour and glow it
  (the pilot plip is deep blue, §9c); friend **eyes are the one fixed
  exception** — always yellow in a dark socket, and by rule always a
  different colour from the body. (**Flora** wear one of **six** colours as of
  2026-10-08 — green to blue, no fixed split, §9a (it was four from
  2026-08-19) — and glow it. **Fungi**
  colour is still the earlier green pending its own pass, T6.1.)
- **Darkness is the default; nothing casts a shadow.**
- **Palette by class:** organic life stays in the restrained palette;
  curiosities use the broadest palette; publications take one block
  colour each.
- **Variation lives in form** — size, silhouette, texture, appendage —
  and now, for friends, in **body colour** (§9c); never in tricks,
  effects, or brighter light.
- **Function follows mystery.**

### 4. Shape language

Rounded · blob-like · soft silhouettes · few straight lines.

### 5. Surface language

Organic · hairy · porous · rough · mossy · fungal · cratered · squishy.

### 6. Material language

Mushroom · rock · leaf · moss · gravel · hair.

### 7. Light language

- Living things emit light — in their own body colour (friends; §3, §9c).
- Friend **eyes are the exception**: a fixed yellow (pale blue on a
  gold friend, §9c), set in a **dark socket** rather than a bright
  bloom, so the eye reads against the body (the dark halo is the eye's
  own socket, not a cast shadow).
- Darkness is the default.
- No shadows.
- Artificial objects may glow, but don't have to.

**How strongly anything glows is an eyeball call, never a rule (Kimia,
2026-10-11).** There is no ranking of who glows more than whom — no
"living things glow most", no "publications glow less". Each thing's
glow is set by looking at it, and changed by looking at it again.

The six named steps in `src/tokens.css` (since T5.2e, 2026-08-16) —
`--glow-faint · --glow-resting · --glow-lifted · --glow-bright ·
--glow-pop · --glow-max` — are a palette to pick from by eye, so a pick
can be named rather than re-guessed in pixels. They imply no order of
importance between things.

Picks so far, each made by eye:

- **Flora** wear `--glow-lifted` at all times, in every place a flora
  is drawn (Kimia 2026-10-08, after watching one brighten when clicked;
  selecting still magnifies it). **Friends** rest at the same level, in
  their own glow colour.
- **Books** glow strongly, always behind every book (§10b, 2026-10-11).

---

## Part II — the asset taxonomy

Catalogues the **world art assets** — the living things, objects, and
environments the app draws. Every asset obeys Part I; each family below
notes only its **deviations** and additions.

### 8. Texture library

The named, drawable textures that instantiate the Surface and Material
language (§5–§6). This is the shared surface vocabulary; the table
says which families may draw from which group.

**Plant-like** — moss · lichen · leaf veins · bark · mycelium
**Fungal** — mushroom caps · mushroom gills · pores · sponge
**Hair** — dense fur · sparse hair · soft fibres
**Rock** — basalt · pumice · cratered stone · layered sediment · jagged
mineral · weathered rock
**Ground** — gravel · cracked earth

**Who may use what:**

| Family        | Draws from                                               |
| ------------- | -------------------------------------------------------- |
| Flora         | Plant-like, Fungal, Hair (any organic)                   |
| Fungi         | Fungal (primary), Plant-like                             |
| Friends       | Any organic — Plant-like, Fungal, Hair                   |
| Curiosities   | **Any texture that suits the object** (see the note below) |
| Terrain / Map | Rock and Ground                                          |

**The curiosities' row was opened up on 2026-09-01** (T5.3j, Kimia's
call). It used to read "Rock and Fungal only — never leafy, hairy, or
fleshy", and it blocked her first real object: dark brown columns
wearing the bark surface, which is filed above under Plant-like. Her
ruling:

> "bark is just the internal name we've given a visual texture that fits
> this particular curiosity. we can amend. my rules about what things can
> or should look like should not necessarily correspond to the names
> you've given textures that you presented me with on the design shelf."

The names in this table describe what each filter LOOKS like — they were
Claude's captions for the seven surfaces when they were first put on the
workbench, and Kimia judged the pictures, not the words. So a name never
decides who may wear a surface. What survives of the old row is its
INTENT, which is §10a's and still stands: objects read as **less blobbish
than living things — the line between made and grown** — and it is the
object's form and finish that carry that, not a texture's label.

**A texture can be worn either way up** (2026-09-01, T5.3j). The pore
surface paints its pores as raised blobs and leaves the gaps between them
transparent, which is a fine SWATCH and an impossible OBJECT — a disc made
only of pores would have see-through holes in it. Asked how the pores
should read on a solid disc, Kimia chose darker SUNKEN PITS, so the same
pore field is used inverted (`SunkenPoresFilter`): the threshold that
stands a pore up is mirrored about its own crossing point, and every
hollow on the discs is exactly a pore the swatch raises. It is one
texture, worn the other way up — the same kind of parameter as the bark's
`turn`, not an eighth surface. Both share one set of grain numbers in code
so they can never drift apart.

**Surface colour** (revised 2026-07-25, T5.3b): an organic texture is
**tinted to its wearer's body colour**, not a fixed green — a friend's
sponge/hair/etc. takes that friend's own colour (§3, §9c). In code the
tint is a parameter (e.g. `<SpongeFilter light=…/>`); the library's
default green instances are only the workbench swatches. The four HAIR
modes have left that workbench (2026-08-19) — they were there to be judged
as the flora's surface and were — but they remain fully part of the
library. They no longer dress anything: the flora gave up their fur for a
plain fill on 2026-10-08 (§9a).

### 9. Living assets

Shared across all three living families (stated once, not repeated
below): intrinsic glow, rich organic texture, soft blob-leaning
silhouette, no shadow. Each family adds only what makes it itself.

#### 9a. Flora

**The look was changed on 2026-12-12** (six soft pastels, solid, no
outline), as described below. §9d holds the fuller recipe; its painted
interior for flora is parked for v2.

**Form.** No stems or trunks. Reads like a floating lily pad, sunflower
head, or seaweed, not an Earth plant. Growth radiates from a central
floating body; branches emerge from the centre, never a trunk-or-root
hierarchy. Low gravity allows sprawling, unsupported forms. (This holds
at every size — a "tree-like" landmark is tree-like in **scale**, not
in body plan.)

**SIXTEEN SPECIES, ONE PER MAP REGION (Kimia, 2026-10-09 — this replaces the
earlier "four species" reading, which itself replaced "64
species").** N-Z-D grows **sixteen flora silhouettes**: the four chosen
in T5.3g plus **twelve new ones** (T5.3l — drawn and held in
`src/ui/newFloraSilhouettes.js`, in the game since 2026-12-12). Each Map region has **one
distinct native flora**. Colours are plain fills and textures are gone, so
**silhouette is the only thing that tells one species from another** —
which is why the count is 16 and not 4. The flora are those shapes in
different sizes and colours, and the arithmetic is exact.

- **96 collectible** — **16 silhouettes × 6 colours = 96.** Every
  species comes in one size, small, and wears any of the six colours. Placeable in the Abode, gatherable and compostable.
- **16 landmark ("mother tree")** — **each species' one super-sized
  tree.** Giant, too big to carry, **one per Map region, enforced**
  (2026-07-24; mechanics in spec §5): its discovery shows a **permanent marker on the
  Map**; gathering one (optional, like all flora) collects a **keepsake**
  that goes to the Abode, while the tree itself stays on the Map
  regardless. **Landmark size: 300px tall on the Abode's ground (a plip is
  24px there) — 1.74 in the shared scale, `LANDMARK_SCALE` in
  `floraCanon.js` (Kimia, 2026-10-09).** Its look is the ordinary
  flora's, unchanged: size is its only distinguishing factor, in the
  discovery dialogue and on the Map alike (the Map picture is a symbol,
  not true to size).
- **16 keepsake** — **one variety per region**: a tendril, fruit, leaf,
  branch, blossom or the like, from that region's mother tree. A keepsake
  is its OWN drop, extra to the region's flora finds. It is a real new
  Abode collectible, so these are 16 more drawings.
  **What a keepsake looks like (Kimia, 2026-10-09):** in most cases a
  **variation on a section of its flora's silhouette**. It wears **one of
  four colours in the reds, pinks and oranges**, dealt at random, and
  follows the **same laws of fill and glow as an ordinary
  flora** (one solid shape, no outline, glowing its own colour — §9a's
  recipe). The colours live in `src/ui/keepsakeColours.js`.
  **The sixteen shapes are final (Kimia, 2026-10-11)** — `src/ui/keepsakeShapes.js`,
  one per region, each tagged with its region and flora. Most are a piece
  of the flora's own trace, kept, turned, shrunk or repeated, and **every
  cut line is soft and slightly wobbly, never a clean circle, triangle or
  straight edge**. Where the lore asked for more, a simple drawn part joins
  the cut: gaba's lobes rounded off underneath, hayunti's fan slice in a
  soft border, bumyaab's fringe as the cap of a round khormaloo, siki's
  pad-edge strip with soft thorns, pataya's three ray-petals on a stalk,
  kiyajong-ha's berries with a skin, dalat's outer edge with the hole
  filled. Unif's spawn is three tiny unifs; zecht's biomes are flecks of
  its curls and dots. **Size (Kimia, 2026-12-12):** the longest side is 2.5
  times a small flora's height. **Colours (Kimia, 2026-12-12):**
  four pastels made as the flora's are:
  `#e0b394`, `#e09994`, `#e094a8`, `#e094c7`.
  **Its copy (written by Kimia).** The first time one is found, the line
  is "[flora species name] has yielded …", then thereafter "you found a
  tendril" / "you found a peace branch". Which plant yields which is
  recorded in `nzd-regions.xlsx` (column "Yield"); the words the game
  shows are in `src/content/ui.js` (`story.keepsakes.things.*`).

**A region's flora arrives in five steps, in this order:** (1) a picture
or symbol of it on the newly discovered region of the Map; (2) a
new-flora reveal dialogue; (3) its shape begins to drop, in the existing
one size and six colours; (4) about **midway through the region**, a
discovery dialogue for its mother tree; (5) its keepsake begins to drop.
Known shapes and keepsakes keep dropping for the rest of the game, but
**the local flora is always the most common in its own region.**

**THE FOUR SILHOUETTES ARE CHOSEN (Kimia, 2026-08-19, T5.3g).** They are
flora **1, 2, 3 and 6** of the eight she drew and traced in July — her
own numbering is kept, so the trail back to the drawings never breaks.
Each is a single Inkscape path, held verbatim in
`src/ui/floraSilhouettes.js`. They are not NAMED yet; that is T6.1, and
the names come from her.

**Size is a canon, not a per-drawing choice** (`src/ui/floraCanon.js`).

- **A flora's size is its HEIGHT** — not its width and not its bulk. How
  tall it stands next to you is what size means for a plant.
- **ONE SIZE: small, 0.28** in the one shared scale (Kimia, 2026-11-15;
  built 2026-12-12). All species share it. It falls between the plip and
  the baluhm, which is what `floraCanon.test.js` guards, rebuilding the
  ladder from `friendCanon.js` and the drawings on every run. The large
  class of 2026-08-19 is retired (history.md).
- **The numbers live in the FRIENDS' scale**, not a private flora one:
  both files count in the same unitless units, whose 1 is the largest
  friend's width. That is the whole point — flora, friends and one day
  objects share the Abode, so they must be true to each other and not
  merely each true to their own family. When the objects are drawn they
  join this same scale rather than starting a third.
- Note which measurement each family's number IS: a friend's canon number
  is its WIDTH (its drawing gives the height), a flora's is its HEIGHT
  (its drawing gives the width). Neither is ever stretched.

**The landmark super-size is SET** (Kimia, 2026-10-09): 300px tall at
Abode scale, `LANDMARK_SCALE` in `floraCanon.js`, deliberately outside
`FLORA_CANON` so a find can never be dealt one. See §9c's canon rule.

**The six colours (Kimia, 2026-12-12).** Soft pastels from green to blue,
made with the friends' formula (saturation 55, lift 40) and held in
`src/ui/floraColours.js`:

| hex | hue |
|---|---|
| `#94e094` | 120 |
| `#94e0b8` | 148 |
| `#94e0d3` | 170 |
| `#94d6e0` | 188 |
| `#94bfe0` | 206 |
| `#94a8e0` | 224 |

They are **not yet named** (Kimia names things). She picked them from three
options on a sheet: soft outline, soft solid and deeper solid. The middle
blues sit near the friends' teal and baby blue, which she saw and accepted.

**ALL SIX COLOURS ARE EQUALLY COMMON (Kimia, 2026-10-08)** — as the four
shapes are. A find's colour is rolled evenly from the six, so every
colour turns up one time in six. Because the deal is made from the save's
seed, **every flora already gathered is re-dealt: some change colour.**
Shapes and sizes do not move (they are separate rolls). Accepted.

**A FLORA IS ONE SOLID SHAPE (Kimia, 2026-12-12).** One flat fill in the
flora's own pastel, no outline and no texture, glowing in the same colour.
The fill is opaque: **no star of the nebula behind may show through a
flora's body.** (Keepsakes are drawn the same way, in their own four
colours.) The textures stay in the library (§8).

**Leaves.** A species may have leaves or not. Leaf shape is **consistent
within** a species and can vary **wildly between** species — with only
four species, this is now a property of the four silhouettes rather than
an axis of variation.

**Fruit.** Tiny shrubs may bear none; larger flora may. Each species has
**exactly one** fruit type, in any rounded or blobby form.

**THE SHAPE IS STORED ON THE DROP; COLOUR IS DEALT (Kimia, 2026-10-09).** A
flora drop records its **shape** (one of the 16, chosen from the shapes of
the regions discovered so far, weighted toward the local one); its size and
colour are still rolled from the save's own seed and the find's completion
id (`src/ui/floraDeal.js`), the same trick that deals a friend its colour.
Storing the shape means a find keeps its species even if an earlier tap is
undone at a region boundary. (Until T5.3l is built the code still deals
the shape too.)

**Two finds of the same shape, size and colour ARE the same flora** and look
identical on purpose: that is what a catalogue means, rather than one
templates for unique plants.

**THE FLORA REACHED THE GAME on 2026-08-21** (T5.3i): the Abode first — the
ground and the doorstep list, with the party's friends going in beside them —
and then the arrival shelf at the top of the habit list and the first-flora
reveal, which took the habit list's held arrival row in with them. `src/ui/Flora.jsx` is the one component every screen showing a flora goes
through, the twin of `Friend.jsx`, and it carries the recipe above verbatim.
**A screen chooses a BASE, not a size**, exactly as §9c requires of the
friends, and the same base serves both families because the two canons speak
one scale: the Abode sizes up from the smallest thing that can stand on it,
which is a plip and not a small flora.

**Axis of variation: colour.** That is the whole list (2026-08-19
— it replaces the earlier "overall size · leaf shape · presence/absence
of fruit · surface texture", which was written when there were 64 shapes
to tell apart). **Not** varied: growth habit, body plan — and glow
colour only in the sense that a flora always glows its own body colour
and never a light applied on top (§3).

#### 9b. Fungi

- **Exactly one species.**
- Three swollen heads on writhing necks from one gooey foot, amber
  (Kimia, 2026-12-12, picked from six on the workbench; it replaced a
  flat mushroom that read as cartoony). Drawn by
  `tools/art-pipeline/fungus.py`.
- Full organic texture, running right out to the edge with no flat band
  inside the outline (Kimia, 2026-12-14); glows.
- (Functions as the Market currency, but visually it is this single
  form.)

#### 9c. Friends

**See §9d (2026-11-15):** the traces are being cleaned of specks, holes
and detached limbs, and the flora now follow the friends' way of
painting. Everything below still stands.

**Shared traits.** Every friend has **eyes** (number varies). Mostly
blobbish silhouettes. **No human faces, no obvious anthropomorphism.**
Recognisable as a **silhouette first, texture second** — always.

**The canonical eye (2026-07-25).** One designed eye is shared by every
friend in the app; only the **number and size** of eyes vary per
individual. The eye is built once as a reusable component and placed on
each body — never redrawn per friend.

Its design (Kimia's pick from five candidates, T5.3a): the **orb** — a
plain glowing eyeball, **no pupil**, with a single small off-centre
catch-light so it reads as wet/alive.

**The eye is always yellow (revised 2026-07-25, T5.3b — reverses the
first "one green eye" call).** A pale-warm core fades through yellow to
an amber rim, set in a **dark ("blackish") socket** — a darkening halo,
not a bright bloom — so the yellow dot pops off the body. This is a
standing rule: **eyes are yellow on every friend, and by rule always a
different colour from the body** (bodies carry their own per-friend
colour, §3). Only size and number vary; the colour and the dark socket
never do. Lives as the reusable `<Eye cx cy r/>` in `src/ui/eye.jsx`
(its two gradients in `<EyeDefs/>`). The four rejected candidates (slit,
ring, crescent, compound) were exploration only.

**One exception: gold friends have pale blue eyes (Kimia, 2026-11-16).**
A yellow eye gets lost on a gold body, which breaks the point of the
rule above (the eye always differs from the body). So a friend wearing
**gold** has the same eye in **pale blue**: same orb, same dark socket,
only the colour changes. Every other friend colour keeps yellow. The
choice is made from the friend's colour (`eyeToneFor` in `eye.jsx`),
so it holds for any species that turns up gold, in the game as well as
on the workbench.

**The chitu has two eyes (Kimia, 2026-11-16; on the workbench's
cleaned chitu; in the game since 2026-12-12).** They sit on its body, on the
light underbelly in its bottom-right quadrant. (Earlier the same day
it had nine, first on the bulbs at the tendril tips and then scattered
on the body; she kept two of the scattered ones, where they were:
the far-left one of the top row and the right-hand one of the middle
row.)

**Production workflow (2026-07-25).** The 10 **category archetypes are
hand-drawn by Kimia** (raster drawing → Inkscape trace → SVG), keeping
friends visibly from the same hand as the flora; texture, eyes and
glow are then assembled in code on the workbench. The remaining
**individuals are derived in code from their category's archetype**,
with every variation approved or rejected by Kimia.

**An individual is a COLOUR (Kimia, 2026-08-17, T5.3e — this replaces the
first list of four axes).** Two friends of a species differ by **body
colour and nothing else**: not size, not texture, not appendages, not eye
count. Ten plips are one drawing in ten pastels. The reasoning is that
the species is the creature you recognise and the colour is the one you
met — vary the silhouette too and a species stops reading as a species.
(Size was already spoken for: T5.3d fixed one size per species and that
holds everywhere. Appendages were dropped as an axis because code cannot
invent a limb on a traced outline — it would take a drawn kit of parts,
and Kimia declined the trade.)

**The ten friend colours (Kimia, 2026-08-17 — chosen, not calculated).**
The palette is a named list of ten, in `src/ui/friendColours.js`:

| # | colour | # | colour |
| - | ------ | - | ------ |
| 1 | gold _(kept)_ | 6 | pale grey |
| 2 | soft lilac | 7 | violet _(kept)_ |
| 3 | pastel peach | 8 | baby blue |
| 4 | baby pink | 9 | magenta _(kept)_ |
| 5 | teal _(kept)_ | 10 | red _(kept)_ |

The first attempt spread a species **evenly around the colour wheel**, and
Kimia rejected it for two reasons that are now standing rules:

- **Blues and greens are mostly the FLORA's.** An even sweep must pass
  through every hue, so it spent four of its ten there. Friends borrowing
  those tones blurs the two families the silhouette test exists to keep
  apart. What survives is one teal, one baby blue, and a pale grey with a
  cool cast.
- **Pastels are a colour the sweep could not reach at all**, because it
  varied only hue. See below.

She kept five of the swept colours (1, 5, 7, 9, 10 as the shelf numbered
them) and named the five pastels that replaced the rest. **Her five keep
their original slot numbers**, so "colour 7" still means what it meant
when she said it.

**Colours repeat across species, necessarily:** ten colours, 55
friendships. Two friends of different species sharing a pastel are not
confusable — they are different drawings at different sizes, and shape is
what says which species. The rule that must never break is that no two
**siblings** share one, and since no roster exceeds ten, none ever do.

**Who wears which is CANON (Kimia, 2026-12-13 — replaces the deal from
the world seed).** Every individual wears one fixed colour, the same in
every game and on every screen. The table (`FRIEND_COLOUR_CANON` in
`src/ui/friendColours.js`) was filled at random once and is now simply
written down. No two siblings share a colour; `friendColours.test.js`
guards that.

**A friend's colour is a hue, a strength, and a LIFT.** Lift is how far
the colour is pulled toward white, and it had to be added (2026-08-17)
the moment real pastels were tried: a pastel is a **light** colour, and a
friend's lightness belongs to Kimia's shading, whose mid tone sits near
55%. A baby pink lives near 86%, so hue and saturation alone returned a
dusty rose — right arithmetic, wrong colour. Lift moves each shade a
**fraction of its remaining distance to white** rather than a flat amount,
which is what keeps it safe: a flat amount would push the top of the ramp
past white, clipping several shades to the same solid tone and flattening
the modelling; a fraction never arrives, so every shade stays distinct and
in order at any lift.

**Everybody is lifted (Kimia, 2026-08-17, choosing between two benches).**
Her five kept colours first stood at lift 0, which left the palette
reading as two weights — five vivid friends beside five pale ones. Shown
both versions side by side, she took the one where **all ten are lifted**,
so the cast reads as one family; the five keep their hues and strengths
untouched. The band is **35–45 and deliberately not uniform**, set per
colour by eye, because a soft lilac and a pastel peach need different
pushes to look like they belong together.

**Where a body colour comes from.** The 24 hand-written pastels in
`src/ui/friendPalettes.js` turned out (T5.3e) to be a single formula
rather than 24 choices: **keep the grey's own lightness, set saturation to
60%, turn the hue.** So a whole ramp can be generated from one tone —
`paletteForTone()` — which is what makes 55 individual palettes possible
without hand-picking 440 hex values, and lift is the third dial it grew.
The hand table stays the source of truth for the three named tints (its
darkest green was deliberately darkened past the formula). The palette
itself lives permanently in **`src/ui/friendColours.js`**, the colour twin
of `friendCanon.js`, guarded by `friendColours.test.js` — which holds both
the line that no two siblings share a colour and the boundary keeping
blues and greens with the flora.

**Pilot: the plip (T5.3b, 2026-07-25; body art rejected
2026-07-26).** The plip was assembled end-to-end first and proved
the recipe every archetype now follows — traced silhouette + tinted §8
texture + the canonical eyes + body-colour glow. The recipe stands, but
Kimia rejected the pilot's body art itself and it was removed from the
app (no plip source files remain); a redone plip joins the T5.3c
ladder pass. Its signature animation, the drift-and-bob (design-notes
§8), was kept and still serves the category.

**Importing a traced archetype (2026-08-10).** Kimia's drawings arrive
as Inkscape traces, and they come in two shapes. A **stacked** trace
paints its darkest shade as the whole figure and layers lighter shades
on top; a **banded** trace paints non-overlapping tonal bands and has
usually **lost its darkest layer** in tracing, leaving holes through the
body. Which one a trace is decides how it is assembled, so every import
starts with the same test: **render it on a magenta ground.** Magenta
showing through the interior means the darkest layer is gone.

A lost layer is **reconstructed**, not redrawn: sample every band, union
them, seal the cracks, keep the exterior rings (this is the step that
fills the holes), drop the crumbs. The result sits behind the bands as
an extra darkest shade and is also the shape the glow aura blurs. Two
things about the seal, learned across nine imports:

- **Its width is per drawing, not a constant.** A seal only closes gaps
  narrower than itself, so a figure whose gaps are enclosed holes seals
  easily, while one whose gaps are **bays opening out to the background**
  needs a far wider seal before the body reads whole.
- **The stop point is where fringe detail welds together.** Filling
  harder always costs filigree eventually; that trade is Kimia's call,
  not the script's. Sealing also closes enclosed background pockets
  (tendril-loop interiors) — flag conspicuous ones rather than deciding.

Layers are kept **verbatim in the source's paint order**, which is not
always light-to-dark; the colour ramps are listed in that same order so
each shade lands on the tone it was drawn in. All the traces share one
grey ramp, so one **grey→pastel table** serves every friend
(`src/ui/friendPalettes.js`).

**Size is set by the character sheet (2026-08-10)** — Kimia's pixel
sheet of the whole cast at their canonical scales, not by the traces'
own canvases, which are only export settings. An archetype's size is
read from the sheet as one figure (the square root of its width × height
there) and applied as a card width through the artwork's own
proportions, so a drawing only ever changes scale, never shape.

**The canon is the RATIO, and it holds everywhere and always (Kimia's
rule, 2026-08-10).** A friend does not have a size; it has a place in one
ordered scale. Absolute values are free to differ — a Guest Book card, an
arrival reveal and a home-screen cameo may each pick whatever base size
suits them — but within any one of them the ten must stand in exactly the
sheet's proportions, forever. A tiny friend never out-sizes a large one
anywhere in the app. Practically: one unitless table of relative scales
in a permanent home, every render site multiplying its own base by that
number, and a test holding the ratios to the sheet. Never a per-screen
size typed in by hand — that is how a cast loses its scale one screen at
a time.

**Built in T5.3d (2026-08-17): the canon lives in `src/ui/friendCanon.js`**
— ten unitless ratios keyed by species, `friendSize(key, base)` to ask for
one, and `friendCanon.test.js` holding every PAIR of friends to the sheet's
proportions (a ratio test, because the rule is about ratios; a per-friend
size test would pass on a cast that had been scaled wrong together). It sits
in `src/ui/` rather than `constants.js` under §11d's boundary — these are
proportions of drawings, consumed only by the code that paints SVG, like the
friend pastels and the texture tints. **The anchor is the largest friend at
1**, so every other number is a fraction of the biggest and a screen's base
size means "how much room the biggest friend gets here". Note the hamdi bulo, top
of the literacy ladder, is fractionally SMALLER than the chitu: on this
ladder sophistication climbs through texture, appendages and silhouette
(below), never through size, and the character sheet is the authority on size.

**Which drawing is which species (Kimia, 2026-08-17):** the ten numbered
archetypes run straight down the literacy ladder — friend 01 is the first
species you meet, the smallest and simplest, and friend 10 the rarest and
most sophisticated. The numbers are workbench-only; the species key is the
durable identity and outlives the shelf.

**How a screen picks its base (Kimia, 2026-08-21, T5.3h).** Size up from the
SMALLEST friend, never down from the biggest: say how big a plip has to be
before its drawing reads, and let the biggest land wherever the canon puts
it. A plip is a seventh of a chitu, so choosing from the big end keeps a
screen's present size and leaves the plip a five-pixel speck — and the plip
is the friend met most often. `friendCanon.js` does the arithmetic
(`baseWhereSmallestIs`) so no screen has to.

**Which screens draw the real archetypes.** The Guest Book does, list and
card, since 2026-08-21 — every friend there is Kimia's drawing at its
canonical size in its canon colour, assembled by `src/ui/Friend.jsx`, which
takes a base and refuses to take a size. The arrival reveal, the cameo, the
Abode's party and the habit list's arrival row still draw the T4.4
placeholder line-art; they follow one at a time, and the last two wait for
the real flora, since a friend standing beside a placeholder plant would
show the shared friend/flora scale wrongly. (Their COLOUR has been the
settled one since 2026-08-17 on every screen — the placeholder line-art
wears the same friend colour too, so only the shape is still standing in.)

**THE CANON HOLDS ON THE WORKBENCH TOO (Kimia, 2026-08-17).** "Everywhere
and always" has no exception for scaffolding. The T5.3e colour shelves were
built at one flat card width for every species, on the argument that a
colour swatch is asking a different question than a size chart and that a
plip drawn a sixth the height of a chitu is too small to judge a pastel on.
Kimia rejected the reasoning outright: a page that shows the cast at the
wrong proportions teaches the wrong proportions, whatever it says it is
asking. If an asset is too small to judge at its canonical share of the
page, the base size for that page goes UP — the ratios never bend. This is
the rule that governs any future shelf, not a note about one that has since
been removed.

**Complexity scales with size.** Larger friends are more visually
complex, but complexity comes from **layered texture, appendages, and
silhouette** — never brighter colour or stronger glow.

**Inspirations.** May loosely evoke Earth animals — arachnids,
crustaceans, hedgehogs, slugs — but must never read as a direct
analogue. Weird, not familiar-in-costume.

**Ten categories** on the literacy ladder (spec §5), each with a
**fixed roster of individuals** — population inversely tied to
literacy, from 10 plips down to a single hamdi bulo:

| Category (low → high literacy) | Individuals |
| ------------------------------ | ----------- |
| plips                       | 10          |
| baluhms                        | 9           |
| krupengks                         | 8           |
| zalas                        | 7           |
| liwi bi-jijis                        | 6           |
| meuhys                       | 5           |
| rassatts                     | 4           |
| woigolps                   | 3           |
| chitus                       | 2           |
| hamdi bulos                          | 1           |
| **Total**                      | **55**      |

The roster is a **cap** (2026-07-24): a category refills only until its
roster is exhausted — 55 friendships is the lifetime maximum (spec §5).

Complexity broadly climbs the ladder. **One shared congratulation
animation for every friend — the plip's drift-and-bob** (Kimia,
2026-10-09; it replaces the plan for ten signature animations,
design-notes §8).

**The silhouette test** (fungi & flora vs. friends): flora radiate from
a still centre; friends have eyes and move. If a form is ambiguous, the
eyes and the bob resolve it.

#### 9d. One recipe for friends and flora

**Decided by Kimia on 2026-11-15, on the workbench. NOT YET IN THE GAME** —
the game still draws §9a's neon outline flora and the uncleaned traces
until plan.md **T5.3p** builds this. Where this section and §9a or §9c
disagree, this section is the newer decision.

**Scope (2026-12-12):** the painted grey interior for FLORA is parked for
v2. In v1 the flora take the new pastels on their flat shapes; the friends
keep their layers.

**Why.** Each family was consistent inside itself and not with the
others, because the bible fixed what things ARE and never how paint goes
on. Friends were soft, shaded and pastel; flora were flat neon outlines.
Her verdict on the first combined shelf: the friends are "a lot closer
to what I want the world to be", and she likes the flora's silhouettes
more and the friends' layered shades more. So the flora move to the
friends' way of painting, and keep their own shapes.

**The recipe, for every friend and every flora:**

1. **A silhouette** — one solid shape with no holes and no loose parts.
2. **A soft grey painting inside it**, sliced into the same seven tones
   (`#494949` … `#d0d0d0`) over the silhouette in `#333333`.
3. **A pastel**, made from those greys by the friends' one formula
   (`friendPalettes.paletteForTone`: a hue, a saturation and a lift).
   Flora are pastels now too; the six neons of §9a are retired with the
   outline. The six flora pastels were chosen on 2026-12-12 (§9a). Hue still keeps
   the families apart: greens and blues stay the flora's.
4. **A glow** in the thing's own colour: the silhouette, blurred, inside
   the drawing. On the workbench both families wear exactly this and no
   more — the friends there drop the extra halo the stylesheet adds in
   the game. The friends' Abode glow returns from black (2026-11-12) to
   their own colour once the flora stop being neon.

No outline and no rim on either family (she chose "no rim").

**Where the grey painting comes from.** This is the part that took four
tries, and the order matters for anyone tempted to shortcut it:

- *Bands cut from the outline* (each one the shape shrunk inward) read
  "like map contours". Rejected.
- *A painting made by code* (thickness disturbed by lumps, blotches and
  veins) was organic but cloudy, without the friends' membranes and
  folds. Passed over.
- **An image generator paints the inside of her silhouette** — chosen.
  She gives it the silhouette as a white shape on black, plus her
  character sheet as the style to copy, with one fixed prompt
  (`tools/art-pipeline/prompt.txt`). A script then stretches the
  painting to her exact outline, slices it into the seven tones with the
  SAME share of each tone on every species, and removes specks.

So the edge is always hers, the tones, colours and glow are always the
code's, and only the interior is the generator's. That is what lets the
world be built across many sessions without the style drifting: a
session can only vary the one thing that is then forced into the same
seven tones in the same proportions. **An AI session is never asked for
colour, edge or glow.**

**Cleaning the friends' traces.** The speckle and the holes came from
tracing, not from her drawings. Three repairs, chosen per friend by eye:

- **Specks and pinholes are removed** from every band.
- **Holes in the body are filled** with a soft patch of the friend's
  overall shape, lightly shaded so it is not flat. The krupengk reads as
  a round dome and the zala as a triangle (her words: "approximately
  circle and triangle shaped").
- **Loose limbs are reattached, never removed.** The chitu's tendrils,
  including the two that carry its eyes, had come away from the body.
  Her rule: "instead of removing the dismembered parts, reattach them
  to the whole." Joining the pieces with short bridges left a
  silhouette she found weird (2026-11-16: "craters", tendrils that
  "don't flow smoothly"), so the outline is now rebuilt **from the
  character sheet**: each tendril is one smooth tapering curve along
  the path it takes on the sheet, **every tendril ends in a bulb**, and
  the round bites in the underside are filled by the underbelly the
  sheet shows there. When a trace and the sheet disagree about an
  outline, the sheet wins. Its **shading follows the krupengk and the
  zala: darker nearer the edge.** A tone may only be as light as its
  distance from the outline allows, so her traced highlights survive
  in the middle and step down toward the rim. Tendrils and bulbs stay
  dark and quiet (the only lights on a friend are its eyes), and a
  tendril that crosses the body shows there only as a faint vein,
  never as a light stripe.

Four of the ten are done and on the workbench (`cleanedFriends.js`):
krupengk, zala, chitu, hamdi bulo. She has approved the first two and
the hamdi bulo ("Good, next friend", 2026-11-16); the chitu she
called good enough for now (2026-11-16), after its outline, shading
and eyes were redone. The originals in `friendNN.jsx` are untouched.

**What the hamdi bulo settled** (2026-11-16). It
was the grainiest trace of the ten, so it was chosen next. After the first speck pass she asked for
more ("Remove more specks") and for one outline: "remove the gaps. i
don't want loose pieces. i want one coherent silhouette." So its specks
are removed more strongly, and the pieces that floated loose (mostly
the little legs under its body) are joined on: the gap beside each is
filled with the body's darkest tone. Thin necks joining the far flecks
were tried and she had them removed, "leaving the RHS silhouette as
the rounded inward curves": those few flecks are left out. The three
bottom tendrils on its left "look correct", so the broken legs at the
bottom right are closed along their length to match them. Two
crevices between those legs still "rise too high", so each is filled
down to where the other leg gaps end, in the darkest shade (the
outline's own tone, nothing painted over it). The open loops of its
tendrils stay open.

**The liwi bi-jiji is the fifth, waiting to be judged** (2026-11-16),
on the shelf beside its original. It was cleaned by what the hamdi bulo
settled: specks removed; the tall dark cavity in the middle of its
mound, where its three eyes floated, filled in the darkest shade (the
krupengk's and zala's repair); the long tendril that had come away
joined back on by a strand as thin as itself. About twenty small
dashes too far from the body to join without twig-like forks are left
out. She called it "close" and asked for the change below.

**Tendrils: shorter, and more alike in length** (Kimia, 2026-11-16, for
the liwi bi-jiji and the chitu): "keep the tendril shapes but make them
shorter, so we pull the whole silhouette into a smaller and tighter
radius. there is currently too much length variance on the tendrils."
So a friend's tendrils keep their curves but are pulled in toward the
body, the long ones most, until they end at a similar reach. Done on
both, not yet judged.

**The chitu's eyes sit on its body** (same day), no longer on its
tendril tips. Nine were first scattered "against the light shade layer
on the bottom right quadrant of the body"; seeing them, she kept only
two, "in the same position they have now". Every tendril still ends in
a bulb. This replaces "one eye on every tendril tip".

**The chitu is parked, not approved** (2026-11-16): after the shorter
tendrils and the two eyes she said it is "still not good enough" and
moved on. It needs another look with her before it goes anywhere.

**The woigolp is the sixth, approved** ("Good, next friend",
2026-11-16). Its specks are removed. **It has no
legs**: with its belly filled and its feet joined on, she found it
"resembles the look and feel of a four-legged animal", and asked to
"remove the legs portion of the creature, create an un-legged bottom
half by removing the feet, and add a third eye to the right". So its
bottom is one smooth rounded line with the belly above it in the
darkest shade, and it has **three eyes**: her two and a third beside
them on the right.

**The rassatt is the seventh, approved** ("rassatt is good",
2026-12-12). It is a fan, blades spreading up from a
point at the bottom, and the trace had lost most of the lower fan:
wide gaps ran up between the blades, the strands meeting at the point
were loose crumbs, and two of its five eyes floated among them. Its
specks are removed and the lower fan is closed in the darkest shade,
from the two outer blades down to the point, so it is one silhouette
with all five eyes on the body. She called it "all good" with one fix:
it read as "a cinched left-hand underside but a bloated right-hand
underside", so the right underside is now the left one mirrored about
the point, and what hung below that line is trimmed off.

**The meuhy is the eighth, approved** ("Good, next friend",
2026-12-12). It needed very little: its loose flecks and pinholes are
removed and nothing else is changed.

**The plip is the ninth, approved** ("Good, next friend", 2026-12-12). The ragged hole in its lower body is filled in
the darkest shade.

**The baluhm needs no cleaning** (2026-12-12): its trace has no specks,
holes or loose parts. She approved it as the game draws it ("Good, next
friend", 2026-12-12).

**All the friends are approved for now** (Kimia, 2026-12-12), the liwi
bi-jiji and the chitu included. This settles the "waiting" and "parked"
notes above. **The cleaned friends are in the game since 2026-12-12**; the
painted flora are not.

**ONE FLORA SIZE: SMALL** (Kimia, 2026-11-15). The large collectible
class is retired: a flora in the Abode is always the small size (0.28 in
the shared scale, §9a). Seen at that size the painted shading reads as
finer and closer to the friends' detail. Built 2026-12-12:

- The collectibles become **16 silhouettes × 6 colours = 96**, not 192.
- A find no longer rolls a size. Flora already gathered as large become
  small.
- **Mother trees are untouched**: they stay super-sized on the Map and
  never stood in the Abode. Keepsake size: 2.5 times a small flora (§9a).

**What refining six friends taught about her eye** (session of
2026-11-16: hamdi bulo, liwi bi-jiji, chitu, woigolp, rassatt). These
are Claude's summary of her feedback in design terms, for any later
asset work. Where a line is inference rather than her words it says so.

*What bothers her:*

- **A broken silhouette.** Every creature is one closed, contiguous
  shape. No floaters (detached fragments), no stray flecks orbiting it.
- **Deep negative space biting into the mass.** Bays and crevices that
  rise too far into the body get filled. The test is relative: a gap
  should be no deeper than its neighbours.
- **Surface noise.** Despeckle hard. The first pass was never enough.
- **Inconsistent repeats.** Like parts should match: the right legs
  closed "to match the left", tendrils brought to a similar length,
  the fan's two undersides "roughly equally cinched". When she calls
  one part correct, that part is the reference for the rest.
- **Sprawl.** She wants a compact envelope: appendages shortened and
  their lengths evened out (low variance), pulling the silhouette into
  a tighter radius.
- **Bridging connectors.** Thin necks added to hold a far fragment on
  read as artefacts. She had them removed, fragment and all.
- **An earthly-animal read.** The woigolp with a filled belly and feet
  "resembles the look and feel of a four-legged animal", so its legs
  went. Anything that makes a friend read as a known creature's body
  plan is a fault (weird > cute).
- **Eyes on appendage tips, and many eyes.** The chitu's nine went
  from the tendril tips to the body, then down to two.

*How she wants things fixed:*

- **Infill in the darkest value**, the silhouette's own base tone, so a
  filled gap reads as recessed shadow, not as new surface.
- **Keep the gesture when resizing.** Shorten a tendril by scaling it
  along its own curve; never crop it or flatten its tip.
- **Eyes sit on the body mass, on a lighter-value patch**, where they
  have contrast. Count and position are free to change per friend.
- **Choose from candidates in place.** She picked the chitu's eyes by
  pointing at positions in a rendered scatter. Laying out options on
  the drawing and letting her keep some works better than asking.

*What she does not mind* (inferred from what she approved without
comment):

- Losing small detail: stray flecks, dust, and the very lightest
  highlight patches all went unremarked.
- Departing from the trace. Coherence of the whole shape outranks
  fidelity to the original drawing: she had legs removed, eyes moved
  and added, and a half-missing fan rebuilt. "Reattach, never remove"
  now holds for real limbs, not for stray fragments or for parts that
  cause a wrong read.
- Clean generated edges where a contour is rebuilt (the woigolp's
  smooth bottom), despite preferring messier edges in general.
- Open loops inside a silhouette (the hamdi bulo's curled tendrils).
- Asymmetry in general. She asks for balance ("roughly equally"), not
  mirror symmetry.

**Still open** (none of these is decided; do not assume):

- The flora's **edges are cleaner than the friends'**, and she prefers
  the friends' "messier, muddier" look. Roughening the flora edges was
  offered and not yet tried.
- Whether curiosities and books are later pulled toward this recipe.
  She has said only that books feel furthest from the world.

**Where it lives.** Scripts, prompt, silhouette pictures and the
paintings: `tools/art-pipeline/` (its README is the how-to). Candidate
artwork: `src/ui/cleanedFriends.js`, `src/ui/paintedFlora.js`,
`src/ui/PaintedFlora.jsx`. The shelf: "friends & flora — one recipe" on
the design workbench.

### 10. Object assets

Objects are less blobbish than living things — the line between made
and grown.

#### 10a. Curiosities

**Origin.** Grown, engineered, or between — never clearly manufactured.
Makers and purpose stay unknown.

**Materials.** Rock and Fungal textures only (§8); avoid leafy, hairy,
fleshy surfaces.

**Form.** Irregular and asymmetrical. May carry spikes, limbs, wheels,
loops, holes, or other protrusions. Intentional-feeling but never
explainable.

**Colour (Kimia, 2026-12-12).** Only the soft pastels of the flora and
keepsakes: no white, and black or dark for the bark logs only. The main
six are in `src/ui/marketColours.js` — green, blue, orange and pink from
those two families, plus a yellow `#e0d194` and a lilac `#b494e0` mixed
the same way. The smokes (one each) and the symbol objects wear them.
The disc is yellow and the three stones pink, orange and blue. The log is
black, its grain in lighter blacks.

**The logs.** Two shapes, straight and curved (Kimia, 2026-12-12). The
curve turns 110° from end to end and the grain bends with it
(`src/ui/bentLog.js`).

**Light.** A curiosity may glow or not by nature; in the Market today
every one glows (Kimia, 2026-12-14), in its own colour at the flora's
level, except the black bark logs and the smoke. The bowl glows its
stone's lilac. Party mode puts the glow out.

**Scale & price.** Wide size range; **price correlates directly with
physical size.** Since 2026-12-12 the buyer chooses each object's size
on a slider, and the price follows it in whole fungi (2026-12-13; the
ranges are in spec.md §5). Keepsakes are the
exception (2026-12-13), and so is the mushroom: each has one canon size.
So do the line drawings but the spiral (2026-12-14): small, at the
cheapest price.

**What the slider changes (Kimia, 2026-12-13).** Usually the size of the
whole drawing. The line drawings (charms, stars, arch, basket) have no
slider; their line is 6 units on a 130 square, scaled down with them. Three
differ. The spiral is a thread that gets longer: more turns, one
thickness, one gap between rings. The specks get more numerous (about 11
to 177), never bigger, in the same patch. The bowl never changes size;
its liquid goes from a small puddle to brimming.

**Sizes are canon, and they live in `src/ui/objectCanon.js`** (T5.3j,
2026-09-01) — the third file in the one sizing scale, beside
`friendCanon.js` and `floraCanon.js`, exactly as `floraCanon.js`
promised. Kimia gives an object's size in pixels read off the Abode and
it is converted once into a ratio of the same 1 (a chitu's width) the
other two families count in, so an object, a plant and a visitor
standing on one ground are true to each other by construction. Nothing
types an object size in by hand; a screen picks one base and every
family answers to it. The first six sizes she set are two columns
(0.058 × 0.348 and 0.232 × 1.739), two oval discs (1.159 × 0.870 and
2.319 × 1.739 — one shape at two sizes), and a smoke and a stone at
1.449 square. **Five of those six are larger than anything alive on
N-Z-D**, which is this line's "wide size range" arriving for real.

**Surface detail is one size across an object family** (Kimia,
2026-09-01: "as with plants, make the texture size of the columns
match"). A bark furrow is as wide on the small column as on the large
one, and a pore is one pore on both discs; the small object simply wears
fewer of them. This is the flora's old fur rule (retired 2026-10-08, §9a) applied to the objects, and it is
won by drawing every object in a frame equal to its own Abode-pixel
size, so one screen scales them all by the same factor.

**Outlines are hand-drawn, never dead straight** (Kimia, 2026-09-01).
Read carefully, because it sits next to a NEVER in §2: she means
**organic wobble, not sketchiness** — an edge that is irregular and
slightly uneven, with nothing ruler-straight or machine-perfect about
it, but no visible pencil stroke and no sketched look. The shapes are
built in `src/ui/handDrawn.js`, which pushes points off the perfect
outline and then runs a spline through them, so what is drawn is always
a curve. §2's ban on a hand-sketched world is intact; §4's "few straight
lines" is what this serves. **Corners curve** rather than meeting sharp.

**The four families drawn** (T5.3j, 2026-09-01 and 2026-09-02): the
columns are **black, their grain in lighter blacks** (2026-12-12; meant to
be seen on the nebula) and wear the bark surface turned 90° so its grain
falls vertical; the discs are **soft yellow** (2026-12-12) and wear the pores as sunken pits (§8); the three stones are
three different lumps at one size, one **pink**, one **orange** and one
**blue** (2026-12-12); and the
smoke is baby pink and see-through. **None of them glows** — this line's
"may glow or not" has been answered "not" every time it has been asked,
because a made thing that lights itself reads as alive.

**One object has no outline at all, and it is the exception that proves
§4** (Kimia, 2026-09-02). Asked what the smoke's edge should do she chose
"a soft cloudy puff": no drawn edge anywhere, fading out into nothing at
its rim. A wobbled blob is still what decides where the puff is — where it
bulges and where it draws in — but the drawing is then blurred away to
nothing and thinned unevenly, so no line is ever visible. It is also the
only thing in the app allowed to spill past its own footprint; every
texture in §8 is clipped to the shape wearing it, and clipping the smoke
would give it the crisp edge it is defined by not having.

**Its surface is not a texture but an amount of itself** (Kimia,
2026-09-02): "just vary the level of transparency across the smoke like
how real smoke would be". Shown a first version she called it too busy —
"it should feel a bit more like a blob of SPRAY PAINT… the centre fill
just needs to be simplified" — and the fix was not to weaken the noise
(which would have cost the torn rim she liked) but to fill it in towards
the middle, so the unevenness now shows only where the puff is already
fading. Offered a flat centre and one that slopes gently away, **she
chose the flat centre**: a spray-paint blob is even in the middle.

**A family can be one shape at several sizes OR several shapes at one
size.** The discs are the first (both 4:3, so the large is the small
enlarged); the three stones are the second (one size, three sets of
lobes). The stones are therefore three objects sharing a single entry in
`objectCanon.js`, which keeps that file exactly what it claims to be: the
sizes Kimia gave, once each, in her own numbers.

**Purpose.** Never obvious — invites curiosity, not explanation.

**Pool — 48 objects**, revealed gradually: **3 objects enter the
Market's rotation pool with each of the 16 Map regions** (16 × 3 = 48 —
one at each price tier; corrected from 64 on 2026-10-09, when Kimia
confirmed the code's 3 per region over this section's old 4 —
spec §5's pool-grows-with-the-Map rule), so the Market expands over the
years without ever being complete too early.

**Which objects (Kimia, 2026-12-13), keepsakes counted.** 34 exist: two
logs, one disc, three stones, six smokes, six charm symbols and the
sixteen keepsakes. Chosen, drawn and on the stall since 2026-12-13, 11: a many-pointed star, a
four-pointed star, a crystal cluster, a second cluster in another colour,
an arch, a triangle, a basket, a spiral, a liquid in a vessel, a fungus
and a cluster of round specks. The stars are picked: the books' nine-point
one, and a tall, narrow four-point one. The crystal cluster is picked
too: the books' shape, one in orange and one in blue, grained, with no
dark lines between its faces. Also picked: the arch and
basket (line drawings), the triangle (grained, its base coming forward to
a point), a rough stone bowl of pink liquid, round specks that are only
tiny glowing dust (mostly yellow, some orange and pink) and, as the
fungus, the wallet's own fungus drawing (§9b) in orange. Solid ones have
a slight wobble. The fungus glows; the crystals, triangle and vessel have no
halo round them (it read as an outline, and cartoony). **The rest are unknown and undefined** on
purpose. (She called them five; 48 less 45 leaves three — to be
confirmed.)

#### 10b. Publications

**Types.** Magazines · novels · dictionaries.

**Count.** Eighteen artworks (six per type) × six colours × three heights.
Type governs **drop rarity** (spec §5), not count. A book wears one look for
ever, picked from its own id, so nothing about it is stored. The look count
is **independent of the reading pool** (Kimia 2026-10-08): the texts inside
are a separate pool of 126 (spec §5 Stream 2), not one per cover.

**Form, colour and light** are set out under "The C1 look" below (the
"books update", built 2026-12-12). No resting glow. The same front cover arrives in
the drop popups: small on the arrival shelf, large on the first-time reveal
(`src/ui/BookFigure.jsx`). Drawn in `src/ui/bookArt.jsx`, artwork in
`src/ui/bookDesigns.jsx`.

**Pictures inside (Kimia, 2026-10-12, T5.3o).** What an open book shows
is drawn in the market charms' own style: line only, one pen weight
(6px), the market's gentle wobble, no fill, no glow, and only the six
charm colours, each picture at a fixed 130px. Charms and rail symbols
keep their own colours; the rest are spread across the six by eye.
Traced shapes (flora, keepsakes, the plip and baluhm bodies) are
outlined, never filled. `src/ui/readingPictures.jsx`.

**Two canonical assets per publication:**

1. **Spine view** — for the Bookcase shelf.
2. **Front cover view** — for reveals and the shelf's face-out state.

**The reading pages are a separate pool, not a cover asset** (Kimia
2026-10-08): 126 texts, each with its pictures where its stage has them.
Early-stage pictures look like children's drawings — simplified
versions of in-game objects, evenly simplified, a stylistic choice only.
All of it is Kimia-made, never AI-generated (the standing content rule,
CLAUDE.md). The cover is not canonically tied to the text inside.

##### The C1 look (the "books update", built 2026-12-12)

**C1 reading material (Kimia, 2026-12-12),** in line with the cleaner lines
of the habit sections. Reference sheet (a sample shelf):
`design/reading-material-c1.svg`. The bookcase is three plain shelf lines,
no box.

**Shape and spine thickness tell the three types apart.** Cover and spine
art cannot be relied on for that.

| Type | Spine width | Spine | Front cover | Art leans towards |
|---|---|---|---|---|
| Magazine | 8 | square corners, staples | square corners, one fold, staples | panelled content |
| Novel | 15 | corner radius 3, one fold | corner radius 5, one fold | whimsy |
| Dictionary | 27 | corner radius 10, double lines | square corners, double fold | extra double lines |

- **Folds and lines:** a cover's fold is 8 units in from the left (a
  dictionary's second at 13); a magazine or novel spine's fold is 10 up from
  the foot (magazines show staples instead). Staples sit 18 in from top and
  foot.
- **Heights:** 92, 104 or 112, open to every type, so height says nothing
  about type. Cover width is 0.66 of height.
- **Colour:** the six charm colours (`src/tokens.css`), any type any colour.
  Body at 14% fill with a 1.5 edge in the full colour; art is solid.
- **Glow:** none at rest (the lifting cover glows, see "Reading"). Publications lose their glow everywhere, drop popups
  included (Kimia, 2026-12-12).
- **Rejected:** ribbons, a folded paper corner, thumb notches ("cratering")
  on dictionaries.

**Artwork set (Kimia, 2026-12-12) — built.** Eighteen
designs, each a cover with its matching spine; the seed picks one and the
publication keeps it, face-out or spine-out. Reference sheet:
`design/reading-material-artwork.svg`. Its colours are only for show, and
it is drawn at one illustrative height; colour and height are picked
separately.

| Set | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| M, panels | headline, two panels, text | headline, three columns | split-square triangles | wave panel, text | quarter-circle tiles | half-circle over three down triangles |
| N, whimsy | dunes, sun, star | ringed planet (straight ring) | arch window | peaks, sun, stars | one bold S curve | nested arches, triangle |
| D, lines and emblems | ring, three dots | triangle with dot | double arch | extra double lines (4 cover, 3 spine) | yin-yang wave, two dots | triangle up, triangle down |

- **Curves finish cleanly:** a line that reaches a frame or fold runs right
  into it, with no gap or near-miss.
- **No mixing:** a magazine only ever gets an M design, a novel an N, a
  dictionary a D (Kimia, 2026-12-12). This replaces "any type may carry any
  design" above; colour and height stay open to every type.
- **Reading (Kimia, 2026-12-12, option C of five played):** no eye. On a
  face-out cover, pointing at the right 30% lifts the cover a crack to show
  pages, with a glow in the book's colour thrown to its right, and a click there reads; a click on the left 70% turns the book
  back to its spine. Either turn is animated: the new side swings out from
  the middle in under a fifth of a second.

### 11. Environment assets

#### 11a. Sky

**Shared night sky** (default, everywhere): near-black; very subtle
brightness variation; **white stars only**, from tiny specks to
occasional bright gems; twinkling rare and unsynchronised. A realistic,
beautiful night sky that never competes with the POP. This is the
**pure-CSS star layer** of the M5 layout pass (design-notes §13c) — one
shared treatment across the whole app, not a separate image asset.

**Abode exception (2026-07-24):** the Abode gets a **separate** sky
asset — realistic clouds and nebulae, same composition every time, in
**four interchangeable colour palettes.**

#### 11b. Terrain

Rocky · cratered · gravelly — drawn from the Rock and Ground textures
(§8). Feels halfway between a dry gravel plain and the Moon's surface.
One asset, used in three places: the startup planet, the Abode ground,
and the Bookcase backdrop. (The startup planet keeps its §12f
charm-colour glow — the terrain gives it surface, not colour.)

#### 11c. Map

The discovered planet, revealed **region by region** as the expedition
grows (sized for ~5 years). **16 regions** total at full discovery —
one per landmark flora (§9a). Each region:

- carries **one permanent landmark-flora marker** — exactly one,
  enforced (§9a, spec §5);
- **adds 3 curiosities to the Market pool** when unlocked (§10a).

Region boundaries and reveal order are set with the content work
(T6.1).

**Two levels (Kimia, 2026-12-14).** The holistic (zoomed-out) map is the
landing page; its design is parked and it keeps the placeholder. Each
region opens its own page with its own rectangular map, filling the
standard 1000 x 600 frame and never shrinking.

**Region maps.** Kimia hand-draws each one and the code redraws it. This
replaces the earlier note that the map may read hand-drawn.

- The reading material's look (§10, "The C1 look"): faint fill, crisp
  edge, solid details, stylised clean lines. Seas, rivers and the like are
  always clean and sharp.
- **Colours:** the six charm colours, plus a seventh neutral off-white
  whose faint and filled tints are made like the other six, so it reads as
  one family. Where the lore names another colour, use the nearest of
  these (silver is the neutral). The lore's words do not change.
- **Clickable things:** the mother tree and major features (cliffs,
  geysers, lakes and so on) open a popup. It holds Kimia's organic drawing
  with a name or description; some have only a description. Organic
  drawings live in the popups, so the maps stay clean.

### 12. Production count layer

A checklist view for the M5 design pass. Every quantity is fixed;
boundaries and content-pool assignments (which flora are landmarks,
region order) are detailed with T6.1.

**The flora line changed on 2026-08-19** and is worth reading twice: the
64 flora are **four drawings**, not sixty-four. Counting drawings rather
than flora is what makes the family buildable at all — see §9a.

| Family              | Count | Assets per unit                                        |
| ------------------- | ----- | ------------------------------------------------------ |
| Flora — silhouettes | 16    | 4 drawn, 12 new; one drawing each; 96 collectibles = 16 × 6 colours  |
| Flora — colours     | 6     | six soft pastels, green to blue; one solid shape, no outline (painted interiors parked for v2, §9d) |
| Flora — paintings   | 16    | one grey interior per silhouette (§9d); 2 made, 14 to go |
| Flora — landmark    | 16    | each species' one mother tree, super-sized; body + Map marker |
| Flora — keepsake    | 16    | one variety per region; its own drop, extra to the flora finds |
| Fungi               | 1     | single form                                            |
| Friend categories   | 10    | one shared drift-and-bob, no per-category animation    |
| Friend individuals  | 55    | body each (10 → 1 down the ladder)                     |
| Friend cleaning     | 10    | one cleaned trace per category (§9d); 9 made; the baluhm needs none  |
| Curiosities         | 48    | body (3 per region × 16)                               |
| Publications        | 30    | spine + cover (10 per type); reading pages are a separate pool of 126 texts |
| Sky                 | 1     | Abode sky × 4 palettes (shared night sky is CSS, §11a) |
| Terrain             | 1     | serves 3 screens                                       |
| Map regions         | 16    | region art + 1 landmark marker each                    |
