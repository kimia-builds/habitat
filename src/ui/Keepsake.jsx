// A KEEPSAKE, DRAWN (T5.3l) — the twin of Flora.jsx, by the same recipe: the
// shape's own light blurred behind it, then the solid body. Its shape follows
// the mother tree it came from (keepsakeShapes.js); its colour is one of four,
// dealt from the save's seed (keepsakeColours.js).

import { randomUnit } from '../game/drops.js'
import { floraHeight } from './floraCanon.js'
import { FLORA_PARTY_DARK } from './floraColours.js'
import { KEEPSAKE_COLOURS } from './keepsakeColours.js'
import { KEEPSAKE_SHAPES } from './keepsakeShapes.js'

const GLOW_FRACTION = 0.017

export function keepsakeColour(findId, worldSeed) {
  const roll = randomUnit(`${worldSeed}|keepsake-colour|${findId}`)
  return KEEPSAKE_COLOURS[Math.floor(roll * KEEPSAKE_COLOURS.length)].hex
}

// A keepsake's size is not decided yet: for now its LONGEST side matches the
// height of a small flora (Kimia, 2026-12-12), so a wide one cannot sprawl.
export function keepsakeBox(region, base) {
  const { w, h } = KEEPSAKE_SHAPES[region].viewBox
  const longest = floraHeight('small', base)
  const scale = longest / Math.max(w, h)
  return { width: w * scale, height: h * scale }
}

function Keepsake({
  findId,
  region,
  worldSeed,
  base,
  unit = '',
  idPrefix = '',
  className = '',
  dark = false,
  ...rest
}) {
  const { viewBox, d } = KEEPSAKE_SHAPES[region]
  const hex = keepsakeColour(findId, worldSeed)
  const paint = dark ? FLORA_PARTY_DARK : hex
  const box = keepsakeBox(region, base)
  const id = `keepsake-${idPrefix}${region}`
  return (
    <svg
      viewBox={`0 0 ${viewBox.w} ${viewBox.h}`}
      width={`${box.width}${unit}`}
      height={`${box.height}${unit}`}
      className={`flora keepsake ${dark ? 'flora-dark' : ''} ${className}`
        .replace(/\s+/g, ' ')
        .trim()}
      style={{ color: paint }}
      aria-hidden="true"
      {...rest}
    >
      {!dark && (
        <>
          <defs>
            <filter
              id={`${id}-glow`}
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
            >
              <feGaussianBlur stdDeviation={viewBox.w * GLOW_FRACTION} />
            </filter>
          </defs>
          <path d={d} fill={hex} opacity="0.8" filter={`url(#${id}-glow)`} />
        </>
      )}
      <path d={d} fill={paint} />
    </svg>
  )
}

export default Keepsake
