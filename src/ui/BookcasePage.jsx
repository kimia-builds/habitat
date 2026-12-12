// The Bookcase (T4.2): ONE CONSTANT BOOKSHELF — the same frame and
// planks whether it holds one publication or a hundred, bare shelves
// with no prose and no count when empty (Kimia's decisions 2026-07-19).
// Publications are floating objects: drag them anywhere on the shelf
// and arrange them freely; the arrangement is remembered (storage v5,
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
// Publications stay generic ("a novel") until T6.1 names them. No found
// dates anywhere (Kimia's call, 2026-07-19).

import { useRef, useState } from 'react'
import { arrivalLabel } from './arrivalText.js'
import { Book, bookLook, bookSize } from './bookArt.jsx'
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
const PLANK_INSET = 10
// The share of a face-out cover, from its left, that turns it back to a
// spine; the rest of it reads.
const TURN_SHARE = 0.7
// A thin spine is still given this much width to press.
const MIN_HIT_WIDTH = 14

// A press becomes a drag once the pointer travels this many pixels;
// anything shorter is a click (the spine ↔ front toggle).
const DRAG_THRESHOLD_PX = 4

function clampUnit(value) {
  return Math.min(1, Math.max(0, value))
}

function BookcasePage({ items, onMove, onFace, onRead, onBack }) {
  const { t } = useText()
  const svgRef = useRef(null)
  // The book currently being dragged, at its live position — plain
  // component state; the place is committed to storage on pointer-up.
  const [drag, setDrag] = useState(null)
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

  // One press on one book: watch the pointer on the WINDOW (so a drag
  // can leave the book and still track), decide at release whether it
  // was a drag or a click. Closures, not effects — no stale state, and
  // the side effects fire exactly once, at pointer-up.
  // `tap` is what a press that never became a drag does.
  function handlePointerDown(item, event, tap) {
    if (event.button) return // left / primary only
    const press = {
      id: item.id,
      startX: event.clientX,
      startY: event.clientY,
      x: item.x,
      y: item.y,
      dragging: false,
    }
    function move(moveEvent) {
      const distance = Math.hypot(
        moveEvent.clientX - press.startX,
        moveEvent.clientY - press.startY,
      )
      if (!press.dragging && distance < DRAG_THRESHOLD_PX) return
      const point = pointToFraction(moveEvent)
      press.dragging = true
      if (point) {
        press.x = point.x
        press.y = point.y
      }
      setDrag({ id: press.id, x: press.x, y: press.y })
    }
    function up() {
      window.removeEventListener('pointermove', move)
      setDrag(null)
      if (press.dragging) {
        onMove(press.id, { x: clampUnit(press.x), y: clampUnit(press.y) })
      } else {
        tap()
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up, { once: true })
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
    return drag && drag.id === item.id ? drag : item
  }

  // Render order is the only z-index: spines first, face-out covers
  // after them, the dragged book on top of everything. Nothing about
  // order is ever stored.
  const idle = items.filter((item) => !drag || item.id !== drag.id)
  const spines = idle.filter((item) => item.facing === 'spine')
  const fronts = idle.filter((item) => item.facing === 'front')
  const dragged = drag ? items.find((item) => item.id === drag.id) : null
  const ordered = [...spines, ...fronts, ...(dragged ? [dragged] : [])]

  return (
    <section className="bookcase-page">
      <h2 className="page-title">{t('page.bookcase')}</h2>
      <div className="page-box">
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
                  className={`book book-${item.type}`}
                  role="button"
                  tabIndex={0}
                  aria-label={label}
                  transform={`translate(${place.x * WIDTH} ${place.y * HEIGHT})`}
                  onPointerDown={(event) =>
                    handlePointerDown(item, event, () => turn(item))
                  }
                  onKeyDown={(event) => handleKeyDown(event, () => turn(item))}
                >
                  {/* Keyed by facing so each turn starts the motion afresh. */}
                  <g
                    key={item.facing}
                    className={turned === item.id ? 'book-turn' : undefined}
                    onAnimationEnd={() => setTurned(null)}
                  >
                    <Book type={item.type} facing={item.facing} id={item.id} />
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
        <button className="pebble" onClick={onBack}>
          ← <span>{t('nav.backToHabits')}</span>
        </button>
      </div>
    </section>
  )
}

export default BookcasePage
