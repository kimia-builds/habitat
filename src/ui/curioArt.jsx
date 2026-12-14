/*
 * curioArt.jsx — the curiosities that are whole little drawings rather than one
 * textured outline (T5.3m, each judged by Kimia on the workbench, 2026-12-13).
 * Every one is drawn in a 130 x 130 frame and scaled to its size by
 * Curiosity.jsx. Solid things wear a grain and have no dark dividing lines;
 * line things use the market charms' pen. `dark` is party mode: charcoal, no
 * glow.
 * =========================================================================== */

import { useId } from 'react'
import { MARKET_COLOURS } from './marketColours.js'
import { FLORA_PARTY_DARK } from './floraColours.js'
import FungusGlyph from './FungusGlyph.jsx'
import { FUNGUS_ART } from './fungusArt.js'

export const CURIO_FRAME = 130

const DARK = '#0b0f14' // shade laid over a colour, and the hollow of the bowl
const LIGHT = '#ffffff'

const glow = (colour, dark) =>
  dark ? undefined : { filter: `drop-shadow(0 0 6px ${colour})` }

// One crystal: a pointed six-sided column seen from the front, standing on
// (x, y) and leaning `lean` degrees. Three faces, each with how far it is
// shaded (0 is the colour itself).
function crystal(x, y, width, height, lean = 0) {
  const turn = (lean * Math.PI) / 180
  const at = (dx, dy) => {
    const px = x + dx * Math.cos(turn) + dy * Math.sin(turn)
    const py = y + dx * Math.sin(turn) - dy * Math.cos(turn)
    return `${px.toFixed(1)} ${py.toFixed(1)}`
  }
  const half = width / 2
  const lift = width * 0.24 // the side corners of the base sit this much higher
  const inner = width / 6
  const shoulder = height - width * 0.7
  const face = (points) => `M${points.map((p) => at(...p)).join('L')}Z`
  const tip = [0, height]
  return [
    {
      shade: 0.18,
      d: face([
        [-half, lift],
        [-half, shoulder],
        tip,
        [-inner, shoulder - 4],
        [-inner, 0],
      ]),
    },
    {
      shade: 0,
      d: face([
        [-inner, 0],
        [-inner, shoulder - 4],
        tip,
        [inner, shoulder - 4],
        [inner, 0],
      ]),
    },
    {
      shade: 0.38,
      d: face([
        [inner, 0],
        [inner, shoulder - 4],
        tip,
        [half, shoulder],
        [half, lift],
      ]),
    },
  ]
}

// The crystal cluster she picked (shape J): one tall, one smaller each side.
const CLUSTER = [
  crystal(36, 118, 30, 66, -8),
  crystal(95, 118, 28, 54, 10),
  crystal(65, 120, 38, 108),
]

// A lit noise multiplied into whatever wears it: `freq` is how fine the grain
// is, `depth` how rough it stands.
function Grain({ id, freq, depth, seed }) {
  return (
    <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency={freq}
        numOctaves="4"
        seed={seed}
        result="noise"
      />
      <feDiffuseLighting
        in="noise"
        surfaceScale={depth}
        diffuseConstant="1.2"
        lightingColor={LIGHT}
        result="lit"
      >
        <feDistantLight azimuth="225" elevation="55" />
      </feDiffuseLighting>
      {/* multiplied this way, the soft edge pixels take none of the noise's
          own light, which would leave a pale line round the shape */}
      <feComposite in="SourceGraphic" in2="lit" operator="arithmetic" k1="1" />
    </filter>
  )
}

// The hand's drift on a solid thing, so no edge is ruler-straight.
function Wobble({ id }) {
  return (
    <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.045"
        numOctaves="2"
        seed="11"
        result="drift"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="drift"
        scale="4"
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  )
}

/* The filters the solid drawings wear, rendered once per page. */
export function CurioArtFilters() {
  return (
    <>
      <Wobble id="curio-art-wobble" />
      <filter id="curio-art-blur" x="-30%" y="-80%" width="160%" height="260%">
        <feGaussianBlur stdDeviation="2.2" />
      </filter>
      <Grain id="curio-art-crystal" freq="0.065" depth="6" seed="4" />
      <Grain id="curio-art-stone" freq="0.05" depth="4" seed="9" />
    </>
  )
}

