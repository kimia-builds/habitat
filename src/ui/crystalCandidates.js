// TEMPORARY (T5.3m, 2026-12-13): candidate crystal clusters, standing on the
// workbench until Kimia picks a shape and two colours. Solid, faceted, in a
// 130 x 130 frame.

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

export const CRYSTAL_SHAPES = [
  {
    id: 'J',
    name: 'the book’s cluster',
    crystals: [
      crystal(36, 118, 30, 66, -8),
      crystal(95, 118, 28, 54, 10),
      crystal(65, 120, 38, 108),
    ],
  },
  {
    id: 'K',
    name: 'a fan from one root',
    crystals: [
      crystal(56, 118, 22, 66, -62),
      crystal(74, 118, 22, 62, 64),
      crystal(60, 120, 24, 90, -30),
      crystal(70, 120, 24, 84, 32),
      crystal(65, 122, 28, 106),
    ],
  },
  {
    id: 'L',
    name: 'crooked and uneven',
    crystals: [
      crystal(48, 118, 34, 104, -18),
      crystal(78, 118, 26, 72, 24),
      crystal(90, 120, 20, 40, 52),
      crystal(60, 122, 24, 46, 6),
    ],
  },
  {
    id: 'M',
    name: 'squat and crowded',
    crystals: [
      crystal(27, 112, 24, 48, -34),
      crystal(104, 112, 24, 44, 36),
      crystal(46, 114, 28, 74, -12),
      crystal(86, 114, 28, 66, 14),
      crystal(66, 116, 30, 82, 2),
      crystal(40, 120, 22, 34, -6),
      crystal(88, 120, 22, 32, 10),
      crystal(65, 122, 26, 40, -3),
    ],
  },
]
