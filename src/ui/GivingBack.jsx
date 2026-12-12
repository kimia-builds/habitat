// GIVING THINGS BACK (T5.6, designed with Kimia 2026-12-12; spec §5b,
// design-notes §13e). Something in the Abode is given back by dragging it
// out of the frame and letting go on the soil below: compost for a flora,
// sell for a curiosity. These are the three pieces of that which are not
// the ground itself:
//
// The bookshelf uses the first two as well: donate (books).
//
//   DropZone  — the soil below the frame. It ALWAYS takes up its room, so
//               the page can be scrolled to it, and is only seen while
//               something is being dragged (or just after a flora crumbles
//               into it). It never moves to meet the pointer.
//   DragGhost — the thing in hand once it has left the frame. The scene
//               clips whatever leaves it, so outside the frame the figure
//               is drawn here instead, riding on the pointer.
//   Crumble   — a composted flora breaking into specks of its own colour
//               that drift up and away.

import { useState } from 'react'
import { COMPOST_CRUMBLE_MS, COMPOST_SPECKS } from '../game/constants.js'

export function DropZone({ zoneRef, label, colour, shown, over, pulsing }) {
  const classes = [
    'abode-giveback',
    shown ? 'shown' : '',
    over ? 'over' : '',
    pulsing ? 'pulsing' : '',
  ]
  return (
    <div
      ref={zoneRef}
      className={classes.filter(Boolean).join(' ')}
      // Hidden from screen readers while it is not there to be seen.
      aria-hidden={shown ? undefined : true}
      style={colour ? { '--giveback-colour': colour } : undefined}
    >
      {label}
    </div>
  )
}

// THE SOIL IS OUT PAST THE FRAME, often off the bottom of the window, and a
// hand holding something cannot also scroll. So a drag that comes this close
// to the window's bottom edge walks the page down, a step at a time.
export const EDGE_SCROLL_ZONE_PX = 70
export const EDGE_SCROLL_STEP_PX = 12
export const EDGE_SCROLL_EVERY_MS = 16

// Is this point of the window on the soil?
export function isOverZone(zone, clientX, clientY) {
  const rect = zone?.getBoundingClientRect()
  if (!rect || rect.width === 0) return false
  return (
    clientX >= rect.left &&
    clientX <= rect.right &&
    clientY >= rect.top &&
    clientY <= rect.bottom
  )
}

// The figure stands with its foot on the pointer, exactly as it does while
// it is dragged inside the frame, so nothing jumps as it crosses the edge.
export function DragGhost({ x, y, width, height, shrunk, children }) {
  return (
    <svg
      className={`abode-ghost abode-flora${shrunk ? ' shrunk' : ''}`}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ left: x - width / 2, top: y - height }}
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

// One random scatter: where each speck starts inside the figure, how far
// it drifts, and how big it is.
function scatter() {
  return Array.from({ length: COMPOST_SPECKS }, () => ({
    startX: (Math.random() - 0.5) * 40,
    startY: (Math.random() - 0.5) * 40,
    driftX: (Math.random() - 0.5) * 120,
    driftY: -(40 + Math.random() * 110),
    size: 3 + Math.random() * 4,
    delay: Math.random() * 0.2,
  }))
}

export function Crumble({ x, y, colour }) {
  const [specks] = useState(scatter)
  return (
    <div
      className="abode-crumble"
      aria-hidden="true"
      style={{
        left: x,
        top: y,
        color: colour,
        '--crumble-ms': `${COMPOST_CRUMBLE_MS}ms`,
      }}
    >
      {specks.map((speck, index) => (
        <span
          key={index}
          style={{
            left: speck.startX,
            top: speck.startY,
            width: speck.size,
            height: speck.size,
            animationDelay: `${speck.delay * COMPOST_CRUMBLE_MS}ms`,
            '--drift-x': `${speck.driftX}px`,
            '--drift-y': `${speck.driftY}px`,
          }}
        />
      ))}
    </div>
  )
}
