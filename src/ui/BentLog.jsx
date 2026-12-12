/*
 * BentLog.jsx — the curved bark log, on trial (T5.3j, 2026-12-12)
 * =============================================================================
 * The straight log, bent. It is cut into thin slices and each slice is turned a
 * little further along the curve, so the grain bends WITH the log. (Bending
 * only the outline would leave the grain running straight across it.) Every
 * slice wears the same filter as the straight log, so the surface matches.
 * =========================================================================== */

import { objectDrawnBox } from './objectCanon.js'
import { wobblyRect } from './handDrawn.js'

const SLICES = 48
const OVERLAP = 1.5 // drawing units, so no hairline shows between slices
const PAD = 8 // room either side of the log for its hand-drawn wobble

// Where each slice sits: walk down the log's middle line, turning as we go.
// `angleAt(t)` is the lean in degrees at a fraction t of the way down.
function walk(length, angleAt) {
  const step = length / SLICES
  let x = 0
  let y = 0
  return Array.from({ length: SLICES }, (_, i) => {
    const angle = angleAt((i + 0.5) / SLICES)
    const rad = (angle * Math.PI) / 180
    const dx = -Math.sin(rad) * step
    const dy = Math.cos(rad) * step
    const middle = { x: x + dx / 2, y: y + dy / 2, angle }
    x += dx
    y += dy
    return middle
  })
}

function BentLog({ id, angleAt, filterId }) {
  const { w, h } = objectDrawnBox('column-tall')
  const outline = wobblyRect({ w, h, r: w * 0.35, seed: 77, amp: 2.5 })
  const step = h / SLICES
  const slices = walk(h, angleAt)

  // The frame that holds the bent shape: the reach of every slice's two ends.
  const ends = slices.flatMap(({ x, y, angle }) => {
    const rad = (angle * Math.PI) / 180
    return [-w / 2, w / 2].map((d) => ({
      x: x + d * Math.cos(rad),
      y: y + d * Math.sin(rad),
    }))
  })
  const xs = ends.map((p) => p.x)
  const ys = ends.map((p) => p.y)
  const left = Math.min(...xs) - step
  const top = Math.min(...ys) - step
  const width = Math.max(...xs) + step - left
  const height = Math.max(...ys) + step - top

  return (
    <svg
      viewBox={`${left} ${top} ${width} ${height}`}
      width={width}
      height={height}
      style={{ overflow: 'visible' }}
      aria-hidden="true"
    >
      <clipPath id={id}>
        <path d={outline} />
      </clipPath>
      {slices.map(({ x, y, angle }, i) => (
        <g
          key={i}
          transform={`translate(${x} ${y}) rotate(${angle}) translate(${-w / 2} ${-(i + 0.5) * step})`}
        >
          <g clipPath={`url(#${id})`}>
            <rect
              x={-PAD}
              y={i * step - OVERLAP / 2 - (i === 0 ? PAD : 0)}
              width={w + 2 * PAD}
              height={
                step +
                OVERLAP +
                (i === 0 ? PAD : 0) +
                (i === SLICES - 1 ? PAD : 0)
              }
              filter={`url(#${filterId})`}
            />
          </g>
        </g>
      ))}
    </svg>
  )
}

export default BentLog
