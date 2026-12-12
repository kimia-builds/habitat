/*
 * bookArt.jsx — how a publication is drawn (the "books update", 2026-12-12)
 * =============================================================================
 * Kimia's C1 look (design-bible §10b): a faint block of one of the six charm
 * colours with a clean full-colour edge and solid artwork, no glow. The type
 * is told apart by shape and spine thickness:
 *
 *   magazine    8 thick, square corners, one fold, staples
 *   novel      15 thick, rounded corners, one fold
 *   dictionary 27 thick, round spine, square cover, double fold and lines
 *
 * Colour, height and artwork are picked from the publication's own id, so
 * nothing new is stored and a book never changes. The artwork itself is in
 * bookDesigns.jsx. A book is drawn around its anchor (bottom centre at 0, 0),
 * so it is just moved into place.
 * =========================================================================== */

import { useId } from 'react'
import {
  BOOK_HEIGHTS,
  SPINE_WIDTHS,
  bookHeight,
  bookSize,
  hashId,
} from '../game/bookSize.js'
import { COVER_ART, SPINE_ART } from './bookDesigns.jsx'

export { BOOK_HEIGHTS, SPINE_WIDTHS, bookSize }

// The six charm colours, by their names in tokens.css.
export const BOOK_COLOURS = [
  'var(--charm-crown)',
  'var(--charm-cherry)',
  'var(--charm-shell)',
  'var(--charm-anchor)',
  'var(--charm-shield)',
  'var(--charm-key)',
]
const CORNERS = {
  magazine: { spine: 0, front: 0 },
  novel: { spine: 3, front: 5 },
  dictionary: { spine: 10, front: 0 },
}

// The artwork, colour and height one publication keeps for ever.
export function bookLook(id) {
  const h = hashId(id)
  return {
    design: h % 6,
    colour: BOOK_COLOURS[(h >>> 8) % 6],
    height: bookHeight(id),
  }
}

// Folds, staples and double lines, placed for this book's own height.
function structure(type, front, w, h) {
  const thin = (d) => (
    <path d={d} fill="none" stroke="currentColor" strokeWidth="1.5" />
  )
  const staples = (from, to) => (
    <path
      d={`M${from} 18H${to}M${from} ${h - 18}H${to}`}
      stroke="currentColor"
      strokeWidth="3"
    />
  )
  if (type === 'magazine') {
    if (!front) return staples(0, w)
    return (
      <>
        {thin(`M8 0V${h}`)}
        {staples(4, 12)}
      </>
    )
  }
  if (type === 'novel') return thin(front ? `M8 0V${h}` : `M0 ${h - 10}H${w}`)
  const lines = (from, ys) => ys.map((y) => `M${from} ${y}H${w}`).join('')
  return thin(
    front
      ? `M8 0V${h}M13 0V${h}` + lines(13, [14, 19, h - 19, h - 14])
      : lines(0, [18, 23, h - 23, h - 18]),
  )
}

// Where the artwork sits on a book that is taller or shorter than the sheet
// it was drawn on. Lines that run into a fold or an edge must still reach it
// (Kimia: no near-misses).
function artTransform(type, front, design, w, h) {
  if (front) {
    const fold = type === 'dictionary' ? 13 : 8
    const across = (w - fold) / (66 - fold)
    return `translate(${fold} 0) scale(${across} ${h / 100}) translate(${-fold} 0)`
  }
  if (type === 'novel') {
    if (design === 0) return `translate(0 ${h - 100})` // dunes sit on the fold
    if (design === 4) return `scale(1 ${(h - 10) / 90})` // the S runs the length
    return undefined // novel emblems hang from the top
  }
  return `translate(0 ${(h - 100) / 2})`
}

// One book in its own frame, top-left at (-width/2, -height).
export function Book({ type, facing, id }) {
  const clip = `book-${useId().replace(/:/g, '')}`
  const { design, colour, height: h } = bookLook(id)
  const front = facing === 'front'
  const w = bookSize(type, facing, h).width
  const rx = CORNERS[type][front ? 'front' : 'spine']
  const art = (front ? COVER_ART : SPINE_ART)[type][design]
  // A novel spine's artwork stops at its fold.
  const clipHeight = !front && type === 'novel' ? h - 10 : h
  const frame = { width: w, height: h, rx }
  return (
    <g
      className="book-art"
      transform={`translate(${-w / 2} ${-h})`}
      style={{ color: colour }}
    >
      {front && (
        // The light the lifted cover throws to its right.
        <filter
          id={`${clip}-glow`}
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
          colorInterpolationFilters="sRGB"
        >
          <feDropShadow dx="5" dy="0" stdDeviation="7" floodColor={colour} />
        </filter>
      )}
      <g
        className="book-cover"
        style={front ? { '--lift-glow': `url(#${clip}-glow)` } : undefined}
      >
        {front && (
          // The pages, seen only when the cover lifts.
          <g className="book-pages">
            <rect {...frame} fill="var(--bg)" />
            <rect {...frame} fill="var(--text)" fillOpacity="0.12" />
            <path
              d={`M${w - 6} 6V${h - 6}M${w - 3} 8V${h - 8}`}
              stroke="currentColor"
            />
          </g>
        )}
        <g className="book-leaf">
          {/* Opaque underneath, so a book behind never shows through. */}
          <rect {...frame} fill="var(--bg)" />
          <rect {...frame} fill="currentColor" fillOpacity="0.14" />
          <clipPath id={clip}>
            <rect {...frame} height={clipHeight} />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            <g transform={artTransform(type, front, design, w, h)}>{art}</g>
          </g>
          {structure(type, front, w, h)}
          <rect
            className="book-edge"
            {...frame}
            fill="none"
            stroke="currentColor"
          />
        </g>
      </g>
    </g>
  )
}
