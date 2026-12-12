// The Bookcase layout (T4.2) — pure logic, no React, no storage.
//
// The Bookcase is ONE CONSTANT BOOKSHELF (Kimia's decision 2026-07-19):
// the same frame and planks whether it holds one publication or a
// hundred. Publications are floating objects on it — Kimia drags them
// anywhere and arranges them freely, and each can stand as a SPINE or
// turned face-out as a FRONT cover. Where every book sits and which way
// it faces lives in ONE map, stored in the envelope (storage v5):
//
//   bookcaseLayout: { [publicationId]: { x, y, facing } }
//
//   - publicationId comes from readingItemsFrom (game/arrivals.js):
//     the dropping completion's id plus the drop's index within it.
//   - x, y are FRACTIONS of the shelf interior (0–1), the book's
//     anchor point at its bottom centre — so the arrangement survives
//     any screen size, and books stand on the planks.
//   - facing is 'spine' or 'front'. Kimia's call: the view is
//     remembered per book, exactly like its position.
//
// A book with NO entry is WAITING (T5.7, 2026-12-12): it has dropped but
// has not been kept, so it sits above the bookshelf rather than on it.
// Keeping it (keepBook) writes its entry. Entries are always COMPLETE
// ({x, y, facing}), so a book never slides when another book vanishes.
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

// ── The constant bookshelf's geometry ───────────────────────────────
// Fractions of the shelf interior. The planks' baselines: books stand
// on these, anchored at their bottom centre. Default slots fill the
// top plank left to right, then the next down — 8 per plank.
export const SHELF_BASELINES = [1 / 3, 2 / 3, 0.99]
export const SLOTS_PER_ROW = 8
// The shelf drawing's width in its own units (the world canvas), how far
// its lines stop short of each side, and the hair left between two books
// so their edges just meet.
export const SHELF_WIDTH = 1000
export const SHELF_INSET = 10
export const BOOK_GAP = 1.5

const DEFAULT_CAPACITY = SHELF_BASELINES.length * SLOTS_PER_ROW

// Once the default grid is full, further books start over from the
// first slot, nudged a little to the right on each pass — late books
// overlap slightly instead of stacking invisibly, and every book stays
// grabbable. (The bookshelf is constant, Kimia's decision: it never
// grows. Her own arrangements are the remedy for crowding.)
const WRAP_NUDGE_X = 0.03

function clampUnit(value) {
  return Math.min(1, Math.max(0, value))
}

// The default anchor for the publication that is Nth in arrival order.
// Deterministic: the same history always lays the same untouched shelf.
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
    y: SHELF_BASELINES[row],
  }
}

// ── Magnet snapping (T5.7, 2026-12-12) ──────────────────────────────
// A book let go of stands on the shelf nearest it, pulled sideways
// against the nearest book or shelf end. Everything here is a fraction
// of the shelf interior; the caller knows how wide the books are drawn.
//
//   point      where the book was let go {x, y}
//   width      the dropped book's width
//   others     the rest of the books, {x, y, width}
//   inset      where the shelf lines stop, in from each side
//   gap        the hair left between two neighbours' edges
//
// A shelf with no room passes the book on to the next nearest; with no
// room anywhere it stays where it was aimed, on the nearest shelf.
const ON_SHELF = 0.01
const TOUCH_SLACK = 1e-6

export function snapPlace(point, width, others, { inset = 0, gap = 0 } = {}) {
  const lowest = inset + width / 2
  const highest = 1 - inset - width / 2
  const shelves = [...SHELF_BASELINES].sort(
    (a, b) => Math.abs(a - point.y) - Math.abs(b - point.y),
  )
  for (const y of shelves) {
    const row = others.filter((book) => Math.abs(book.y - y) < ON_SHELF)
    const apart = (book) => (width + book.width) / 2 + gap
    const seats = [
      lowest,
      highest,
      ...row.flatMap((book) => [book.x - apart(book), book.x + apart(book)]),
    ].filter(
      (x) =>
        x >= lowest - TOUCH_SLACK &&
        x <= highest + TOUCH_SLACK &&
        row.every((book) => Math.abs(x - book.x) >= apart(book) - TOUCH_SLACK),
    )
    if (seats.length === 0) continue
    seats.sort((a, b) => Math.abs(a - point.x) - Math.abs(b - point.x))
    return { x: clampUnit(seats[0]), y }
  }
  return { x: clampUnit(point.x), y: shelves[0] }
}

