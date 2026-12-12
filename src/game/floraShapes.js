// Which SHAPE a flora find is — pure logic, no React, no storage.
//
// Each of the 16 Map regions has one native flora (spec §5,
// world-building.md's table). A find's shape follows the region it was
// found in:
//   - a NEW find stores its shape on the drop: usually the local flora,
//     sometimes one from a region already discovered (Kimia, 2026-10-09);
//   - an OLDER find has no stored shape and takes the local flora of the
//     region it was found in (Kimia, 2026-12-12).

import { FLORA_LOCAL_SHARE } from './constants.js'
import { randomUnit } from './drops.js'
import { regionForStep } from './map.js'

// One key per region, in discovery order. The keys name the drawings in
// ui/floraSilhouettes.js and ui/newFloraSilhouettes.js.
export const REGION_FLORA_SHAPES = [
  'n10', // sahara — unif
  '6', // ari — gaba
  'n01', // lerato — simeen
  '3', // sogol — toom
  'n04', // kian — jembesh
  'n06', // ida — siki
  'n11', // sufi — honima
  '2', // cyrus — bumyaab
  'n07', // shiva — zecht
  'n03', // oratile — pataya
  'n08', // chaymae — budir
  'n05', // hamid — hayunti
  '1', // parnian — duripila
  'n09', // marie-simone — gubl
  'n02', // tadiwa — dalat
  'n12', // lily — kiyajong-ha
]

// The shape a new find at this expedition step stores. Seeded like every
// other roll, so undoing and redoing a tap gives the same flora back.
export function floraShapeForNewFind(stepIndex, worldSeed) {
  const region = regionForStep(stepIndex)
  const local = REGION_FLORA_SHAPES[region]
  if (region === 0) return local
  if (randomUnit(`${worldSeed}|flora-local|${stepIndex}`) < FLORA_LOCAL_SHARE) {
    return local
  }
  const roll = randomUnit(`${worldSeed}|flora-visitor|${stepIndex}`)
  return REGION_FLORA_SHAPES[Math.floor(roll * region)]
}

// The shape of a find already in the history. `stepIndex` is the
// completion's position in the history, the same count the Map uses.
export function floraShapeOf(drop, stepIndex) {
  return drop.shape ?? REGION_FLORA_SHAPES[regionForStep(stepIndex)]
}