// A star drawn through its tips and the dips between them. `tips` are the
// tip lengths in order round the circle; a `curve` pulls each side inwards.
function star(tips, inner, curve = false) {
  const n = tips.length
  const at = (radius, step) => {
    const angle = ((step / n) * 360 - 90) * (Math.PI / 180)
    const x = 65 + radius * Math.cos(angle)
    const y = 65 + radius * Math.sin(angle)
    return `${x.toFixed(1)} ${y.toFixed(1)}`
  }
  const sides = tips.map((tip, i) => {
    const next = tips[(i + 1) % n]
    return curve
      ? `Q${at(inner, i + 0.5)} ${at(next, i + 1)}`
      : `L${at(inner, i + 0.5)}L${at(next, i + 1)}`
  })
  return `M${at(tips[0], 0)}${sides.join('')}Z`
}

// A spiral of yarn (2026-12-13): the slider adds yarn to the outer end. The
// thread stays one thickness and the rings stay one distance apart, so a
// bigger spiral is a longer one, not a magnified one. `size` is its frame.
const YARN_PITCH = 48 / 2.75 // gap between rings: the drawing Kimia picked
const YARN_START = 4 // radius where the thread begins
const YARN_REACH = 52 / CURIO_FRAME // outer radius, as a share of the frame

function spiralPath(size) {
  const turns = (size * YARN_REACH - YARN_START) / YARN_PITCH
  const steps = Math.ceil(turns * 48)
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const turn = Math.min(i / 48, turns)
    const angle = turn * Math.PI * 2
    const radius = YARN_START + turn * YARN_PITCH
    const x = size / 2 + radius * Math.cos(angle)
    const y = size / 2 + radius * Math.sin(angle)
    return `${x.toFixed(1)} ${y.toFixed(1)}`
  })
  return `M${points.join('L')}`
}

// The line drawings: paths only; Curiosity.jsx supplies the pen.
const LINES = {
  // Nine points, the books' star; and a tall, narrow four-point one.
  'star-nine': star(Array(9).fill(56), 34),
  'star-four': star([62, 34, 62, 34], 7, true),
  arch: 'M26 112V64a39 39 0 0 1 78 0v48H84V66a19 19 0 0 0-38 0v46zM26 88h20M84 88h20M28 48l18 10M102 48L84 58M65 25v22',
  basket:
    'M18 62h94M23 62l13 48h58l13-48M33 62c0-58 64-58 64 0M29 85q36 9 72 0M46 68l5 38M65 70v38M84 68l-5 38',
}

const line = (d) =>
  function LineArt({ colour, pen, dark }) {
    return (
      <path
        d={d}
        fill="none"
        stroke={dark ? FLORA_PARTY_DARK : colour}
        strokeWidth={pen}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    )
  }

function Crystals({ colour, dark }) {
  const paint = dark ? FLORA_PARTY_DARK : colour
  return (
    <g filter="url(#curio-art-wobble)">
      <g filter="url(#curio-art-crystal)">
        {CLUSTER.map((faces, i) => (
          <g key={i}>
            {/* the whole crystal first, so no seam shows between faces */}
            <path d={faces.map((face) => face.d).join('')} fill={paint} />
            {faces.map(({ d, shade }) => (
              <path key={d} d={d} fill={DARK} opacity={shade} />
            ))}
          </g>
        ))}
      </g>
    </g>
  )
}

// The base comes forward to a point under the edge between the two faces.
function Triangle({ colour, dark }) {
  return (
    <g filter="url(#curio-art-wobble)">
      <g filter="url(#curio-art-stone)">
        <path
          d="M65 16L116 101L77 117L14 100Z"
          fill={dark ? FLORA_PARTY_DARK : colour}
        />
        <path d="M65 16L116 101L77 117Z" fill={DARK} opacity="0.28" />
      </g>
    </g>
  )
}

const BOWL = 'M17 58C17 90 38 113 65 113S113 90 113 58z'

// How far along the Market's slider (60 to 240) this amount is, 0 to 1.
const fill = (amount) => Math.min(1, Math.max(0, (amount - 60) / 180))

