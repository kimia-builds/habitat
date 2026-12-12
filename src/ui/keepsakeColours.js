/*
 * keepsakeColours.js — the four colours a keepsake may wear (T5.3l)
 * =============================================================================
 * Kimia's pick, 2026-12-12, from three sets on the workbench: peach, coral,
 * rose pink and orchid pink. They are pastels made exactly as the flora's are
 * (floraColours.js: saturation 55, lift 40, lightness 55), at hues 24, 4, 344
 * and 320. They replace the four brights of 2026-10-09. A keepsake is dealt
 * one of these at random and is drawn by the flora's own recipe: one solid
 * shape, glowing in its own colour.
 *
 * Reds, pinks and oranges are the keepsakes' own, apart from the flora's greens
 * and blues. Not yet NAMED — Kimia names things — so each is known by its hex.
 * =========================================================================== */

const HEXES = ['#e0b394', '#e09994', '#e094a8', '#e094c7']

export const KEEPSAKE_COLOURS = HEXES.map((hex) => ({ id: hex.slice(1), hex }))
