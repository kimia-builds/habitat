import { describe, expect, it } from 'vitest'
import { moveBook, turnBook } from './shelfTurn.js'
import { BOOK_GAP, SHELF_INSET, SHELF_WIDTH } from './bookcase.js'
import { bookHeight, bookSize } from './bookSize.js'

const [top, middle, bottom] = [0, 1, 2]

// `count` novels, ids 'c:0', 'c:1', …
const history = (count) => [
  {
    id: 'c',
    dayKey: '2026-07-16',
    drops: Array.from({ length: count }, () => ({
      kind: 'reading',
      readingType: 'novel',
    })),
  },
]
const width = (id, facing) => bookSize('novel', facing, bookHeight(id)).width

// Stand books snug from a starting point. `rows` is a list of
// [row, [ids], facing, fromRight].
function shelve(...rows) {
  const layout = {}
  for (const [row, ids, facing = 'spine', fromRight = false] of rows) {
    let edge = fromRight ? SHELF_WIDTH - SHELF_INSET : SHELF_INSET
    for (const id of ids) {
      const w = width(id, facing)
      const mid = fromRight ? edge - w / 2 : edge + w / 2
      layout[id] = { x: mid / SHELF_WIDTH, row, facing }
      edge += (fromRight ? -1 : 1) * (w + BOOK_GAP)
    }
  }
  return layout
}
const range = (from, to) =>
  Array.from({ length: to - from }, (_, i) => `c:${from + i}`)
const edges = (layout, id) => {
  const w = width(id, layout[id].facing)
  const mid = layout[id].x * SHELF_WIDTH
  return [mid - w / 2, mid + w / 2]
}
function expectTidy(layout) {
  for (const y of new Set(Object.values(layout).map((p) => p.row))) {
    const row = Object.keys(layout)
      .filter((id) => layout[id].row === y)
      .map((id) => edges(layout, id))
      .sort((a, b) => a[0] - b[0])
    row.forEach(([from, to], i) => {
      expect(from).toBeGreaterThanOrEqual(SHELF_INSET - 1e-6)
      expect(to).toBeLessThanOrEqual(SHELF_WIDTH - SHELF_INSET + 1e-6)
      if (i) expect(from - row[i - 1][1]).toBeGreaterThan(BOOK_GAP - 1e-6)
    })
  }
}
const gap = (layout, a, b) => edges(layout, b)[0] - edges(layout, a)[1]

// A shelf holds 59 novel spines (15 wide, 1.5 apart, 980 of room).
const FULL = 59

describe('a cover pushes, a spine snugs', () => {
  const completions = history(3)
  const layout = shelve([top, range(0, 3)])

  it('keeps the row touching both ways, against its end', () => {
    const out = turnBook(layout, completions, 'c:1', 'front')
    expectTidy(out)
    expect(gap(out, 'c:0', 'c:1')).toBeCloseTo(BOOK_GAP)
    expect(gap(out, 'c:1', 'c:2')).toBeCloseTo(BOOK_GAP)
    const back = turnBook(out, completions, 'c:1', 'spine')
    for (const id of range(0, 3)) {
      expect(back[id].x).toBeCloseTo(layout[id].x)
    }
  })

  it('grows about its own middle away from the ends', () => {
    const lone = { 'c:0': { x: 0.5, row: top, facing: 'spine' } }
    const out = turnBook(lone, completions, 'c:0', 'front')
    expect(out['c:0'].x).toBeCloseTo(0.5)
  })

  it('refuses unknown facings and books not on the shelf', () => {
    expect(() => turnBook(layout, completions, 'c:0', 'sideways')).toThrow()
    expect(() => turnBook({}, completions, 'c:0', 'front')).toThrow()
  })
})

