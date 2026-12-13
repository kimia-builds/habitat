/*
 * friendColours.js — which colour each individual friend wears (T5.3e)
 * =============================================================================
 * PERMANENT, like friendCanon.js and for the same reason: it outlives the
 * workbench. friendCanon.js says how BIG a friend is against the others; this
 * says what COLOUR it is against its siblings. Together they are the whole of
 * what code decides about a friend's looks — the drawing itself is Kimia's.
 *
 * KIMIA'S CALL (2026-08-17, T5.3e): individuals of a species differ by BODY
 * COLOUR AND NOTHING ELSE. Not size (T5.3d fixed one size per species and it
 * holds everywhere), not texture, not eye count. Ten plips are one drawing
 * in ten pastels. The species is the creature you recognise; the colour is the
 * one you met. design-bible §9c is written to match.
 *
 * THE PALETTE IS CHOSEN, NOT CALCULATED (revised 2026-08-17, after Kimia saw
 * the first ten). The first cut spread a species evenly around the colour
 * wheel, which is tidy arithmetic and the wrong answer twice over:
 *
 *   - An even sweep must pass through every hue, so it spent four of its ten
 *     on blues and greens. Those tones belong to the FLORA (Kimia's call) —
 *     friends borrowing them blurs the two families the silhouette test is
 *     meant to keep apart (design-bible §9c).
 *   - It could only ever reach one STRENGTH of colour, because saturation was
 *     fixed. Every friend came out equally vivid, and "a pastel" was not in
 *     the vocabulary at all — no baby pink, no pale grey, nothing soft.
 *
 * So the ten are named, and each is a hue AND a saturation. Kimia kept five
 * from the swept set (the gold, teal, violet, magenta and red — numbers 1, 5,
 * 7, 9 and 10 as the shelf showed them) and named five pastels to replace the
 * rest. Her five keep their original slot numbers so that "colour 7" still
 * means what it meant when she said it.
 *
 * COLOURS REPEAT ACROSS SPECIES, deliberately. There are ten colours and 55
 * friendships, so they must. Two friends of DIFFERENT species sharing a pastel
 * are never confusable anyway: they are different drawings at different sizes,
 * and shape is what says which species. Colour only ever has to answer "which
 * one of these" — so the rule it must never break is that no two SIBLINGS
 * share one, and that is what friendColours.test.js guards.
 *
 * WHICH FRIEND GETS WHICH COLOUR IS CANON (Kimia, 2026-12-13, replacing the
 * deal from the world seed). Every individual wears one fixed colour, the same
 * in every game: FRIEND_COLOUR_CANON below. The table was filled at random,
 * once, and is now simply written down; edit a name in it to repaint a friend.
 *
 * NO SIBLING EVER REPEATS: a species' row names each colour at most once, and
 * friendColours.test.js guards it.
 * =========================================================================== */

/*
 * THE TEN FRIEND COLOURS, in shelf order.
 *
 * `hue` is degrees round the colour wheel, `saturation` is how strong the
 * colour is, and `lift` is how far it is pulled toward white — 0 leaves the
 * drawing's own brightness alone, and the higher it goes the paler the friend.
 *
 * LIFT IS WHAT MAKES A PASTEL, and it had to be added (2026-08-17) once the
 * named colours were tried: a pastel is a LIGHT colour, and the lightness of a
 * friend comes from Kimia's shading, whose mid tone sits near 55%. A baby pink
 * lives near 86%, so hue and saturation alone returned a dusty rose — right
 * arithmetic, wrong colour. Lift moves each shade a FRACTION of its remaining
 * distance to white, which pales the body without ever clipping, so the
 * modelling Kimia drew survives intact (the maths is in friendPalettes.js).
 *
 * EVERYBODY IS LIFTED (Kimia, 2026-08-17 — the last of three passes). The five
 * she kept first stood at lift 0, which left the palette reading as two
 * weights: five vivid friends and five pale ones. Shown both versions side by
 * side on the workbench, she took the one where her five are lifted too, so
 * the ten read as one family. Their hues and strengths are untouched — only
 * the lift moved.
 *
 * The band is 35 to 45, and it is deliberately NOT uniform: a soft lilac and a
 * pastel peach do not need the same push to look like they belong together, so
 * each was set by eye.
 *
 * WHY SO FEW BLUES AND GREENS (Kimia, 2026-08-17): those tones are mostly
 * reserved for the flora palette. What survives is one teal, one baby blue and
 * a pale grey with a cool cast — enough for variety, not enough to muddle a
 * friend with a plant.
 */
export const FRIEND_COLOURS = [
  { name: 'gold', hue: 40, saturation: 60, lift: 40 },
  { name: 'soft lilac', hue: 285, saturation: 35, lift: 35 },
  { name: 'pastel peach', hue: 26, saturation: 55, lift: 45 },
  { name: 'baby pink', hue: 350, saturation: 50, lift: 45 },
  { name: 'teal', hue: 184, saturation: 60, lift: 40 },
  { name: 'pale grey', hue: 225, saturation: 8, lift: 35 },
  { name: 'violet', hue: 256, saturation: 60, lift: 40 },
  { name: 'baby blue', hue: 202, saturation: 45, lift: 40 },
  { name: 'magenta', hue: 328, saturation: 60, lift: 40 },
  { name: 'red', hue: 4, saturation: 60, lift: 40 },
]

/*
 * THE CANON: each species' colours in arrival order, so the first name in a
 * row is individual 1.
 */
export const FRIEND_COLOUR_CANON = {
  plip: [
    'pastel peach',
    'teal',
    'red',
    'gold',
    'pale grey',
    'baby pink',
    'magenta',
    'soft lilac',
    'violet',
    'baby blue',
  ],
  baluhm: [
    'red',
    'pastel peach',
    'magenta',
    'teal',
    'pale grey',
    'baby pink',
    'soft lilac',
    'violet',
    'baby blue',
  ],
  krupengk: [
    'pastel peach',
    'baby blue',
    'gold',
    'pale grey',
    'teal',
    'soft lilac',
    'baby pink',
    'violet',
  ],
  zala: [
    'pastel peach',
    'soft lilac',
    'baby pink',
    'baby blue',
    'pale grey',
    'gold',
    'magenta',
  ],
  'liwi-bi-jiji': [
    'pale grey',
    'baby pink',
    'violet',
    'gold',
    'red',
    'magenta',
  ],
  meuhy: ['gold', 'magenta', 'violet', 'pastel peach', 'baby blue'],
  rassatt: ['soft lilac', 'baby blue', 'magenta', 'violet'],
  woigolp: ['violet', 'baby pink', 'pale grey'],
  chitu: ['magenta', 'red'],
  'hamdi-bulo': ['gold'],
}

const BY_NAME = Object.fromEntries(FRIEND_COLOURS.map((c) => [c.name, c]))

/**
 * The colour this individual wears — `{ name, hue, saturation, lift }`.
 *
 * `key`        the species key ('plip', 'baluhm', …)
 * `individual` which one of that species, 1-based — the same numbering the
 *              game uses (src/game/friends.js: individual = arrival order)
 *
 * An unknown species, or an individual past the roster, would be a bug
 * elsewhere; it still gets a colour rather than crashing the drawing.
 */
export function individualColour(key, individual) {
  const row = FRIEND_COLOUR_CANON[key]
  if (!row) return FRIEND_COLOURS[0]
  const slot = individual - 1
  return BY_NAME[row[((slot % row.length) + row.length) % row.length]]
}