// A rough stone bowl; `colour` is the liquid standing in it, and `amount` is
// how much of it there is. The bowl itself never changes size.
function Vessel({ colour, dark, amount }) {
  // How far the surface has sunk below the rim, and how wide it is down there.
  const sunk = 16 - 15.5 * fill(amount)
  const rx = 39 - 6 * (1 - fill(amount))
  const mouth = `bowl-${useId().replace(/\W/g, '')}`
  const stone = dark ? FLORA_PARTY_DARK : MARKET_COLOURS.purple
  return (
    <g filter="url(#curio-art-wobble)">
      <g filter="url(#curio-art-stone)">
        <path d={BOWL} fill={stone} />
        <path d={BOWL} fill={DARK} opacity="0.3" />
        <path
          d="M70 70q24 2 43-12c0 32-21 55-48 55 20-8 26-25 5-43z"
          fill={DARK}
          opacity="0.2"
        />
        <ellipse cx="65" cy="58" rx="48" ry="17" fill={stone} />
      </g>
      {/* the hollow, and what stands in it */}
      <clipPath id={mouth}>
        <ellipse cx="65" cy="58" rx="39" ry="11.5" />
      </clipPath>
      <ellipse cx="65" cy="58" rx="39" ry="11.5" fill={DARK} opacity="0.75" />
      <g clipPath={`url(#${mouth})`}>
        <ellipse
          cx="65"
          cy={58 + sunk}
          rx={rx}
          ry="11.5"
          fill={dark ? FLORA_PARTY_DARK : colour}
        />
        {!dark && (
          <g
            filter="url(#curio-art-blur)"
            transform={`translate(0 ${sunk - 4})`}
          >
            <ellipse
              cx="52"
              cy="61"
              rx="15"
              ry="3.5"
              fill={LIGHT}
              opacity="0.5"
            />
            <ellipse
              cx="80"
              cy="66"
              rx="11"
              ry="3"
              fill={LIGHT}
              opacity="0.3"
            />
            <ellipse
              cx="74"
              cy="57"
              rx="13"
              ry="3"
              fill={DARK}
              opacity="0.25"
            />
          </g>
        )}
      </g>
    </g>
  )
}

// The wallet's own fungus (design-bible §9b), standing as an object in the
// Market's orange rather than the wallet's amber.
const ORANGE_TONE = { hue: 24, saturation: 62, lift: 40 }

function Fungus({ colour, dark }) {
  if (dark) {
    return (
      <path
        d={FUNGUS_ART.d}
        transform="translate(11 11) scale(1.08)"
        fill={FLORA_PARTY_DARK}
      />
    )
  }
  return (
    <g style={glow(colour)}>
      <FungusGlyph x={11} y={11} height={108} tone={ORANGE_TONE} />
    </g>
  )
}

// Round specks, tiny as dust: x, y, radius, colour.
const SPECKS = [
  [66, 36, 1.4, 'yellow'],
  [100, 72, 1.1, 'pink'],
  [28, 64, 0.9, 'yellow'],
  [61, 96, 1.1, 'yellow'],
  [83, 30, 1.4, 'orange'],
  [106, 49, 1.1, 'yellow'],
  [29, 90, 0.9, 'yellow'],
  [96, 98, 1.1, 'pink'],
  [42, 104, 1.4, 'yellow'],
  [52, 24, 1.1, 'yellow'],
  [20, 45, 0.9, 'orange'],
  [111, 88, 1.1, 'yellow'],
  [75, 111, 1.4, 'pink'],
  [52, 56, 1.1, 'yellow'],
  [79, 54, 0.9, 'yellow'],
  [68, 76, 1.1, 'orange'],
  [45, 80, 1.4, 'yellow'],
  [86, 83, 1.1, 'yellow'],
  [39, 36, 0.9, 'pink'],
  [97, 32, 1.1, 'orange'],
  [77, 88, 1.4, 'yellow'],
  [79, 103, 0.9, 'pink'],
  [87, 58, 0.9, 'yellow'],
  [47, 95, 1.1, 'yellow'],
  [29, 43, 1.1, 'pink'],
  [42, 63, 1.4, 'orange'],
  [69, 49, 1.1, 'yellow'],
  [68, 57, 0.9, 'yellow'],
  [88, 52, 1.1, 'orange'],
  [110, 79, 1.1, 'pink'],
  [49, 39, 1.4, 'yellow'],
  [61, 112, 0.9, 'yellow'],
  [110, 62, 1.1, 'orange'],
  [52, 85, 1.1, 'yellow'],
  [97, 44, 1.4, 'yellow'],
  [85, 108, 1.1, 'pink'],
  [79, 73, 0.9, 'yellow'],
  [81, 63, 1.4, 'yellow'],
  [37, 53, 1.1, 'pink'],
  [18, 57, 1.1, 'orange'],
  [96, 54, 0.9, 'yellow'],
  [69, 63, 0.9, 'pink'],
  [54, 108, 0.9, 'orange'],
  [74, 44, 1.1, 'yellow'],
  [69, 21, 1.1, 'yellow'],
  [43, 28, 0.9, 'yellow'],
  [50, 73, 0.9, 'yellow'],
  [82, 41, 0.9, 'orange'],
  [27, 34, 0.9, 'yellow'],
  [38, 24, 1.4, 'yellow'],
  [61, 62, 1.4, 'yellow'],
  [40, 94, 0.9, 'pink'],
  [74, 99, 0.9, 'yellow'],
  [47, 32, 0.9, 'orange'],
]

