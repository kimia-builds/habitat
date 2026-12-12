// A KEEPSAKE, DRAWN (T5.3l) — the twin of Flora.jsx, by the same recipe: the
// shape's own light blurred behind it, then the solid body. Its shape follows
// the mother tree it came from (keepsakeShapes.js); its colour is one of four,
// dealt from the save's seed (keepsakeColours.js).

import { randomUnit } from '../game/drops.js'
import { floraHeight, KEEPSAKE_TIMES_FLORA } from './floraCanon.js'
import { FLORA_PARTY_DARK } from './floraColours.js'
import { objectUnitScale } from './objectCanon.js'
import { KEEPSAKE_COLOURS } from './keepsakeColours.js'
import { KEEPSAKE_SHAPES } from './keepsakeShapes.js'

const GLOW_FRACTION = 0.017

export function keepsakeColour(findId, worldSeed) {
  const roll = randomUnit(`${worldSeed}|keepsake-colour|${findId}`)
  return KEEPSAKE_COLOURS[Math.floor(roll * KEEPSAKE_COLOURS.length)].hex
}

// Its longest side is KEEPSAKE_TIMES_FLORA times a small flora's height,
// unless it was bought at a chosen size (in Abode pixels, like any object).
export function keepsakeBox(region, base, size) {
  const { w, h } = KEEPSAKE_SHAPES[region].viewBox
  const longest = size
    ? size * objectUnitScale(base)
    : floraHeight('small', base) * KEEPSAKE_TIMES_FLORA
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
  // Only a keepsake bought at the Market has these two.
  colour,
  size,
  ...rest
}) {
  const { viewBox, d } = KEEPSAKE_SHAPES[region]
  const hex = colour ?? keepsakeColour(findId, worldSeed)
  const paint = dark ? FLORA_PARTY_DARK : hex
  const box = keepsakeBox(region, base, size)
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
