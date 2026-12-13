// TEMPORARY (T5.3m, 2026-12-13): the two star curiosities Kimia picked (A and
// F), standing on the workbench until they go into the Market. Line drawings
// in the market charms' pen, in a 130 x 130 frame.

// A star drawn through its tips and the dips between them. `tips` are the
// tip lengths in order round the circle; a `curve` pulls each side inwards.
function star(tips, inner, { curve = false, turn = 0 } = {}) {
  const n = tips.length
  const at = (radius, step) => {
    const angle = ((step / n) * 360 - 90 + turn) * (Math.PI / 180)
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

export const STAR_CANDIDATES = [
  {
    id: 'A',
    name: 'many points: the book’s nine',
    colour: 'yellow',
    d: star(Array(9).fill(56), 34),
  },
  {
    id: 'F',
    name: 'four points: tall and narrow',
    colour: 'blue',
    d: star([62, 34, 62, 34], 7, { curve: true }),
  },
]
