// Turning a book, or moving one, and what that does to the books around it
// (T5.7, Kimia's rules of 2026-12-12). Pure logic, like bookcase.js.
//
//   - A book let go of between others opens a space for itself, as a habit
//     tile does, and the space it left closes up. Let go clear of every
//     book, it snaps to the nearest neighbour or end.
//   - A cover pushes its neighbours aside; a spine lets them slide back
//     in snug. Books that were touching stay touching.
//   - A full shelf: other covers turn to spine, furthest from the clicked
//     book first, only as many as needed.
//   - Still no room: the end book furthest from the clicked one drops to
//     the shelf below, landing at the same end it left, and pushes that
//     shelf along (the same rules then apply there).
//   - Off the lowest shelf, it lands on the next row down (the shelf grows).
//   - Nothing undoes itself when the cover is turned back.
//
// Lengths in here are the shelf drawing's own units, not fractions.

import {
  BOOK_FACING,
  BOOK_GAP,
  SHELF_INSET,
  SHELF_WIDTH,
  bookcaseItems,
  seatFor,
  shelfRows,
} from './bookcase.js'
import { bookHeight, bookSize } from './bookSize.js'

const LEFT = SHELF_INSET
const RIGHT = SHELF_WIDTH - SHELF_INSET
// How close counts as touching.
const TOUCH = 0.5

const widthOf = (book) =>
  bookSize(book.type, book.facing, bookHeight(book.id)).width
const leftOf = (book) => book.mid - book.width / 2
const rightOf = (book) => book.mid + book.width / 2
const lengthOf = (books) =>
  books.reduce((sum, book) => sum + book.width, 0) +
  BOOK_GAP * Math.max(0, books.length - 1)
const fits = (books) => lengthOf(books) <= RIGHT - LEFT + 1e-6

function face(book, facing) {
  book.facing = facing
  book.width = widthOf(book)
}

// Mark which books are touching, and which of those runs lean on an end.
// Read BEFORE anything changes width.
function markRuns(shelf) {
  let run = null
  shelf.forEach((book, i) => {
    const touching =
      i > 0 && leftOf(book) - rightOf(shelf[i - 1]) <= BOOK_GAP + TOUCH
    if (!touching) {
      run = {
        atLeft: leftOf(book) <= LEFT + TOUCH,
        atRight: false,
        from: leftOf(book),
      }
    }
    run.to = rightOf(book)
    run.atRight = run.to >= RIGHT - TOUCH
    book.run = run
  })
}

// Close each run up again. A run leaning on an end stays against it; any
// other stays about the book that is staying put, or else its own middle.
function closeUp(shelf, pivot) {
  for (const run of new Set(shelf.map((book) => book.run))) {
    const books = shelf.filter((book) => book.run === run)
    const total = lengthOf(books)
    let start = (run.from + run.to - total) / 2
    if (run.atLeft) start = LEFT
    else if (run.atRight) start = RIGHT - total
    else if (books.includes(pivot)) {
      const before = books.slice(0, books.indexOf(pivot))
      const offset = before.length ? lengthOf(before) + BOOK_GAP : 0
      start = pivot.mid - pivot.width / 2 - offset
    }
    for (const book of books) {
      book.mid = start + book.width / 2
      start += book.width + BOOK_GAP
    }
  }
}

// Push apart anything that overlaps, working outwards from `pivot`.
function pushApart(shelf, pivot) {
  const at = shelf.indexOf(pivot)
  if (at !== -1) {
    pivot.mid = Math.min(
      RIGHT - pivot.width / 2,
      Math.max(LEFT + pivot.width / 2, pivot.mid),
    )
    for (let i = at + 1; i < shelf.length; i++) {
      const least = rightOf(shelf[i - 1]) + BOOK_GAP + shelf[i].width / 2
      shelf[i].mid = Math.max(shelf[i].mid, least)
    }
    for (let i = at - 1; i >= 0; i--) {
      const most = leftOf(shelf[i + 1]) - BOOK_GAP - shelf[i].width / 2
      shelf[i].mid = Math.min(shelf[i].mid, most)
    }
  }
  // Nothing may hang off either end.
  let limit = RIGHT
  for (let i = shelf.length - 1; i >= 0; i--) {
    shelf[i].mid = Math.min(shelf[i].mid, limit - shelf[i].width / 2)
    limit = leftOf(shelf[i]) - BOOK_GAP
  }
  limit = LEFT
  for (const book of shelf) {
    book.mid = Math.max(book.mid, limit + book.width / 2)
    limit = rightOf(book) + BOOK_GAP
  }
}