// The dust for the bigger amounts: the drawn specks first, then more of the
// same sizes and colours scattered through the same round patch, the same way
// every time.
const MOST_SPECKS = 180
const DUST = (() => {
  const all = [...SPECKS]
  let seed = 7
  const roll = () => (seed = (seed * 48271) % 2147483647) / 2147483647
  for (let tries = 0; all.length < MOST_SPECKS && tries < 20000; tries++) {
    const radius = 51 * Math.sqrt(roll())
    const angle = roll() * Math.PI * 2
    const x = Math.round(65 + radius * Math.cos(angle))
    const y = Math.round(66 + radius * Math.sin(angle))
    if (all.some(([px, py]) => Math.hypot(px - x, py - y) < 4)) continue
    const [, , r, name] = SPECKS[all.length % SPECKS.length]
    all.push([x, y, r, name])
  }
  return all
})()

// The amount the Market's slider starts at wears exactly the drawn specks.
const speckCount = (amount) =>
  Math.round(SPECKS.length * (amount / CURIO_FRAME) ** 2)

// Each speck glows its own colour. The slider changes how many there are,
// never how big each one is.
function Specks({ dark, amount }) {
  const shown = DUST.slice(0, speckCount(amount))
  return ['yellow', 'pink', 'orange'].map((name) => {
    const colour = MARKET_COLOURS[name]
    return (
      <g
        key={name}
        style={
          dark
            ? undefined
            : {
                filter: `drop-shadow(0 0 2px ${colour}) drop-shadow(0 0 4px ${colour})`,
              }
        }
      >
        {shown
          .filter((speck) => speck[3] === name)
          .map(([cx, cy, r]) => (
            <circle
              key={`${cx}-${cy}`}
              cx={cx}
              cy={cy}
              r={r}
              fill={dark ? FLORA_PARTY_DARK : colour}
            />
          ))}
      </g>
    )
  })
}

// Every drawing by name: how it is drawn, its colour (which the Abode's soil
// and a sale's specks take), and whether it is a line drawing.
const lineArt = (key, colour) => ({
  Art: line(LINES[key]),
  colour: MARKET_COLOURS[colour],
  line: true,
})
const solidArt = (Art, colour) => ({ Art, colour: MARKET_COLOURS[colour] })

// Things whose slider changes what is IN them; their own size stays put.
const amountArt = (Art, colour) => ({ ...solidArt(Art, colour), amount: true })

// The yarn spiral draws itself to whatever size it is asked for.
function Yarn({ colour, pen, dark, size }) {
  const Path = line(spiralPath(size))
  return <Path colour={colour} pen={pen} dark={dark} />
}

export const CURIO_ART = {
  'star-nine': lineArt('star-nine', 'yellow'),
  'star-four': lineArt('star-four', 'blue'),
  'crystal-orange': solidArt(Crystals, 'orange'),
  'crystal-blue': solidArt(Crystals, 'blue'),
  arch: lineArt('arch', 'purple'),
  triangle: solidArt(Triangle, 'green'),
  basket: lineArt('basket', 'yellow'),
  spiral: { Art: Yarn, colour: MARKET_COLOURS.pink, line: true, yarn: true },
  // The bowl glows in its stone's purple, not the pink of the liquid in it.
  vessel: {
    ...amountArt(Vessel, 'pink'),
    glowColour: MARKET_COLOURS.purple,
  },
  // `selfLit`: these two draw their own glow, so they are not given another.
  fungus: { ...solidArt(Fungus, 'orange'), oneSize: true, selfLit: true },
  specks: { ...amountArt(Specks, 'yellow'), selfLit: true },
}
