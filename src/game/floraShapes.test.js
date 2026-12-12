import { describe, expect, it } from 'vitest'
import { FLORA_SILHOUETTES } from '../ui/floraSilhouettes.js'
import { NEW_FLORA_SILHOUETTES } from '../ui/newFloraSilhouettes.js'
import { MAP_REGION_STEPS } from './constants.js'
import {
  REGION_FLORA_SHAPES,
  floraShapeForNewFind,
  floraShapeOf,
} from './floraShapes.js'

describe('which shape a flora find is', () => {
  it('gives each of the sixteen regions its own drawing', () => {
    const drawn = [...FLORA_SILHOUETTES, ...NEW_FLORA_SILHOUETTES].map(
      (s) => s.key,
    )
    expect([...REGION_FLORA_SHAPES].sort()).toEqual(drawn.sort())
  })

  it('only ever finds the local flora in the first region', () => {
    for (let step = 0; step < MAP_REGION_STEPS; step++) {
      expect(floraShapeForNewFind(step, 'seed')).toBe(REGION_FLORA_SHAPES[0])
    }
  })

  it('mostly finds the local flora, else one already discovered', () => {
    const region = 3
    const counts = {}
    for (let i = 0; i < MAP_REGION_STEPS; i++) {
      const shape = floraShapeForNewFind(region * MAP_REGION_STEPS + i, 'seed')
      counts[shape] = (counts[shape] ?? 0) + 1
    }
    const known = REGION_FLORA_SHAPES.slice(0, region + 1)
    for (const shape of Object.keys(counts)) expect(known).toContain(shape)
    expect(counts[REGION_FLORA_SHAPES[region]]).toBeGreaterThan(
      MAP_REGION_STEPS / 2,
    )
  })

  it('keeps a stored shape, and gives an older find its region', () => {
    const later = MAP_REGION_STEPS + 1
    expect(floraShapeOf({ kind: 'flora', shape: 'n10' }, later)).toBe('n10')
    expect(floraShapeOf({ kind: 'flora' }, later)).toBe(REGION_FLORA_SHAPES[1])
  })
})