describe('a full shelf', () => {
  it('turns only as many other covers as needed, furthest first', () => {
    const completions = history(FULL)
    // Two covers at the left, then spines to fill.
    const layout = shelve(
      [top, range(0, 2), 'front'],
      [top, range(2, 45), 'spine', true],
    )
    const out = turnBook(layout, completions, 'c:2', 'front')
    expectTidy(out)
    expect(out['c:2'].facing).toBe('front')
    expect(Object.values(out).every((place) => place.row === top)).toBe(true)
  })

  it('drops the furthest end book to the same end of the shelf below', () => {
    const completions = history(FULL + 2)
    const layout = shelve(
      [top, range(0, FULL)],
      [middle, range(FULL, FULL + 2)],
    )
    const out = turnBook(layout, completions, 'c:2', 'front')
    expectTidy(out)
    const last = `c:${FULL - 1}`
    expect(out[last].row).toBe(middle)
    expect(edges(out, last)[1]).toBeCloseTo(SHELF_WIDTH - SHELF_INSET)
    expect(out['c:2'].row).toBe(top)

    // Turning back: nothing climbs home, and both shelves stay snug.
    const back = turnBook(out, completions, 'c:2', 'spine')
    expect(back[last].row).toBe(middle)
    expect(gap(back, 'c:2', 'c:3')).toBeCloseTo(BOOK_GAP)
  })

  it('cascades, growing a new row when the lowest one overflows', () => {
    const completions = history(FULL * 2)
    const layout = shelve(
      [middle, range(0, FULL)],
      [bottom, range(FULL, FULL * 2)],
    )
    const out = turnBook(layout, completions, 'c:0', 'front')
    expectTidy(out)
    expect(Object.values(out).some((place) => place.row === 3)).toBe(true)
    expect(Object.keys(out)).toHaveLength(FULL * 2)
  })
})

describe('a book let go of between others', () => {
  const completions = history(5)
  const order = (layout, row) =>
    Object.keys(layout)
      .filter((id) => layout[id].row === row)
      .sort((a, b) => layout[a].x - layout[b].x)
  const layout = shelve([top, range(0, 4)], [middle, ['c:4']])
  const between = (a, b) => (edges(layout, a)[1] + edges(layout, b)[0]) / 2

  it('opens a space for itself, from another row', () => {
    const x = between('c:1', 'c:2') / SHELF_WIDTH
    const out = moveBook(layout, completions, 'c:4', { x, row: 0.2 })
    expect(order(out, top)).toEqual(['c:0', 'c:1', 'c:4', 'c:2', 'c:3'])
    expectTidy(out)
    expect(gap(out, 'c:1', 'c:4')).toBeCloseTo(BOOK_GAP)
    expect(gap(out, 'c:4', 'c:2')).toBeCloseTo(BOOK_GAP)
  })

  it('reorders within a row, closing the space it left', () => {
    const x = between('c:0', 'c:1') / SHELF_WIDTH
    const out = moveBook(layout, completions, 'c:3', { x, row: top })
    expect(order(out, top)).toEqual(['c:0', 'c:3', 'c:1', 'c:2'])
    expectTidy(out)
    expect(edges(out, 'c:0')[0]).toBeCloseTo(SHELF_INSET)
    expect(gap(out, 'c:1', 'c:2')).toBeCloseTo(BOOK_GAP)
  })

  it('closes up behind a book moved away', () => {
    const out = moveBook(layout, completions, 'c:1', { x: 0.9, row: middle })
    expect(gap(out, 'c:0', 'c:2')).toBeCloseTo(BOOK_GAP)
    expect(order(out, middle)).toEqual(['c:4', 'c:1'])
  })

  it('pushes the far end book down when the row is full', () => {
    const many = history(FULL + 1)
    const full = shelve([top, range(0, FULL)], [middle, [`c:${FULL}`]])
    const x = full['c:2'].x
    const out = moveBook(full, many, `c:${FULL}`, { x, row: top })
    expectTidy(out)
    expect(out[`c:${FULL}`].row).toBe(top)
    expect(out[`c:${FULL - 1}`].row).toBe(middle)
  })
})
