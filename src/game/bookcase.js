// The Bookcase layout (T4.2) — pure logic, no React, no storage.
//
// The bookshelf GROWS (Kimia, 2026-12-12; it was one constant shelf of
// three planks before). It starts as one row, always keeps one empty spare
// row below the lowest book, and a row with nothing on it closes up.
// Publications stand on the rows, each as a SPINE or turned face-out as a
// FRONT cover. Where every book sits and which way it faces lives in ONE
// map, stored in the envelope (storage v5; rows since v16):
//
//   bookcaseLayout: { [publicationId]: { x, row, facing } }
//
//   - publicationId comes from readingItemsFrom (game/arrivals.js):
//     the dropping completion's id plus the drop's index within it.
//   - x is a FRACTION of the shelf's width (0–1), the book's anchor point
//     at its bottom centre; row counts down from the top, from 0.
//   - facing is 'spine' or 'front', remembered per book.
//
// A book with NO entry is WAITING (T5.7, 2026-12-12): it has dropped but
// has not been kept, so it sits above the bookshelf rather than on it.
// Keeping it (keepBook) writes its entry. Entries are always COMPLETE
// ({x, row, facing}), so a book never slides when another book vanishes.
//
// Everything is derived from completion history + the map (the
// always-derived principle, same as the meters and flora): undoing the
// completion that dropped a publication removes its book, and
// pruneBookcaseLayout — called on every save — takes the book's stored
// place with it. As if it was never there.
//
// DONATING (T5.6, 2026-12-12): a book given away leaves the shelf for
// good. Its id joins `donatedBooks` (storage v14). The drop itself stays
// on the completion, so the literacy it gave is kept.
//
// READING IS TRACKED NOWHERE (spec 2026-07-19): this module knows
// positions and facings, nothing about reading. The read button opens
// the spread popup and not a byte of that ever reaches this file.

import { readingItemsFrom } from './arrivals.js'
import { bookHeight, bookSize } from './bookSize.js'

// The two ways a book can stand. 'spine' is the absence of an entry's
// facing, never a missing field — stored entries are always complete.
export const BOOK_FACING = ['spine', 'front']

// ── The shelf's geometry ────────────────────────────────────────────
// In the shelf drawing's own units: its width, one row's height, how far a
// row's line sits above the foot of its row, how far the lines stop short
// of each side, and the hair left between two books so their edges meet.
export const SHELF_WIDTH = 1000
export const ROW_HEIGHT = 200
export const PLANK_LIFT = 6
export const SHELF_INSET = 10
export const BOOK_GAP = 1.5

// Where a row's line is drawn, and back again: the row a height in the
// drawing is at (fractions between rows are fine — the nearest wins).
export const lineOf = (row) => (row + 1) * ROW_HEIGHT - PLANK_LIFT
export const rowAt = (height) => (height + PLANK_LIFT) / ROW_HEIGHT - 1

// How many rows stand: every one down to the lowest book, plus the spare.
// An empty bookshelf is a single row.
export function shelfRows(places) {
  return places.reduce((rows, place) => Math.max(rows, place.row + 2), 1)
}

// Close up empty rows: books below one move up, keeping their order.
export function compactRows(layout) {
  const used = [...new Set(Object.values(layout).map((place) => place.row))]
  used.sort((a, b) => a - b)
  return Object.fromEntries(
    Object.entries(layout).map(([id, place]) => [
      id,
      { ...place, row: used.indexOf(place.row) },
    ]),
  )
}

// Saves from before v16 stored a height on one of three fixed planks.
const OLD_PLANKS = [1 / 3, 2 / 3, 0.99]
export function rowFromHeight(y) {
  return OLD_PLANKS.reduce(
    (best, line, row) =>
      Math.abs(line - y) < Math.abs(OLD_PLANKS[best] - y) ? row : best,
    0,
  )
}

// The places books were dealt before snapping, 8 to a plank over three
// planks — still where the one-time tidy of an old save starts from.
export const SLOTS_PER_ROW = 8
const DEFAULT_ROWS = OLD_PLANKS.length
const DEFAULT_CAPACITY = DEFAULT_ROWS * SLOTS_PER_ROW
const WRAP_NUDGE_X = 0.03

function clampUnit(value) {
  return Math.min(1, Math.max(0, value))
}

// The default anchor for the publication that is Nth in arrival order.
export function defaultSlot(index) {
  if (!Number.isInteger(index) || index < 0) {
    throw new Error('A default slot needs a whole-number arrival index.')
  }
  const pass = Math.floor(index / DEFAULT_CAPACITY)
  const within = index % DEFAULT_CAPACITY
  const row = Math.floor(within / SLOTS_PER_ROW)
  const slot = within % SLOTS_PER_ROW
  return {
    x: clampUnit((slot + 0.5) / SLOTS_PER_ROW + pass * WRAP_NUDGE_X),
    row,
  }
}

