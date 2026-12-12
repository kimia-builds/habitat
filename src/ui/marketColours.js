/*
 * marketColours.js — the six main colours of the Market (Kimia, 2026-12-12)
 * =============================================================================
 * Everything that decorates the Abode wears the flora's and keepsakes' soft
 * pastels. These six are the main set, worn by the smokes (one each) and by
 * the six symbol objects:
 *
 *   green, blue      — two of the flora's pastels (floraColours.js)
 *   orange, pink     — two of the keepsakes' pastels (keepsakeColours.js)
 *   yellow, purple   — neither family has them, so these two were mixed by the
 *                      same recipe (saturation 55, lift 40, lightness 55) at
 *                      hues 48 and 265, and accepted into the palette by Kimia
 *
 * Paints for artwork only, so they live beside the drawings (§11d), not in
 * tokens.css. The habit charms themselves keep their own brighter colours.
 * =========================================================================== */

export const MARKET_COLOURS = {
  green: '#94e094',
  blue: '#94bfe0',
  purple: '#b494e0',
  yellow: '#e0d194',
  orange: '#e0b394',
  pink: '#e094a8',
}
