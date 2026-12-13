// TEMPORARY (T5.3m, 2026-12-13): one draft of each curiosity still waiting to
// be judged, on one numbered sheet (Kimia: one of each thing, not a menu for
// each). Every drawing stands in a 130 x 130 frame. Solid things wear a grain
// and have no dark dividing lines; line things use the market charms' pen.

import { MARKET_COLOURS } from './marketColours.js'
import FungusGlyph from './FungusGlyph.jsx'
import { CURIOSITY_DRAFTS } from './curiosityDraftList.js'

const DARK = '#0b0f14' // shade laid over a colour, and the page behind glass
const LIGHT = '#ffffff'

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
      <feBlend in="SourceGraphic" in2="lit" mode="multiply" result="grained" />
      <feComposite in="grained" in2="SourceAlpha" operator="in" />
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

const glow = (colour) => ({ filter: `drop-shadow(0 0 6px ${colour})` })

function Crystals({ colour }) {
  return (
    <g style={glow(colour)}>
      <g filter="url(#draft-wobble)">
        <g filter="url(#draft-crystal-grain)">
          {CLUSTER.map((faces, i) => (
            <g key={i}>
              {/* the whole crystal first, so no seam shows between faces */}
              <path d={faces.map((face) => face.d).join('')} fill={colour} />
              {faces.map(({ d, shade }) => (
                <path key={d} d={d} fill={DARK} opacity={shade} />
              ))}
            </g>
          ))}
        </g>
      </g>
    </g>
  )
}

const pen = (colour) => ({
  fill: 'none',
  stroke: colour,
  strokeWidth: 6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  filter: 'url(#curio-charm-wobble)',
})

function Arch({ colour }) {
  return (
    <g {...pen(colour)}>
      <path d="M26 112V64a39 39 0 0 1 78 0v48H84V66a19 19 0 0 0-38 0v46z" />
      <path d="M26 88h20M84 88h20M28 48l18 10M102 48L84 58M65 25v22" />
    </g>
  )
}

// The base comes forward to a point under the edge between the two faces.
function Triangle({ colour }) {
  return (
    <g style={glow(colour)}>
      <g filter="url(#draft-wobble)">
        <g filter="url(#draft-stone-grain)">
          <path d="M65 16L116 101L77 117L14 100Z" fill={colour} />
          <path d="M65 16L116 101L77 117Z" fill={DARK} opacity="0.28" />
        </g>
      </g>
    </g>
  )
}

function Basket({ colour }) {
  return (
    <g {...pen(colour)}>
      <path d="M18 62h94" />
      <path d="M23 62l13 48h58l13-48" />
      <path d="M33 62c0-58 64-58 64 0" />
      <path d="M29 85q36 9 72 0" />
      <path d="M46 68l5 38M65 70v38M84 68l-5 38" />
    </g>
  )
}

// A spiral wound outwards from the middle, two and three quarter turns.
const SPIRAL = Array.from({ length: 133 }, (_, i) => {
  const angle = (i / 48) * Math.PI * 2
  const radius = 4 + (i / 132) * 48
  const x = 65 + radius * Math.cos(angle)
  const y = 65 + radius * Math.sin(angle)
  return `${x.toFixed(1)} ${y.toFixed(1)}`
}).join('L')

function Spiral({ colour }) {
  return <path d={`M${SPIRAL}`} {...pen(colour)} />
}

const BOWL = 'M17 58C17 90 38 113 65 113S113 90 113 58z'

function Vessel({ colour }) {
  const stone = MARKET_COLOURS.purple
  return (
    <g filter="url(#draft-wobble)">
      <g filter="url(#draft-stone-grain)">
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
      <clipPath id="draft-bowl-mouth">
        <ellipse cx="65" cy="58" rx="39" ry="11.5" />
      </clipPath>
      <ellipse cx="65" cy="58" rx="39" ry="11.5" fill={DARK} opacity="0.75" />
      <g style={glow(colour)}>
        <g clipPath="url(#draft-bowl-mouth)">
          <ellipse cx="65" cy="62" rx="39" ry="11.5" fill={colour} />
          <g filter="url(#draft-blur)">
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
        </g>
      </g>
    </g>
  )
}

// The wallet's own fungus (design-bible §9b), standing as an object in the
// Market's orange rather than the wallet's amber.
const ORANGE_TONE = { hue: 24, saturation: 62, lift: 40 }

function Fungus({ colour }) {
  return (
    <g style={glow(colour)}>
      <FungusGlyph x={11} y={11} height={108} tone={ORANGE_TONE} />
    </g>
  )
}

// Round specks: x, y, radius.
const SPECKS = [
  [66, 36, 6, 'yellow'],
  [100, 72, 6, 'pink'],
  [28, 64, 6, 'orange'],
  [61, 96, 7, 'yellow'],
  [83, 30, 4, 'pink'],
  [106, 49, 3.5, 'yellow'],
  [29, 90, 4, 'yellow'],
  [96, 98, 4, 'yellow'],
  [42, 104, 3, 'yellow'],
  [52, 24, 3, 'yellow'],
  [20, 45, 2.5, 'orange'],
  [111, 88, 2.5, 'yellow'],
  [75, 111, 2.5, 'yellow'],
  [52, 56, 4.5, 'orange'],
  [79, 54, 3, 'pink'],
  [68, 76, 5, 'yellow'],
  [45, 80, 3, 'yellow'],
  [86, 83, 3.5, 'orange'],
  [39, 36, 4, 'pink'],
  [97, 32, 3, 'yellow'],
  // the dust among them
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

function Specks() {
  return (
    <g filter="url(#draft-soft-grain)">
      {SPECKS.map(([cx, cy, r, colour]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={r} fill={MARKET_COLOURS[colour]} />
          <circle
            cx={cx + r * 0.2}
            cy={cy + r * 0.2}
            r={r * 0.65}
            fill={DARK}
            opacity="0.12"
          />
        </g>
      ))}
    </g>
  )
}

const SHAPES = {
  crystals: Crystals,
  arch: Arch,
  triangle: Triangle,
  basket: Basket,
  spiral: Spiral,
  vessel: Vessel,
  fungus: Fungus,
  specks: Specks,
}

function DraftShelf() {
  return (
    <>
      <svg width="0" height="0" aria-hidden="true">
        <Wobble id="draft-wobble" />
        <filter id="draft-blur" x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
        <Grain id="draft-crystal-grain" freq="0.065" depth="6" seed="4" />
        <Grain id="draft-stone-grain" freq="0.05" depth="4" seed="9" />
        <Grain id="draft-soft-grain" freq="0.16" depth="1.4" seed="2" />
      </svg>
      <ul
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '2rem',
          listStyle: 'none',
          padding: 0,
        }}
      >
        {CURIOSITY_DRAFTS.map(({ name, shape, colour }, i) => {
          const Drawing = SHAPES[shape]
          return (
            <li key={name} style={{ width: '10rem', textAlign: 'center' }}>
              <svg
                viewBox="0 0 130 130"
                width="130"
                height="130"
                aria-hidden="true"
              >
                <Drawing colour={MARKET_COLOURS[colour]} />
              </svg>
              <p className="curio-name">
                {i + 1} · {name}
              </p>
            </li>
          )
        })}
      </ul>
    </>
  )
}

export default DraftShelf