// ── Magnet snapping (T5.7, 2026-12-12) ──────────────────────────────
// A book let go of stands on the shelf nearest it, pulled sideways
// against the nearest book or shelf end. Everything here is a fraction
// of the shelf interior; the caller knows how wide the books are drawn.
//
//   point      where the book was let go {x, row} (row may be in between)
//   width      the dropped book's width
//   others     the rest of the books, {x, row, width}
//   inset      where the shelf lines stop, in from each side
//   gap        the hair left between two neighbours' edges
//   rows       how many rows there are to stand on
//
// A row with no room passes the book on to the next nearest.
const TOUCH_SLACK = 1e-6

export function snapPlace(
  point,
  width,
  others,
  { inset = 0, gap = 0, rows = shelfRows(others) } = {},
) {
  const lowest = inset + width / 2
  const highest = 1 - inset - width / 2
  const shelves = Array.from({ length: rows }, (_, row) => row).sort(
    (a, b) => Math.abs(a - point.row) - Math.abs(b - point.row),
  )
  for (const row of shelves) {
    const onRow = others.filter((book) => book.row === row)
    const apart = (book) => (width + book.width) / 2 + gap
    const seats = [
      lowest,
      highest,
      ...onRow.flatMap((book) => [book.x - apart(book), book.x + apart(book)]),
    ].filter(
      (x) =>
        x >= lowest - TOUCH_SLACK &&
        x <= highest + TOUCH_SLACK &&
        onRow.every(
          (book) => Math.abs(x - book.x) >= apart(book) - TOUCH_SLACK,
        ),
    )
    if (seats.length === 0) continue
    seats.sort((a, b) => Math.abs(a - point.x) - Math.abs(b - point.x))
    return { x: clampUnit(seats[0]), row }
  }
  return { x: clampUnit(point.x), row: shelves[0] }
}

// A book's drawn width, as a fraction of the shelf.
function widthOf(book) {
  return (
    bookSize(book.type, book.facing, bookHeight(book.id)).width / SHELF_WIDTH
  )
}

// Where one book ({id, type, facing}) comes to rest when let go at
// `point`, among the books on the shelf ({id, type, facing, x, row}).
export function seatFor(shelved, book, point, rows = shelfRows(shelved)) {
  const others = shelved
    .filter((other) => other.id !== book.id)
    .map((other) => ({ x: other.x, row: other.row, width: widthOf(other) }))
  return snapPlace(point, widthOf(book), others, {
    inset: SHELF_INSET / SHELF_WIDTH,
    gap: BOOK_GAP / SHELF_WIDTH,
    rows,
  })
}

// Stand every book on the shelf, snug: the one-time tidy of books that
// were here before snapping (storage v15). Each starts from where it was
// and snaps in turn, left to right, row by row. Returns a NEW map.
export function settleShelf(layout, completions, donated = []) {
  const gone = new Set(donated)
  const books = readingItemsFrom(completions)
    .map((item, index) => {
      const stored = layout[item.id]
      const slot = defaultSlot(index)
      return {
        id: item.id,
        type: item.type,
        facing: stored?.facing ?? 'spine',
        x: stored?.x ?? slot.x,
        row:
          stored?.row ??
          (stored?.y === undefined ? slot.row : rowFromHeight(stored.y)),
      }
    })
    .filter((book) => !gone.has(book.id))
    .sort((a, b) => a.row - b.row || a.x - b.x)
  const settled = []
  const next = { ...layout }
  for (const book of books) {
    const rows = Math.max(shelfRows(settled), book.row + 1)
    const seat = seatFor(settled, book, book, rows)
    settled.push({ ...book, ...seat })
    next[book.id] = { ...seat, facing: book.facing }
  }
  return next
}

// Keep a waiting book: it takes the free space nearest the top of the
// shelf, `x` across (where it was waiting). Returns a NEW map.
export function keepBook(layout, completions, publicationId, x, donated = []) {
  findPublication(completions, publicationId)
  if (layout[publicationId]) {
    throw new Error('This book is already on the shelf.')
  }
  if (!Number.isFinite(x)) {
    throw new Error('Keeping a book needs where it was waiting.')
  }
  const books = bookcaseItems(completions, layout, donated)
  const book = books.find((item) => item.id === publicationId)
  if (!book) throw new Error('This book has been donated.')
  const shelved = books.filter((item) => item.shelved)
  const seat = seatFor(shelved, book, { x: clampUnit(x), row: 0 })
  return { ...layout, [publicationId]: { ...seat, facing: 'spine' } }
}

