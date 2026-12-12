// The Bookcase (T4.2): ONE CONSTANT BOOKSHELF — the same frame and
// planks whether it holds one publication or a hundred, bare shelves
// with no prose and no count when empty (Kimia's decisions 2026-07-19).
// Drag books to arrange them: one let go of snaps like a magnet onto the
// nearest shelf and against the nearest book or end (T5.7), moving as a
// habit tile does. The arrangement is remembered (storage v5,
// game/bookcase.js — and an undo of the dropping completion quietly
// takes the book and its place with it).
//
// Each book stands two ways, remembered per book:
//   spine  — the everyday way, slim, shelved
//   front  — clicked to stand face-out. The right 30% of the cover lifts
//            it a crack and opens the T3.5 spread popup for reading; a
//            click on the rest turns it back (Kimia 2026-12-12, replacing
//            the eye button)
// Reading itself is tracked NOWHERE (spec 2026-07-19): the popup opens
// and closes, and not a byte of it is stored.
//
// The books are drawn in bookArt.jsx (the "books update", 2026-12-12).
//
// NEW BOOKS (T5.7) wait above the shelf, glowing, as new flora wait above
// the Abode's ground: keep it (it glides down to the nearest free space,
// then stops glowing) or read it first.
//
// DONATING (T5.6): drag a book out of the frame and let go on the soil
// below. It behaves as giving back does in the Abode. No undo.
//
// Publications stay generic ("a novel") until T6.1 names them. No found
// dates anywhere (Kimia's call, 2026-07-19).

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { DROP_SETTLE_MS } from '../game/constants.js'
import { seatFor, SHELF_INSET } from '../game/bookcase.js'
import { arrivalLabel } from './arrivalText.js'
import { Book, bookLook, bookSize } from './bookArt.jsx'
import BookFigure from './BookFigure.jsx'
import {
  DragGhost,
  DropZone,
  EDGE_SCROLL_EVERY_MS,
  EDGE_SCROLL_STEP_PX,
  EDGE_SCROLL_ZONE_PX,
  isOverZone,
} from './GivingBack.jsx'
import { useText } from './language.jsx'
import { CANVAS_HEIGHT, CANVAS_VIEWBOX, CANVAS_WIDTH } from './worldCanvas.js'

// The drawing frame (T5.4, 2026-08-21): the shared world-page canvas, a
// fixed 1000 x 600 pixels that never shrinks to fit a window — see
// worldCanvas.js. The bookshelf is constant — it never grows or
// reshapes; crowding is solved by Kimia's own arranging, not by the
// shelf. Shelf plank baselines sit at the fractions game/bookcase.js
// exports (1/3, 2/3, 0.99) so default slots land exactly on planks.
//
// One unit here is one pixel, which it was not before: the shelf used
// to be a 240-unit drawing stretched to fill the text column.
const WIDTH = CANVAS_WIDTH
const HEIGHT = CANVAS_HEIGHT
const PLANKS = [HEIGHT / 3, (HEIGHT * 2) / 3, HEIGHT * 0.99]

// How far the shelf lines stop short of the drawing's sides.
const PLANK_INSET = SHELF_INSET
// The share of a face-out cover, from its left, that turns it back to a
// spine; the rest of it reads.
const TURN_SHARE = 0.7
// A thin spine is still given this much width to press.
const MIN_HIT_WIDTH = 14

// A press becomes a drag once the pointer travels this many pixels;
// anything shorter is a click (the spine ↔ front toggle).
const DRAG_THRESHOLD_PX = 4
// The size of a waiting book's picture: rem per drawing unit.
const WAITING_REM = 0.035
// Room round the dragged book for its edge.
const GHOST_MARGIN = 8

function clampUnit(value) {
  return Math.min(1, Math.max(0, value))
}

