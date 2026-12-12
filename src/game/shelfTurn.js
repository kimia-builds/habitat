// Turning a book between spine and cover, and what that does to the shelf
// (T5.7, Kimia's rules of 2026-12-12). Pure logic, like bookcase.js.
//
//   - A cover pushes its neighbours aside; a spine lets them slide back
//     in snug. Books that were touching stay touching.
//   - A full shelf: other covers turn to spine, furthest from the clicked
//     book first, only as many as needed.
//   - Still no room: the end book furthest from the clicked one drops to
//     the shelf below, landing at the same end it left, and pushes that
//     shelf along (the same rules then apply there).
//   - Off the bottom shelf, a book goes to the highest shelf with room.
//   - Nothing undoes itself when the cover is turned back.
//
// Lengths in here are the shelf drawing's own units, not fractions.

import {
  BOOK_FACING,
  BOOK_GAP,
  SHELF_BASELINES,
  SHELF_INSET,
  SHELF_WIDTH,
  bookcaseItems,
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

function nearestShelf(y) {
  return SHELF_BASELINES.reduce(
    (best, line, row) =>
      Math.abs(line - y) < Math.abs(SHELF_BASELINES[best] - y) ? row : best,
    0,
  )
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

// Close each run up again, then push apart anything that overlaps, working
// outwards from the book that stays put (`pivot`).
function arrange(shelf, pivot) {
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
  const shelves = SHELF_BASELINES.map(() => [])
  for (const item of bookcaseItems(completions, layout, donated)) {
    if (!item.shelved) continue
    const book = { id: item.id, type: item.type, mid: item.x * SHELF_WIDTH }
    face(book, item.facing)
    shelves[nearestShelf(item.y)].push(book)
  }
  shelves.forEach((shelf) => shelf.sort((a, b) => a.mid - b.mid))

  const start = shelves.findIndex((shelf) =>
    shelf.some((book) => book.id === publicationId),
  )
  if (start === -1) {
    throw new Error('No publication on the bookshelf has this id.')
  }
  const clicked = shelves[start].find((book) => book.id === publicationId)
  markRuns(shelves[start])
  face(clicked, facing)

  const changed = new Set([start])
  let sent = makeRoom(shelves[start], new Set([clicked]), clicked)
  arrange(shelves[start], clicked)

  // Down one shelf at a time, as long as each arrival crowds out another.
  for (let row = start + 1; sent.length && row < shelves.length; row++) {
    const shelf = shelves[row]
    const arrivals = new Set(sent.map((a) => a.book))
    const pivot = land(shelf, sent)
    sent = makeRoom(shelf, arrivals, pivot)
    arrange(shelf, pivot)
    changed.add(row)
  }

  // Off the bottom: the highest shelf with room (or, with none anywhere,
  // the bottom shelf keeps it, crowded).
  for (const arrival of sent) {
    let row = shelves.findIndex((shelf) => fits([...shelf, arrival.book]))
    if (row === -1) row = shelves.length - 1
    const pivot = land(shelves[row], [arrival])
    arrange(shelves[row], pivot)
    changed.add(row)
  }

  const next = { ...layout }
  for (const row of changed) {
    for (const book of shelves[row]) {
      next[book.id] = {
        x: Math.min(1, Math.max(0, book.mid / SHELF_WIDTH)),
        y: SHELF_BASELINES[row],
        facing: book.facing,
      }
    }
  }
  return next
}
