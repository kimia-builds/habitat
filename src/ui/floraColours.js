/*
 * floraColours.js — the flora palette (design-bible §9a)
 * =============================================================================
 * THE SIX COLOURS OF N-Z-D'S FLORA (Kimia, 2026-12-12, T5.3p). Six soft
 * pastels running from green to blue, and a colour is the WHOLE drawing: one
 * solid shape, no outline (16 silhouettes × 6 colours = 96 collectible flora).
 * They replace the six neons of 2026-10-08.
 *
 * CHOSEN BY EYE, from a sheet of three options. Each was made with the
 * friends' own formula (friendPalettes.toneAtLightness: hues 120, 148, 170,
 * 188, 206 and 224, saturation 55, lift 40, lightness 55) and is written down
 * as the finished hex. They are not yet NAMED — Kimia names things — so each
 * is known by its hex until she does.
 *
 * A FLORA GLOWS ITS OWN BODY COLOUR (design-bible §3), so each hex below is
 * both the body and the light it throws — there is no separate glow colour to
 * keep in step.
 *
 * WHY THESE LIVE HERE AND NOT IN tokens.css (§11d): the tokens file holds the
 * colours the STYLESHEET wears. These are paints for artwork, read only by the
 * JavaScript that draws it — the same call friendColours.js, friendPalettes.js,
 * sky.jsx and textures.jsx all got.
 *
 * KEEPING THE TWO FAMILIES APART. Greens and blues are the flora's by rule
 * (friendColours.js): the friend palette keeps only one teal and one baby
 * blue, which do sit near the flora's middle blues.
 * =========================================================================== */

const HEXES = ['#94e094', '#94e0b8', '#94e0d3', '#94d6e0', '#94bfe0', '#94a8e0']

export const FLORA_COLOURS = HEXES.map((hex) => ({ id: hex.slice(1), hex }))

// PARTY MODE'S CHARCOAL (Kimia, 2026-11-15; design-notes §12e). Every flora
// goes this one grey while friends visit — the middle of the 6%–22% lightness
// band she chose. The seven-tone version of that band waits for the painted
// flora (plan p6v2).
export const FLORA_PARTY_DARK = '#242424'
