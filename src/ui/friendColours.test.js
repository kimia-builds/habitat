import { describe, test, expect } from 'vitest'
import {
  FRIEND_COLOURS,
  FRIEND_COLOUR_CANON,
  individualColour,
} from './friendColours.js'
import { FRIEND_CATEGORIES, FRIEND_ROSTER } from '../game/constants.js'

const KEYS = FRIEND_CATEGORIES.map(({ key }) => key)

// The palette has to be at least as big as the largest roster, or two siblings
// must collide however cleverly the runs are chosen. Ten plips, ten
// colours: this is the assumption the sibling guarantee rests on, so it is
// asserted rather than assumed.
const LARGEST_ROSTER = Math.max(...FRIEND_ROSTER)

describe('the friend palette', () => {
  test('has a colour for every friend of the largest species', () => {
    expect(FRIEND_COLOURS.length).toBeGreaterThanOrEqual(LARGEST_ROSTER)
  })

  test('is ten named colours, each a hue, a strength and a paleness', () => {
    expect(FRIEND_COLOURS).toHaveLength(10)
    for (const colour of FRIEND_COLOURS) {
      expect(colour.name).toBeTruthy()
      expect(colour.hue).toBeGreaterThanOrEqual(0)
      expect(colour.hue).toBeLessThan(360)
      expect(colour.saturation).toBeGreaterThanOrEqual(0)
      expect(colour.saturation).toBeLessThanOrEqual(100)
      expect(colour.lift).toBeGreaterThanOrEqual(0)
      expect(colour.lift).toBeLessThan(100)
    }
  })

  test('names every colour differently', () => {
    const names = FRIEND_COLOURS.map((c) => c.name)
    expect(new Set(names).size).toBe(names.length)
  })

  // KIMIA'S CALL (2026-08-17): blues and greens are mostly the flora's, so
  // friends may only borrow a couple. This is a design boundary rather than an
  // implementation detail, which is exactly why it is pinned in a test — a
  // later "let's add a nice sage green" should have to argue with something.
  test('leaves the blues and greens mostly to the flora', () => {
    // 90°–250° is green through blue; violet at 256° is a purple and does not
    // count. A colour with almost no saturation (the pale grey) is not a blue
    // whatever its hue says, so it is out too.
    const blueOrGreen = FRIEND_COLOURS.filter(
      (c) => c.hue >= 90 && c.hue <= 250 && c.saturation > 15,
    )
    expect(blueOrGreen.length).toBeLessThanOrEqual(2)
  })

  // The five Kimia kept from the first shelf, in the slots she numbered them
  // by, so "colour 7" keeps meaning what it meant when she said it.
  test('keeps the five she chose, in their original slots', () => {
    expect(FRIEND_COLOURS[0].name).toBe('gold')
    expect(FRIEND_COLOURS[4].name).toBe('teal')
    expect(FRIEND_COLOURS[6].name).toBe('violet')
    expect(FRIEND_COLOURS[8].name).toBe('magenta')
    expect(FRIEND_COLOURS[9].name).toBe('red')
    // Their hue and strength are hers. Their LIFT is not pinned here: she
    // later chose to lift them with everyone else, and the family test below
    // is what holds that.
    for (const i of [0, 4, 6, 8, 9]) {
      expect(FRIEND_COLOURS[i].saturation).toBe(60)
    }
  })

  // ONE FAMILY (Kimia, 2026-08-17, choosing between two benches). Nobody sits
  // at no lift any more: a single unlifted colour would stand out as vivid
  // against nine pale ones, which is the split she rejected.
  test('is one family — every colour lifted, none of them starkly', () => {
    for (const colour of FRIEND_COLOURS) {
      expect(colour.lift).toBeGreaterThanOrEqual(35)
      expect(colour.lift).toBeLessThanOrEqual(45)
    }
  })
})

describe('the colour canon', () => {
  test('has one real colour for each of the 55 friends', () => {
    KEYS.forEach((key, i) => {
      expect(FRIEND_COLOUR_CANON[key]).toHaveLength(FRIEND_ROSTER[i])
    })
    const known = FRIEND_COLOURS.map((c) => c.name)
    for (const name of Object.values(FRIEND_COLOUR_CANON).flat()) {
      expect(known).toContain(name)
    }
  })

  // THE HEART OF IT. Colour is the only thing telling two siblings apart
  // (Kimia, 2026-08-17).
  test('no two individuals of a species share a colour', () => {
    for (const key of KEYS) {
      const row = FRIEND_COLOUR_CANON[key]
      expect(new Set(row).size).toBe(row.length)
    }
  })

  test('gives each individual the colour its row names', () => {
    for (const key of KEYS) {
      FRIEND_COLOUR_CANON[key].forEach((name, i) => {
        expect(individualColour(key, i + 1).name).toBe(name)
      })
    }
  })

  // A wrong colour is a visible bug, an undefined one an invisible crash.
  test('an unknown species or an extra individual still gets a colour', () => {
    expect(FRIEND_COLOURS).toContain(individualColour('nobody', 1))
    expect(individualColour('plip', 11)).toEqual(individualColour('plip', 1))
  })
})