// A book's drawn width, as a fraction of the shelf.
function widthOf(book) {
  return (
    bookSize(book.type, book.facing, bookHeight(book.id)).width / SHELF_WIDTH
  )
}

// Where one book ({id, type, facing}) comes to rest when let go at
// `point`, among the other books on the shelf ({id, type, facing, x, y}).
export function seatFor(shelved, book, point) {
  const others = shelved
    .filter((other) => other.id !== book.id)
    .map((other) => ({ x: other.x, y: other.y, width: widthOf(other) }))
  return snapPlace(point, widthOf(book), others, {
    inset: SHELF_INSET / SHELF_WIDTH,
    gap: BOOK_GAP / SHELF_WIDTH,
  })
}

// Stand every book on a shelf, snug: the one-time tidy of books that
// were here before snapping (storage v15). Each starts from where it was
// and snaps in turn, left to right, shelf by shelf. Returns a NEW map.
export function settleShelf(layout, completions, donated = []) {
  const shelfOf = (y) =>
    SHELF_BASELINES.reduce(
      (best, line, row) =>
        Math.abs(line - y) < Math.abs(SHELF_BASELINES[best] - y) ? row : best,
      0,
    )
  const gone = new Set(donated)
  const books = readingItemsFrom(completions)
    .map((item, index) => ({
      id: item.id,
      type: item.type,
      facing: 'spine',
      ...defaultSlot(index),
      ...layout[item.id],
    }))
    .filter((book) => !gone.has(book.id))
    .sort((a, b) => shelfOf(a.y) - shelfOf(b.y) || a.x - b.x)
  const settled = []
  const next = { ...layout }
  for (const book of books) {
    const seat = seatFor(settled, book, book)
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
  const seat = seatFor(shelved, book, { x: clampUnit(x), y: 0 })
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
      y: stored?.y ?? slot.y,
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
    y: stored?.y ?? slot.y,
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

// Record where one book was dragged to. Fractions are clamped into the
// shelf interior; the book's facing carries over. Returns a NEW map.
export function placeBook(layout, completions, publicationId, point) {
  const { item, index } = findPublication(completions, publicationId)
  if (
    typeof point !== 'object' ||
    point === null ||
    !Number.isFinite(point.x) ||
    !Number.isFinite(point.y)
  ) {
    throw new Error('A book place needs finite x and y fractions.')
  }
  const current = currentPlace(layout, item, index)
  return {
    ...layout,
    [publicationId]: {
      x: clampUnit(point.x),
      y: clampUnit(point.y),
      facing: current.facing,
    },
  }
}

// Record which way one book stands ('spine' or 'front'). Its current
// position is frozen into the entry with it, so a turned book never
// slides when another book's drop is undone. Returns a NEW map.
export function faceBook(layout, completions, publicationId, facing) {
  if (!BOOK_FACING.includes(facing)) {
    throw new Error(
      `Unknown book facing "${facing}" — expected one of: ` +
        BOOK_FACING.join(', '),
    )
  }
  const { item, index } = findPublication(completions, publicationId)
  const current = currentPlace(layout, item, index)
  return { ...layout, [publicationId]: { ...current, facing } }
}

// Drop places whose publication is gone (undo, delete-forever, or an
// import into a different history). Called on every save, so the
// stored map never carries ghosts.
export function pruneBookcaseLayout(layout, completions, donated = []) {
  const alive = new Set(readingItemsFrom(completions).map((item) => item.id))
  for (const id of donated) alive.delete(id)
  const pruned = {}
  for (const [publicationId, place] of Object.entries(layout)) {
    if (alive.has(publicationId)) pruned[publicationId] = place
  }
  return pruned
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
    for (const axis of ['x', 'y']) {
      if (!Number.isFinite(place[axis]) || place[axis] < 0 || place[axis] > 1) {
        throw new Error(
          `A bookcase place needs an ${axis} fraction between 0 and 1.`,
        )
      }
    }
    if (!BOOK_FACING.includes(place.facing)) {
      throw new Error(
        `Unknown book facing "${place.facing}" — expected one of: ` +
          BOOK_FACING.join(', '),
      )
    }
  }
}
