// Mother trees and keepsakes (T5.3l, spec §5 Stream 1) — pure logic, no
// React, no storage.
//
// A region's flora arrives in steps: the new plant is announced, then about
// midway its mother tree is found, and from then on that tree's keepsake
// can drop. All three are stored on the completion that brought them, like
// every other drop, so undoing that completion takes them back:
//
//   { kind: 'newFlora', region }    { kind: 'motherTree', region }
//   { kind: 'keepsake', region }
//
// `region` is the Map region, 0–15, which names the flora and its keepsake.

import {
  FLORA_LOCAL_SHARE,
  KEEPSAKE_WINDOW_STEPS,
  MAP_REGION_STEPS,
  MOTHER_TREE_STEPS_IN,
} from './constants.js'
import { randomUnit } from './drops.js'
import { regionForStep } from './map.js'

// The regions this history already holds a drop of this kind for.
export function regionsWith(completions, kind) {
  const regions = new Set()
  for (const completion of completions) {
    for (const drop of completion.drops) {
      if (drop.kind === kind) regions.add(drop.region)
    }
  }
  return regions
}

// What this completion discovers, or null. At most ONE per completion:
// the plant of the region we are in if it has not been announced, else the
// earliest mother tree we have walked past and not yet met. So a save that
// was already past some midpoints meets those trees one completion at a
// time, in region order (Kimia, 2026-12-12).
export function discoveryForStep(existing, stepIndex) {
  const region = regionForStep(stepIndex)
  if (!regionsWith(existing, 'newFlora').has(region)) {
    return { kind: 'newFlora', region }
  }
  const found = regionsWith(existing, 'motherTree')
  for (let r = 0; r <= region; r++) {
    const midpoint = r * MAP_REGION_STEPS + MOTHER_TREE_STEPS_IN
    if (stepIndex >= midpoint && !found.has(r)) {
      return { kind: 'motherTree', region: r }
    }
  }
  return null
}

// The keepsake this step drops, or null. Only from mother trees already
// found before this completion; the local one is the most common. Seeded,
// so redoing an undone tap gives the same answer.
export function keepsakeForStep(existing, stepIndex, worldSeed) {
  const window = Math.floor(stepIndex / KEEPSAKE_WINDOW_STEPS)
  const target =
    window * KEEPSAKE_WINDOW_STEPS +
    Math.floor(
      randomUnit(`${worldSeed}|keepsake|${window}`) * KEEPSAKE_WINDOW_STEPS,
    )
  if (stepIndex !== target) return null
  const found = [...regionsWith(existing, 'motherTree')].sort((a, b) => a - b)
  if (found.length === 0) return null
  const local = regionForStep(stepIndex)
  let pool = found.filter((r) => r !== local)
  if (
    found.includes(local) &&
    (pool.length === 0 ||
      randomUnit(`${worldSeed}|keepsake-local|${stepIndex}`) <
        FLORA_LOCAL_SHARE)
  ) {
    return { kind: 'keepsake', region: local }
  }
  const roll = randomUnit(`${worldSeed}|keepsake-visitor|${stepIndex}`)
  return { kind: 'keepsake', region: pool[Math.floor(roll * pool.length)] }
}
