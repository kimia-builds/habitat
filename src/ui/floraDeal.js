/*
 * floraDeal.js — what a flora find looks like (T5.3i, Kimia 2026-08-21)
 * =============================================================================
 * The SHAPE is not dealt here any more (2026-12-12): it follows the Map
 * region the find was made in (game/floraShapes.js), and the caller passes
 * it in. SIZE and FILL are still dealt from the save's seed, so the answer
 * for one find is the same for ever and nothing about them is written into
 * the save. A fill is one of six plain colours since T5.3k.
 *
 * ONE SIZE (Kimia, 2026-11-15; built 2026-12-12). Every find is small, so a
 * catalogue entry is a shape and a fill (16 × 6). The deal still answers with a
 * `sizeClass`, which is what the drawing asks the canon about.
 *
 * WHY THIS FILE IS IN src/ui/ AND NOT src/game/. Shape, size and fill are all
 * LOOKS: no rule in the game reads them, nothing is scored or unlocked by them.
 * That puts them under the §11d boundary with floraColours.js and
 * friendColours.js — artwork values live beside the artwork — and it is the same
 * call friendColours.js got for dealing a friend's colour from the same seed.
 * =========================================================================== */

import { randomUnit } from '../game/drops.js'
import { FLORA_SIZE_CLASSES } from './floraCanon.js'
import { FLORA_FILLS } from './floraFills.js'
import { FLORA_SILHOUETTES } from './floraSilhouettes.js'
import { NEW_FLORA_SILHOUETTES } from './newFloraSilhouettes.js'

const SILHOUETTES = [...FLORA_SILHOUETTES, ...NEW_FLORA_SILHOUETTES]

// The size classes a FIND may be dealt: the collectible ones, and only those.
// Landmarks are a separate class (design-bible §9a) — giant, one per Map region.
// The test beside this file pins the dealt classes to exactly small, so a
// landmark that ever joined the canon would fail loudly instead of the deal
// quietly handing out giants nobody can carry.
const DEALT_SIZE_CLASSES = FLORA_SIZE_CLASSES

// One of `list`, chosen evenly, from a number 0 ≤ r < 1.
function pick(list, roll) {
  return list[Math.min(list.length - 1, Math.floor(roll * list.length))]
}

/**
 * Which flora this find is. Same find, same save → the same answer for ever.
 *
 * `completionId` the completion that dropped the find — how flora are keyed
 *                everywhere else in the game (game/flora.js)
 * `worldSeed`    this save's seed
 * * `shape`        the drawing's key, from game/floraShapes.js
 *
 * Returns the three things the drawing needs, as the objects themselves rather
 * than keys to look up: `{ silhouette, sizeClass, fill }`.
 */
export function floraIdentity(completionId, worldSeed, shape) {
  if (typeof completionId !== 'string' || completionId === '') {
    throw new Error(
      'floraIdentity needs the id of the completion that dropped the find.',
    )
  }
  if (typeof worldSeed !== 'string' || worldSeed === '') {
    throw new Error("floraIdentity needs this save's world seed.")
  }
  const silhouette = SILHOUETTES.find((s) => s.key === shape)
  if (!silhouette) {
    throw new Error(`floraIdentity needs the find's shape — got "${shape}".`)
  }
  // Separate rolls off three descriptive seed strings, the drops.js
  // idiom — so shape, size and fill vary independently instead of marching in
  // step the way three slices of one number would.
  return {
    silhouette,
    sizeClass: pick(
      DEALT_SIZE_CLASSES,
      randomUnit(`${worldSeed}|flora-size|${completionId}`),
    ),
    fill: pick(
      FLORA_FILLS,
      randomUnit(`${worldSeed}|flora-fill|${completionId}`),
    ),
  }
}

// The catalogue number of a dealt flora — "shape 3 in 00ffff", the pair that
// says which FILL a flora wears. Size is not part of it, because size is not
// part of what a fill is.
export function floraFillKey({ silhouette, fill }) {
  return `${silhouette.key}|${fill.id}`
}
