// TEMPORARY (T5.3m, 2026-12-13): one draft of each curiosity still waiting to
// be judged, on one numbered sheet (Kimia: one of each thing, not a menu for
// each). Every drawing stands in a 130 x 130 frame. Solid things wear a grain
// and have no dark dividing lines; line things use the market charms' pen.

import { MARKET_COLOURS } from './marketColours.js'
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
  const inner = width / 6
  const shoulder = height - width * 0.7
  const face = (points) => `M${points.map((p) => at(...p)).join('L')}Z`
  const tip = [0, height]
  return [
    {
      shade: 0.18,
      d: face([
        [-half, 0],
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
        [half, 0],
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

function Crystals({ colour }) {
  return (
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

function Triangle({ colour }) {
  return (
    <g filter="url(#draft-stone-grain)">
      <path
        d="M65 18L116 108Q117 112 112 112H18Q13 112 14 108Z"
        fill={colour}
      />
      <path d="M65 18L116 108Q117 112 112 112H74Z" fill={DARK} opacity="0.28" />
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

const FLASK =
  'M54 22h22v26c20 6 32 22 32 40 0 20-18 30-43 30S22 108 22 88c0-18 12-34 32-40z'

function Vessel({ colour }) {
  return (
    <g>
      <clipPath id="draft-flask">
        <path d={FLASK} />
      </clipPath>
      {/* the glass */}
      <path d={FLASK} fill={LIGHT} opacity="0.13" />
      <g clipPath="url(#draft-flask)">
        {/* the liquid, its far surface showing paler */}
        <path d="M10 76q28-8 55 0t55 0v60H10z" fill={colour} opacity="0.85" />
        <path
          d="M10 76q28-8 55 0t55 0q-28 9-55 1t-55-1z"
          fill={LIGHT}
          opacity="0.45"
        />
        <path d="M10 104q55 22 110 0v30H10z" fill={DARK} opacity="0.2" />
        <circle cx="50" cy="96" r="4" fill={LIGHT} opacity="0.55" />
        <circle cx="61" cy="87" r="2.5" fill={LIGHT} opacity="0.55" />
        <circle cx="83" cy="101" r="3" fill={LIGHT} opacity="0.55" />
      </g>
      <rect
        x="50"
        y="14"
        width="30"
        height="10"
        rx="4"
        fill={LIGHT}
        opacity="0.4"
      />
      <path
        d="M36 74c-5 6-7 12-6 20"
        fill="none"
        stroke={LIGHT}
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.6"
      />
    </g>
  )
}

const CAP =
  'M14 68C16 32 40 16 66 16s50 18 50 50c-14 9-32 10-51 10S28 77 14 68z'

function Fungus({ colour }) {
  return (
    <g style={{ filter: `drop-shadow(0 0 6px ${colour})` }}>
      <g filter="url(#draft-soft-grain)">
        <path
          d="M54 72c3 16-1 30-8 42q19 9 38 0c-8-12-10-26-7-42z"
          fill={colour}
        />
        <path
          d="M54 72c3 16-1 30-8 42q19 9 38 0c-8-12-10-26-7-42z"
          fill={DARK}
          opacity="0.18"
        />
        <path d={CAP} fill={colour} />
        {/* gills under the cap */}
        <path
          d="M14 68c14 9 32 10 51 10s37-1 51-12c-12 22-30 22-51 22S28 86 14 68z"
          fill={colour}
        />
        <path
          d="M14 68c14 9 32 10 51 10s37-1 51-12c-12 22-30 22-51 22S28 86 14 68z"
          fill={DARK}
          opacity="0.3"
        />
        <path
          d="M30 75l8 8M45 77l5 10M60 78l1 10M74 78l-3 10M88 76l-6 9M101 73l-9 9"
          stroke={LIGHT}
          strokeWidth="1.5"
          opacity="0.5"
        />
        {/* pores on the cap */}
        {[
          [40, 38, 7],
          [68, 30, 5],
          [88, 46, 8],
          [56, 54, 4],
          [31, 57, 4],
          [103, 61, 3],
          [75, 62, 3],
        ].map(([cx, cy, r]) => (
          <circle
            key={`${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r={r}
            fill={LIGHT}
            opacity="0.5"
          />
        ))}
      </g>
    </g>
  )
}

// Round specks: x, y, radius.
const SPECKS = [
  [62, 62, 15],
  [87, 52, 9],
  [43, 46, 10],
  [44, 79, 8],
  [79, 82, 12],
  [66, 36, 6],
  [100, 72, 6],
  [28, 64, 6],
  [61, 96, 7],
  [83, 30, 4],
  [106, 49, 3.5],
  [29, 90, 4],
  [96, 98, 4],
  [42, 104, 3],
  [52, 24, 3],
  [20, 45, 2.5],
  [111, 88, 2.5],
  [75, 111, 2.5],
]

function Specks({ colour }) {
  return (
    <g filter="url(#draft-soft-grain)">
      {SPECKS.map(([cx, cy, r]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r={r} fill={colour} />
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
