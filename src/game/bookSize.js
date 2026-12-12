// How big a publication stands on the shelf. It lives here, not with the
// drawings, because the shelf's snapping rules (game/bookcase.js) and the
// storage upgrade need widths too. Units are the shelf drawing's own.
//
// Height comes from the publication's id, so a book never changes size.

export const BOOK_HEIGHTS = [92, 104, 112]
export const SPINE_WIDTHS = { magazine: 8, novel: 15, dictionary: 27 }
// A cover's width as a share of its height.
export const COVER_RATIO = 0.66

// A number from a book's id: the same id always gives the same number.
export function hashId(id) {
  let h = 2166136261
  for (const ch of String(id)) {
    h ^= ch.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function bookHeight(id) {
  return BOOK_HEIGHTS[(hashId(id) >>> 16) % 3]
}

export function bookSize(type, facing, height) {
  return {
    width: facing === 'front' ? height * COVER_RATIO : SPINE_WIDTHS[type],
    height,
  }
}