function arrange(shelf, pivot) {
  closeUp(shelf, pivot)
  pushApart(shelf, pivot)
}

// Make a shelf fit: turn covers, then send end books away. `keep` are the
// books that may not be touched. Returns the ones sent away, in order,
// each with the end it left from.
function makeRoom(shelf, keep, pivot) {
  const from = pivot.mid
  const far = (book) => Math.abs(book.mid - from)
  const covers = shelf
    .filter((book) => book.facing === 'front' && !keep.has(book))
    .sort((a, b) => far(b) - far(a))
  while (!fits(shelf) && covers.length) face(covers.shift(), 'spine')

  const sent = []
  while (!fits(shelf)) {
    const ends = [
      { book: shelf[0], side: 'left' },
      { book: shelf[shelf.length - 1], side: 'right' },
    ]
      .filter(({ book }) => !keep.has(book))
      .sort((a, b) => far(b.book) - far(a.book))
    if (!ends.length) break
    sent.push(ends[0])
    shelf.splice(shelf.indexOf(ends[0].book), 1)
  }
  return sent
}

// Stand arriving books at the end of a shelf they left the last one from.
// Returns the one against the wall, which the others are pushed away from.
function land(shelf, arrivals) {
  markRuns(shelf)
  const bySide = {
    left: arrivals.filter((a) => a.side === 'left').map((a) => a.book),
    // The first one gone was outermost, so on the right it goes last.
    right: arrivals
      .filter((a) => a.side === 'right')
      .map((a) => a.book)
      .reverse(),
  }
  for (const side of ['left', 'right']) {
    const books = bySide[side]
    if (!books.length) continue
    const atLeft = side === 'left'
    const neighbour = atLeft ? shelf[0] : shelf[shelf.length - 1]
    const leaning = atLeft ? neighbour?.run.atLeft : neighbour?.run.atRight
    const run = leaning
      ? neighbour.run
      : { atLeft, atRight: !atLeft, from: LEFT, to: RIGHT }
    for (const book of books) {
      book.run = run
      book.mid = atLeft ? LEFT + book.width / 2 : RIGHT - book.width / 2
    }
    if (atLeft) shelf.unshift(...books)
    else shelf.push(...books)
  }
  return bySide.left[0] ?? bySide.right[bySide.right.length - 1]
}

// The shelved books, row by row, left to right.
function readShelves(layout, completions, donated) {
  const books = bookcaseItems(completions, layout, donated).filter(
    (item) => item.shelved,
  )
  const shelves = Array.from({ length: shelfRows(books) }, () => [])
  for (const item of books) {
    const book = { id: item.id, type: item.type, mid: item.x * SHELF_WIDTH }
    face(book, item.facing)
    shelves[item.row].push(book)
  }
  shelves.forEach((shelf) => shelf.sort((a, b) => a.mid - b.mid))
  return shelves
}

function findOnShelves(shelves, publicationId) {
  const row = shelves.findIndex((shelf) =>
    shelf.some((book) => book.id === publicationId),
  )
  if (row === -1) {
    throw new Error('No publication on the bookshelf has this id.')
  }
  return { row, book: shelves[row].find((b) => b.id === publicationId) }
}

