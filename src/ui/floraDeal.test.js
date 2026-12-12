import { describe, expect, it } from 'vitest'
import { FLORA_FILLS } from './floraFills.js'
import { FLORA_SILHOUETTES } from './floraSilhouettes.js'
import { NEW_FLORA_SILHOUETTES } from './newFloraSilhouettes.js'
import { floraFillKey, floraIdentity } from './floraDeal.js'

// A long run of finds to look at the shape of the deal, rather than one.
const ids = (n) => Array.from({ length: n }, (_, i) => `completion-${i}`)

describe('which flora a find is', () => {
  it('deals the same find the same flora, for ever', () => {
    const once = floraIdentity('c1', 'seed', '1')
    const again = floraIdentity('c1', 'seed', '1')
    expect(again.silhouette.key).toBe(once.silhouette.key)
    expect(again.sizeClass).toBe(once.sizeClass)
    expect(again.fill.id).toBe(once.fill.id)
  })

  it('deals two saves different flora from the same finds', () => {
    const here = ids(200).map((id) =>
      floraFillKey(floraIdentity(id, 'seed-a', '1')),
    )
    const there = ids(200).map((id) =>
      floraFillKey(floraIdentity(id, 'seed-b', '1')),
    )
    const same = here.filter((flora, i) => flora === there[i]).length
    // 6 fills, so about 33 of 200 would match by chance.
    expect(same).toBeLessThan(70)
  })

  it('draws the shape it is told, any of the sixteen, in one of six fills', () => {
    const fills = new Set(FLORA_FILLS.map((f) => f.id))
    const all = [...FLORA_SILHOUETTES, ...NEW_FLORA_SILHOUETTES]
    for (const { key } of all) {
      const { silhouette, fill } = floraIdentity('c1', 'seed', key)
      expect(silhouette.key).toBe(key)
      expect(fills.has(fill.id)).toBe(true)
    }
    expect(() => floraIdentity('c1', 'seed', 'n99')).toThrow()
    expect(() => floraIdentity('c1', 'seed')).toThrow()
  })

  // THE LOAD-BEARING TEST. Landmarks are a separate size class whose size is
  // deliberately unset (design-bible §9a), and a find must never be dealt one.
  // If a landmark class is ever added to floraCanon.js, this fails loudly and
  // somebody has to decide — instead of the deal quietly handing out giants.
  it('never deals a find anything but the small size', () => {
    const dealt = new Set(
      ids(500).map((id) => floraIdentity(id, 'seed', '1').sizeClass),
    )
    expect([...dealt].sort()).toEqual(['small'])
  })

  it('reaches every fill', () => {
    const seen = new Set(
      ids(600).map((id) => floraIdentity(id, 'seed', '1').fill.id),
    )
    expect(seen.size).toBe(FLORA_FILLS.length)
  })

  it('refuses to deal without a find and a seed', () => {
    expect(() => floraIdentity('', 'seed', '1')).toThrow()
    expect(() => floraIdentity('c1', '', '1')).toThrow()
    expect(() => floraIdentity('c1', undefined, '1')).toThrow()
  })
})

describe('the catalogue number', () => {
  it('is the shape and the fill, so the same flora shares one', () => {
    const [a, b] = [FLORA_SILHOUETTES[0], FLORA_SILHOUETTES[1]]
    expect(floraFillKey({ silhouette: a, fill: FLORA_FILLS[0] })).toBe(
      floraFillKey({ silhouette: a, fill: FLORA_FILLS[0] }),
    )
    expect(floraFillKey({ silhouette: a, fill: FLORA_FILLS[0] })).not.toBe(
      floraFillKey({ silhouette: b, fill: FLORA_FILLS[0] }),
    )
    expect(floraFillKey({ silhouette: a, fill: FLORA_FILLS[0] })).not.toBe(
      floraFillKey({ silhouette: a, fill: FLORA_FILLS[1] }),
    )
  })
})