// Every publication on the bookshelf, in arrival order, with its place
// resolved: the stored place when Kimia has given it one, its default
// slot otherwise. Layout entries whose publication no longer exists
// (undone, deleted) are simply ignored.
export function bookcaseItems(completions, layout, donated = []) {
  const items = readingItemsFrom(completions).map((item, index) => {
    const stored = layout[item.id]
    const slot = defaultSlot(index)
    return {
      ...item,
      x: stored?.x ?? slot.x,
      row: stored?.row ?? slot.row,
      facing: stored?.facing ?? 'spine',
      // False while it waits above the shelf to be kept.
      shelved: !!stored,
    }
  })
  // Filtered after the slots are dealt, so giving one book away never
  // slides the others into new places.
  const gone = new Set(donated)
  return items.filter((item) => !gone.has(item.id))
}

// Give one book away. Returns a NEW list; there is no way back.
export function donateBook(donated, completions, publicationId) {
  findPublication(completions, publicationId)
  if (donated.includes(publicationId)) {
    throw new Error('This book has already been donated.')
  }
  return [...donated, publicationId]
}

// Forget donations whose drop is gone (undo, delete-forever, import).
export function pruneDonatedBooks(donated, completions) {
  const alive = new Set(readingItemsFrom(completions).map((item) => item.id))
  return donated.filter((id) => alive.has(id))
}

export function validateDonatedBooks(donated) {
  if (
    !Array.isArray(donated) ||
    donated.some((id) => typeof id !== 'string' || id === '')
  ) {
    throw new Error('Donated books must be a list of publication ids.')
  }
}

// The publication's place right now, stored or default — used when a
// partial change (a turn without a move) must write a complete entry.
function currentPlace(layout, item, index) {
  const stored = layout[item.id]
  const slot = defaultSlot(index)
  return {
    x: stored?.x ?? slot.x,
    row: stored?.row ?? slot.row,
    facing: stored?.facing ?? 'spine',
  }
}

// Find the publication + its arrival index, or throw — a stale button
// must never write a place for a book that isn't there (the
// decideFlora precedent in game/flora.js).
function findPublication(completions, publicationId) {
  const items = readingItemsFrom(completions)
  const index = items.findIndex((item) => item.id === publicationId)
  if (index === -1) {
    throw new Error('No publication on the bookcase has this id.')
  }
  return { item: items[index], index }
}

// Record where one book was dragged to. x is clamped into the shelf; the
// book's facing carries over. Returns a NEW map.
export function placeBook(layout, completions, publicationId, point) {
  const { item, index } = findPublication(completions, publicationId)
  if (
    typeof point !== 'object' ||
    point === null ||
    !Number.isFinite(point.x) ||
    !Number.isInteger(point.row) ||
    point.row < 0
  ) {
    throw new Error('A book place needs an x fraction and a row.')
  }
  const current = currentPlace(layout, item, index)
  return {
    ...layout,
    [publicationId]: {
      x: clampUnit(point.x),
      row: point.row,
      facing: current.facing,
    },
  }
}

// Drop places whose publication is gone (undo, delete-forever, or an
// import into a different history), then close up any row left empty.
// Called on every save, so the stored map never carries ghosts.
export function pruneBookcaseLayout(layout, completions, donated = []) {
  const alive = new Set(readingItemsFrom(completions).map((item) => item.id))
  for (const id of donated) alive.delete(id)
  const pruned = {}
  for (const [publicationId, place] of Object.entries(layout)) {
    if (alive.has(publicationId)) pruned[publicationId] = place
  }
  return compactRows(pruned)
}

// Shape check for storage: the map must be an object of complete,
// in-bounds places. (Whether each publication still exists is NOT
// checked here — orphans are legal in a freshly imported backup and
// get pruned on the next save.)
export function validateBookcaseLayout(layout) {
  if (typeof layout !== 'object' || layout === null || Array.isArray(layout)) {
    throw new Error(
      'The bookcase layout must be a map of publication id → place.',
    )
  }
  for (const [publicationId, place] of Object.entries(layout)) {
    if (publicationId === '') {
      throw new Error('A bookcase place needs the id of its publication.')
    }
    if (typeof place !== 'object' || place === null || Array.isArray(place)) {
      throw new Error('A bookcase place must be an object.')
    }
    if (!Number.isFinite(place.x) || place.x < 0 || place.x > 1) {
      throw new Error('A bookcase place needs an x fraction between 0 and 1.')
    }
    if (!Number.isInteger(place.row) || place.row < 0) {
      throw new Error('A bookcase place needs a whole-number row.')
    }
    if (!BOOK_FACING.includes(place.facing)) {
      throw new Error(
        `Unknown book facing "${place.facing}" — expected one of: ` +
          BOOK_FACING.join(', '),
      )
    }
  }
}