// Send what a shelf could not hold down one row at a time, as long as each
// arrival crowds out another. Adds the rows it touched to `changed`.
function sendDown(shelves, from, sent, changed) {
  for (let row = from + 1; sent.length; row++) {
    const shelf = (shelves[row] ??= [])
    const arrivals = new Set(sent.map((a) => a.book))
    const pivot = land(shelf, sent)
    sent = makeRoom(shelf, arrivals, pivot)
    arrange(shelf, pivot)
    changed.add(row)
  }
}

function writeShelves(layout, shelves, changed) {
  const next = { ...layout }
  for (const row of changed) {
    for (const book of shelves[row]) {
      next[book.id] = {
        x: Math.min(1, Math.max(0, book.mid / SHELF_WIDTH)),
        row,
        facing: book.facing,
      }
    }
  }
  return next
}

// Turn one shelved book to `facing`. Returns a NEW layout map.
export function turnBook(
  layout,
  completions,
  publicationId,
  facing,
  donated = [],
) {
  if (!BOOK_FACING.includes(facing)) {
    throw new Error(
      `Unknown book facing "${facing}" — expected one of: ` +
        BOOK_FACING.join(', '),
    )
  }
  const shelves = readShelves(layout, completions, donated)
  const { row, book } = findOnShelves(shelves, publicationId)
  markRuns(shelves[row])
  face(book, facing)

  const changed = new Set([row])
  const sent = makeRoom(shelves[row], new Set([book]), book)
  arrange(shelves[row], book)
  sendDown(shelves, row, sent, changed)
  return writeShelves(layout, shelves, changed)
}

// Move one shelved book to where it was let go: `point` is {x, row}, x a
// fraction of the shelf's width. Returns a NEW layout map.
export function moveBook(
  layout,
  completions,
  publicationId,
  point,
  donated = [],
) {
  if (!Number.isFinite(point?.x) || !Number.isFinite(point?.row)) {
    throw new Error('A book place needs an x fraction and a row.')
  }
  const shelves = readShelves(layout, completions, donated)
  const { row: from, book } = findOnShelves(shelves, publicationId)
  const to = Math.min(shelves.length - 1, Math.max(0, Math.round(point.row)))
  const mid = Math.min(
    RIGHT - book.width / 2,
    Math.max(LEFT + book.width / 2, point.x * SHELF_WIDTH),
  )

  // What it was let go over, read while the books still stand as she sees
  // them: the neighbours either side, and whether it covers any of them.
  const others = shelves[to].filter((other) => other !== book)
  const covers = (other) =>
    Math.min(rightOf(other), mid + book.width / 2) -
      Math.max(leftOf(other), mid - book.width / 2) >
    TOUCH
  const before = others.filter((other) => other.mid < mid).at(-1)
  const after = others.find((other) => other.mid >= mid)
  const between = others.some(covers)

  // Lift it out and close the space it left.
  markRuns(shelves[from])
  shelves[from].splice(shelves[from].indexOf(book), 1)
  arrange(shelves[from])
  const changed = new Set([from, to])

  const shelf = shelves[to]
  if (!between) {
    const seat = seatFor(
      shelf.map((b) => ({ ...b, x: b.mid / SHELF_WIDTH, row: to })),
      book,
      { x: mid / SHELF_WIDTH, row: to },
      to + 1,
    )
    // Clear of every book there is always a free place on this row, unless
    // closing up moved one under it — then the push below sorts it out.
    book.mid = seat.row === to ? seat.x * SHELF_WIDTH : mid
    const at = shelf.filter((other) => other.mid < book.mid).length
    shelf.splice(at, 0, book)
    pushApart(shelf, book)
    return writeShelves(layout, shelves, changed)
  }

  const onLeft = before && covers(before)
  if (onLeft) book.mid = rightOf(before) + BOOK_GAP + book.width / 2
  else if (after) book.mid = leftOf(after) - BOOK_GAP - book.width / 2
  else book.mid = mid
  shelf.splice(before ? shelf.indexOf(before) + 1 : 0, 0, book)
  const sent = makeRoom(shelf, new Set([book]), book)
  pushApart(shelf, book)
  sendDown(shelves, to, sent, changed)
  return writeShelves(layout, shelves, changed)
}