function BookcasePage({
  items,
  onMove,
  onFace,
  onRead,
  onKeep,
  onDonate,
  onBack,
}) {
  const { t } = useText()
  const shelved = items.filter((item) => item.shelved)
  const waiting = items.filter((item) => !item.shelved)
  const svgRef = useRef(null)
  // A book just kept, for the one moment it is drawn at the top of the
  // frame before it glides down to its place.
  const [arriving, setArriving] = useState(null)
  useLayoutEffect(() => {
    if (!arriving) return
    // Make the browser take in the starting place before moving it.
    svgRef.current?.getBoundingClientRect()
    setArriving(null)
  }, [arriving])

  // Keep a waiting book, aiming from straight below where it waits.
  function keep(item, event) {
    const shelf = svgRef.current?.getBoundingClientRect()
    const figure = event.currentTarget
      .closest('li')
      ?.querySelector('svg')
      ?.getBoundingClientRect()
    const x =
      shelf?.width && figure?.width
        ? clampUnit((figure.left + figure.width / 2 - shelf.left) / shelf.width)
        : 0
    setArriving({ id: item.id, x, y: bookLook(item.id).height / HEIGHT })
    setSettling(item.id)
    onKeep(item.id, x)
  }
  const zoneRef = useRef(null)
  // Tidies up a drag still in the air if the page is left mid-drag.
  const endDragRef = useRef(null)
  useEffect(() => () => endDragRef.current?.(), [])
  // The book currently being dragged, at its live position — plain
  // component state; the place is committed to storage on pointer-up.
  const [drag, setDrag] = useState(null)
  // The book just let go of: still lifted and lit while it glides into
  // its snapped place, as a dropped habit tile is.
  const [settling, setSettling] = useState(null)
  useEffect(() => {
    if (!settling) return
    const timer = setTimeout(() => setSettling(null), DROP_SETTLE_MS)
    return () => clearTimeout(timer)
  }, [settling])
  // The book that has just been turned, so only a turn animates — never
  // the shelf opening. Cleared when its animation ends.
  const [turned, setTurned] = useState(null)

  // Where the pointer sits in shelf-interior fractions, or null when
  // the frame can't be measured (jsdom in tests) — clicks must still
  // work there, so only the drag uses this.
  function pointToFraction(event) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return null
    return {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    }
  }

  // Where the book is DRAWN, which trails the hand: as with the habit
  // tiles, the landing follows what the eye sees. Null when nothing can
  // be measured (jsdom).
  function drawnPlace(element) {
    const shelf = svgRef.current?.getBoundingClientRect()
    const book = element?.getBoundingClientRect()
    if (!shelf?.width || !book?.width) return null
    return {
      x: (book.left + book.width / 2 - shelf.left) / shelf.width,
      y: (book.bottom - shelf.top) / shelf.height,
    }
  }

  // The dragged book's snapped place among all the others.
  function snapped(id, point) {
    const self = shelved.find((item) => item.id === id)
    return seatFor(shelved, self, point)
  }

  // One press on one book: watch the pointer on the WINDOW (so a drag
  // can leave the book and still track), decide at release whether it
  // was a drag or a click. Closures, not effects — no stale state, and
  // the side effects fire exactly once, at pointer-up.
  // `tap` is what a press that never became a drag does.
  function handlePointerDown(item, event, tap) {
    if (event.button) return // left / primary only
    event.preventDefault() // a drag across the page never selects its text
    // The book's hit area — the read zone's presses start there too.
    const hit = event.currentTarget.closest('.book')?.querySelector('.book-hit')
    // How far from the book's foot it was taken hold of, so picking it
    // up never makes it jump to the pointer.
    const start = pointToFraction(event)
    const grab = start
      ? { x: start.x - item.x, y: start.y - item.y }
      : { x: 0, y: 0 }
    const press = {
      id: item.id,
      startX: event.clientX,
      startY: event.clientY,
      clientX: event.clientX,
      clientY: event.clientY,
      x: item.x,
      y: item.y,
      dragging: false,
    }
    let scrollTimer = null
    function show() {
      const point = pointToFraction(press)
      if (point) {
        press.x = point.x - grab.x
        press.y = point.y - grab.y
      }
      setDrag({
        id: press.id,
        x: press.x,
        y: press.y,
        clientX: press.clientX,
        clientY: press.clientY,
        // By the pointer, not the book's foot: the pointer is what
        // reaches the donate space.
        outside:
          !!point && (point.x < 0 || point.x > 1 || point.y < 0 || point.y > 1),
        over: isOverZone(zoneRef.current, press.clientX, press.clientY),
      })
    }
    function edgeScroll() {
      if (press.clientY < window.innerHeight - EDGE_SCROLL_ZONE_PX) return
      const before = window.scrollY
      window.scrollBy(0, EDGE_SCROLL_STEP_PX)
      if (window.scrollY !== before) show()
    }
    function move(moveEvent) {
      press.clientX = moveEvent.clientX
      press.clientY = moveEvent.clientY
      const distance = Math.hypot(
        press.clientX - press.startX,
        press.clientY - press.startY,
      )
      if (!press.dragging) {
        if (distance < DRAG_THRESHOLD_PX) return
        press.dragging = true
        setSettling(null)
        scrollTimer = setInterval(edgeScroll, EDGE_SCROLL_EVERY_MS)
      }
      show()
    }
    function end() {
      clearInterval(scrollTimer)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      endDragRef.current = null
    }
    function up(upEvent) {
      end()
      setDrag(null)
      if (!press.dragging) {
        tap()
      } else if (
        isOverZone(zoneRef.current, upEvent.clientX, upEvent.clientY)
      ) {
        onDonate(press.id)
      } else {
        const point = pointToFraction(upEvent)
        const inside =
          !!point &&
          point.x >= 0 &&
          point.x <= 1 &&
          point.y >= 0 &&
          point.y <= 1
        const letGo = (inside && drawnPlace(hit)) || {
          x: clampUnit(press.x),
          y: clampUnit(press.y),
        }
        setSettling(press.id)
        onMove(press.id, snapped(press.id, letGo))
      }
    }
    // A press the browser cancels changes nothing at all.
    function cancel() {
      end()
      setDrag(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    endDragRef.current = end
  }

  function turn(item) {
    setTurned(item.id)
    onFace(item.id, item.facing === 'spine' ? 'front' : 'spine')
  }

  function handleKeyDown(event, action) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    event.stopPropagation()
    action()
  }

  // Where a book stands right now: its live drag position while
  // dragged, its resolved place otherwise.
  function placeOf(item) {
    if (arriving?.id === item.id) return arriving
    return drag && drag.id === item.id ? drag : item
  }

  // Render order is the only z-index: spines first, face-out covers
  // after them, the dragged book on top of everything. Nothing about
  // order is ever stored.
  // A book just dropped stays on top until it has landed — moving it in
  // the drawing order mid-glide would cut the glide short.
  const onTop = drag?.id ?? settling
  const idle = shelved.filter((item) => item.id !== onTop)
  const spines = idle.filter((item) => item.facing === 'spine')
  const fronts = idle.filter((item) => item.facing === 'front')
  const dragged = drag ? shelved.find((item) => item.id === drag.id) : null
  const top = shelved.find((item) => item.id === onTop)
  const ordered = [...spines, ...fronts, ...(top ? [top] : [])]
  // Outside the frame the scene clips the book, so it is drawn again on
  // the pointer.
  const ghost = dragged && drag.outside ? dragged : null
  const ghostSize = ghost
    ? bookSize(ghost.type, ghost.facing, bookLook(ghost.id).height)
    : null

  return (
    <section className="bookcase-page">
      <h2 className="page-title">{t('page.bookcase')}</h2>
      <div className="page-box">
        {waiting.length > 0 && (
          <>
            <h3>{t('abode.waitingToDecide')}</h3>
            <ul className="abode-list" aria-label={t('abode.waitingToDecide')}>
              {waiting.map((item) => {
                const label = arrivalLabel({ key: item.type }, t)
                return (
                  <li key={item.id} className="abode-row book-waiting">
                    <span
                      className="book-waiting-figure"
                      style={{ '--book-lit': bookLook(item.id).colour }}
                    >
                      <BookFigure
                        type={item.type}
                        id={item.id}
                        remPerUnit={WAITING_REM}
                      />
                    </span>
                    <span className="abode-name">{label}</span>
                    <button
                      className="pebble arrival-choice"
                      onClick={(event) => keep(item, event)}
                    >
                      {t('bookcase.keep')}
                    </button>
                    <button
                      className="pebble arrival-choice"
                      onClick={() => onRead(item)}
                    >
                      {t('bookcase.readNew')}
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}
        {/* The same window onto the same fixed canvas the Abode uses
          (T5.4): the shelf is 1000 x 600 whatever the window is, and a
          narrow window scrolls sideways rather than squeezing it. */}
        <div className="world-canvas-window">
          <svg
            ref={svgRef}
            className="bookshelf-svg world-canvas"
            viewBox={CANVAS_VIEWBOX}
            role="group"
            aria-label={t('bookcase.shelf')}
          >
            {/* The constant bookshelf: three plain lines. */}
            {PLANKS.map((y) => (
              <line
                key={y}
                className="bookshelf-plank"
                x1={PLANK_INSET}
                y1={y}
                x2={WIDTH - PLANK_INSET}
                y2={y}
              />
            ))}
            {ordered.map((item) => {
              const label = arrivalLabel({ key: item.type }, t)
              const place = placeOf(item)
              const { width, height } = bookSize(
                item.type,
                item.facing,
                bookLook(item.id).height,
              )
              const hitWidth = Math.max(width, MIN_HIT_WIDTH)
              const front = item.facing === 'front'
              return (
                <g
                  key={item.id}
                  className={[
                    'book',
                    `book-${item.type}`,
                    dragged === item && 'book--dragging',
                    settling === item.id && 'book--settling',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  role="button"
                  tabIndex={0}
                  aria-label={label}
                  style={{
                    transform: `translate(${place.x * WIDTH}px, ${place.y * HEIGHT}px)`,
                    '--book-lit': bookLook(item.id).colour,
                  }}
                  visibility={ghost === item ? 'hidden' : undefined}
                  onPointerDown={(event) =>
                    handlePointerDown(item, event, () => turn(item))
                  }
                  onKeyDown={(event) => handleKeyDown(event, () => turn(item))}
                >
                  <g className="book-lift">
                    {/* Keyed by facing so each turn starts the motion afresh. */}
                    <g
                      key={item.facing}
                      className={turned === item.id ? 'book-turn' : undefined}
                      onAnimationEnd={() => setTurned(null)}
                    >
                      <Book
                        type={item.type}
                        facing={item.facing}
                        id={item.id}
                      />
                    </g>
                  </g>
                  <rect
                    className="book-hit"
                    x={-hitWidth / 2}
                    y={-height}
                    width={hitWidth}
                    height={height}
                  />
                  {front && (
                    <rect
                      className="book-read-zone"
                      x={width * (TURN_SHARE - 0.5)}
                      y={-height}
                      width={width * (1 - TURN_SHARE)}
                      height={height}
                      role="button"
                      tabIndex={0}
                      aria-label={t('bookcase.read', { label })}
                      onPointerDown={(event) => {
                        event.stopPropagation()
                        handlePointerDown(item, event, () => onRead(item))
                      }}
                      onKeyDown={(event) =>
                        handleKeyDown(event, () => onRead(item))
                      }
                    />
                  )}
                </g>
              )
            })}
          </svg>
        </div>
        <DropZone
          zoneRef={zoneRef}
          label={t('bookcase.donate')}
          shown={!!dragged}
          over={!!dragged && drag.over}
        />
        {ghost && (
          <DragGhost
            x={drag.clientX}
            y={drag.clientY}
            width={ghostSize.width + GHOST_MARGIN}
            height={ghostSize.height + GHOST_MARGIN}
            shrunk={drag.over}
          >
            <g
              transform={`translate(${(ghostSize.width + GHOST_MARGIN) / 2} ${
                ghostSize.height + GHOST_MARGIN
              })`}
            >
              <Book type={ghost.type} facing={ghost.facing} id={ghost.id} />
            </g>
          </DragGhost>
        )}
        <button className="pebble" onClick={onBack}>
          ← <span>{t('nav.backToHabits')}</span>
        </button>
      </div>
    </section>
  )
}

export default BookcasePage
