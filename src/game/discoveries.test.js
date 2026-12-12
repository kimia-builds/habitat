import { describe, expect, it } from 'vitest'
import {
  KEEPSAKE_WINDOW_STEPS,
  MAP_REGION_STEPS,
  MOTHER_TREE_STEPS_IN,
} from './constants.js'
import { discoveryForStep, keepsakeForStep } from './discoveries.js'
import { decideFlora, floraFinds, pruneFloraDecisions } from './flora.js'
import { REGION_FLORA_SHAPES } from './floraShapes.js'
import { KEEPSAKE_SHAPES } from '../ui/keepsakeShapes.js'

const done = (...drops) => ({ id: 'c', drops })
const plant = (region) => ({ kind: 'newFlora', region })
const tree = (region) => ({ kind: 'motherTree', region })

describe('what a step discovers', () => {
  it('announces the region’s plant first', () => {
    expect(discoveryForStep([], 0)).toEqual(plant(0))
  })

  it('finds the mother tree midway, not before, and only once', () => {
    const known = [done(plant(0))]
    expect(discoveryForStep(known, MOTHER_TREE_STEPS_IN - 1)).toBeNull()
    expect(discoveryForStep(known, MOTHER_TREE_STEPS_IN)).toEqual(tree(0))
    const met = [done(plant(0), tree(0))]
    expect(discoveryForStep(met, MOTHER_TREE_STEPS_IN + 1)).toBeNull()
  })

  it('meets trees already walked past one at a time, in region order', () => {
    const step = 2 * MAP_REGION_STEPS + MOTHER_TREE_STEPS_IN
    expect(discoveryForStep([done()], step)).toEqual(plant(2))
    expect(discoveryForStep([done(plant(2))], step)).toEqual(tree(0))
    expect(discoveryForStep([done(plant(2), tree(0))], step)).toEqual(tree(1))
  })
})

describe('keepsakes', () => {
  const rolls = (existing) =>
    Array.from({ length: KEEPSAKE_WINDOW_STEPS * 40 }, (_, step) =>
      keepsakeForStep(existing, step, 'seed'),
    )

  it('never drop before a mother tree has been found', () => {
    expect(rolls([done(plant(0))]).filter(Boolean)).toEqual([])
  })

  it('drop once per window, only from trees found', () => {
    const found = rolls([done(tree(0), tree(3))]).filter(Boolean)
    expect(found).toHaveLength(40)
    expect(new Set(found.map((d) => d.region))).toEqual(new Set([0, 3]))
  })

  it('are drawn for the same region as their flora', () => {
    const names = KEEPSAKE_SHAPES.map((k) => k.shape)
    expect(names).toHaveLength(REGION_FLORA_SHAPES.length)
    expect(KEEPSAKE_SHAPES[0].region).toBe('sahara')
    expect(KEEPSAKE_SHAPES[15].region).toBe('lily')
  })

  it('are gathered and composted beside a flora of the same completion', () => {
    const completions = [
      done({ kind: 'flora' }, { kind: 'keepsake', region: 1 }),
    ]
    const finds = floraFinds(completions, {})
    expect(finds.map((f) => f.completionId)).toEqual(['c', 'c:keepsake'])
    const gathered = decideFlora({}, completions, 'c:keepsake', 'gathered')
    expect(floraFinds(completions, gathered)[0].status).toBe('pending')
    expect(pruneFloraDecisions(gathered, completions)).toEqual(gathered)
    expect(pruneFloraDecisions(gathered, [])).toEqual({})
  })
})
