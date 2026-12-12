import { describe, expect, it } from 'vitest'
import { BOOK_COLOURS, BOOK_HEIGHTS, bookLook, bookSize } from './bookArt.jsx'
import { COVER_ART, SPINE_ART } from './bookDesigns.jsx'

describe('the book art (books update, 2026-12-12)', () => {
  it('gives each type its own six covers with six matching spines', () => {
    for (const type of ['magazine', 'novel', 'dictionary']) {
      expect(COVER_ART[type]).toHaveLength(6)
      expect(SPINE_ART[type]).toHaveLength(6)
    }
  })

  it('a book keeps one artwork, colour and height, picked from its id', () => {
    expect(bookLook('c1:0')).toEqual(bookLook('c1:0'))
    const looks = Array.from({ length: 400 }, (_, i) => bookLook(`c${i}:0`))
    expect(new Set(looks.map((l) => l.design)).size).toBe(6)
    expect(new Set(looks.map((l) => l.colour))).toEqual(new Set(BOOK_COLOURS))
    expect(new Set(looks.map((l) => l.height))).toEqual(new Set(BOOK_HEIGHTS))
  })

  it('tells types apart by spine thickness; covers share one shape ratio', () => {
    const widths = ['magazine', 'novel', 'dictionary'].map(
      (type) => bookSize(type, 'spine', 100).width,
    )
    expect(widths).toEqual([8, 15, 27])
    expect(bookSize('novel', 'front', 100).width).toBe(66)
  })
})
