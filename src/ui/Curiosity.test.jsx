// Tests for the market objects' one drawing component (T5.3j).
//
// What these hold on to is the pair of rules Kimia gave on 2026-09-01 and the
// canon that carries them: an object is drawn in a frame of its own Abode-pixel
// size (so one pore is one pore whatever size the object is), its outline is
// hand-drawn in the sense of organic wobble rather than sketchiness (so no
// straight segment is ever emitted), and a family's two sizes are the SAME
// object — same surface, same colour — and not two objects that look alike.

import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import Curiosity, {
  CuriosityDefs,
  curiosityCanonKey,
  curiosityRecipe,
  curiosityBox,
  curiositySizes,
} from './Curiosity.jsx'
import { priceForSize } from '../game/market.js'
import { objectDrawnBox, objectSize } from './objectCanon.js'
import { FLORA_PARTY_DARK } from './floraColours.js'
import { CURIO_ART } from './curioArt.jsx'
import { MARKET_COLOURS } from './marketColours.js'

afterEach(cleanup)

// The objects that have a recipe so far. A new one arriving here is meant to
// be added: every test below should hold for all of them.
const CHARMS = [
  'charm-crown',
  'charm-cherry',
  'charm-shell',
  'charm-anchor',
  'charm-shield',
  'charm-key',
]

const DRAWN = [
  'column-thin',
  'column-tall',
  'column-bent',
  'oval-small',
  'oval-large',
  'smoke',
  'smoke-orange',
  'smoke-yellow',
  'smoke-green',
  'smoke-blue',
  'smoke-purple',
  'stone-1',
  'stone-2',
  'stone-3',
  ...CHARMS,
]

const boxWidth = (svg) => Number(svg.getAttribute('viewBox').split(' ')[2])

function drawingFor(key, base = 100) {
  const { container } = render(
    <Curiosity objectKey={key} base={base} unit="px" />,
  )
  return container.querySelector('svg')
}

describe('a curiosity', () => {
  it('is drawn in a frame of its own size, and shown at its canon size', () => {
    // The texture rule, mechanically: the viewBox is Kimia's pixel measurement
    // and the rendered size is the canon's answer for this screen's base, so
    // every object on one screen is scaled by the same factor.
    for (const key of DRAWN) {
      const svg = drawingFor(key)
      // Via the recipe's canon key: the three stones are three objects at one
      // canon size, so a stone's own key is not in the sizing table.
      const box = objectDrawnBox(curiosityCanonKey(key))
      expect(svg.getAttribute('viewBox')).toBe(`0 0 ${box.w} ${box.h}`)
      const want = objectSize(curiosityCanonKey(key), 100)
      expect(Number.parseFloat(svg.getAttribute('width'))).toBeCloseTo(
        want.w,
        6,
      )
      expect(Number.parseFloat(svg.getAttribute('height'))).toBeCloseTo(
        want.h,
        6,
      )
    }
  })

  it('draws its outline in curves only, and never strokes it', () => {
    // (The charm objects are line drawings of the charms themselves, below.)
    for (const key of DRAWN.filter((key) => !CHARMS.includes(key))) {
      const path = drawingFor(key).querySelector('path')
      const d = path.getAttribute('d')
      expect(d.startsWith('M')).toBe(true)
      expect(d.endsWith('Z')).toBe(true)
      expect(/[LHVAQSTlhvaqst]/.test(d)).toBe(false)
      expect(path.getAttribute('stroke')).toBeNull()
    }
  })

  it('gives the two discs one surface and one colour, being one object', () => {
    // "one shape at two sizes" (objectCanon.js): the large disc is the small
    // one enlarged, so anything that says WHAT it is must match.
    const small = curiosityRecipe('oval-small')
    const large = curiosityRecipe('oval-large')
    expect(large.surface).toBe(small.surface)
    expect(large.outline).toBe(small.outline)
    const fills = ['oval-small', 'oval-large'].map((key) =>
      drawingFor(key).querySelector('path').getAttribute('fill'),
    )
    expect(fills[0]).toBe(fills[1])
  })

  it('gives the three stones one size and one texture, and three shapes', () => {
    // The discs' relationship upside down (Curiosity.jsx): the discs are one
    // shape at two sizes, the stones three shapes at one size. So everything
    // that says WHAT they are must match; the outline and colour must not.
    const stones = ['stone-1', 'stone-2', 'stone-3']
    const recipes = stones.map(curiosityRecipe)
    for (const recipe of recipes) {
      // one cratered texture, each stone in its own colour
      expect(recipe.surface).toMatch(/^stone-/)
      expect(recipe.outline).toBe(recipes[0].outline)
      expect(recipe.canon).toBe('stone')
    }
    const drawings = stones.map(drawingFor)
    const boxes = drawings.map((svg) => svg.getAttribute('viewBox'))
    expect(boxes).toEqual(['0 0 250 250', '0 0 250 250', '0 0 250 250'])
    const shapes = drawings.map((svg) => svg.querySelector('path'))
    expect(new Set(shapes.map((p) => p.getAttribute('fill'))).size).toBe(3)
    expect(new Set(shapes.map((p) => p.getAttribute('d'))).size).toBe(3)
  })

  it('draws each charm object as its charm, in the charm colour, in one pen', () => {
    for (const [i, key] of CHARMS.entries()) {
      const svg = drawingFor(key)
      const pen = svg.querySelector('[stroke="currentColor"]')
      expect(pen.style.color).not.toBe('')
      expect(pen.querySelectorAll('*').length).toBeGreaterThan(0)
      // The line is the same share of every charm, whatever its size.
      const scaleOf = (g) =>
        Number(/scale\(([\d.]+)\)/.exec(g.getAttribute('transform'))[1])
      const outer = svg.querySelector('g[transform]')
      const width =
        Number(pen.getAttribute('stroke-width')) * scaleOf(pen) * scaleOf(outer)
      expect(width / boxWidth(svg)).toBeCloseTo(6 / 130, 6)
      expect(i).toBeLessThan(6)
    }
  })

  it('lets a charm object be grabbed anywhere in its frame, gaps included', () => {
    // A charm is mostly gaps. The invisible rectangle is painted (transparent,
    // not "none"), so a pointer landing between the lines still hits the object.
    for (const key of CHARMS) {
      const svg = drawingFor(key)
      const [vx, vy, vw, vh] = svg
        .getAttribute('viewBox')
        .split(' ')
        .map(Number)
      const grab = svg.querySelector('.curiosity-grab')
      expect(grab).not.toBeNull()
      expect(grab.getAttribute('fill')).toBe('transparent')
      expect(Number(grab.getAttribute('width'))).toBe(vw)
      expect(Number(grab.getAttribute('height'))).toBe(vh)
      expect(vx + vy).toBe(0)
    }
  })

  it('draws nothing at all for a key it has no recipe for', () => {
    // Better than substituting some other object: a wrong drawing on the
    // ground would be a bug you could look straight at and not see.
    const { container } = render(
      <Curiosity objectKey="no-such-thing" base={100} />,
    )
    expect(container.querySelector('svg')).toBeNull()
  })
})

describe('the defs a page needs', () => {
  it('emits one filter per surface actually drawn, and no more', () => {
    // A page pays only for what it shows, and two objects wearing one surface
    // share its filter rather than each getting a copy.
    const { container } = render(<CuriosityDefs keys={DRAWN} />)
    const filters = [...container.querySelectorAll('filter')].map((f) => f.id)
    expect(filters.slice().sort()).toEqual(
      [
        'curio-bark-vertical',
        'curio-bark-vertical-dark',
        'curio-pores-sunken',
        'curio-pores-sunken-dark',
        'curio-smoke-pink',
        'curio-smoke-pink-dark',
        ...['orange', 'yellow', 'green', 'blue', 'purple'].flatMap((colour) => [
          `curio-smoke-${colour}`,
          `curio-smoke-${colour}-dark`,
        ]),
        ...['pink', 'orange', 'blue'].flatMap((colour) => [
          `curio-stone-${colour}`,
          `curio-stone-${colour}-dark`,
        ]),
        'curio-charm-wobble',
      ].sort(),
    )
  })

  it('lets the smoke out past its own edge, unlike every solid surface', () => {
    // The smoke's defining property, and the only rule about it that can be
    // checked without eyes: every other filter in the set finishes clipped to
    // the shape wearing it, which is what keeps a texture inside its object.
    // Clip the smoke and the blur that makes it a puff would be sliced off by
    // a crisp edge — the one thing Kimia said it must not have.
    const { container } = render(<CuriosityDefs keys={['smoke', 'stone-1']} />)
    const clipped = (id) =>
      [...container.querySelector(id).children].some(
        (el) =>
          el.localName === 'feComposite' &&
          el.getAttribute('in2') === 'SourceAlpha' &&
          el.getAttribute('operator') === 'in',
      )
    expect(clipped('#curio-stone-pink')).toBe(true)
    expect(clipped('#curio-smoke-pink')).toBe(false)
  })

  it('leaves out the surfaces this page does not draw', () => {
    const { container } = render(<CuriosityDefs keys={['oval-small']} />)
    const filters = [...container.querySelectorAll('filter')].map((f) => f.id)
    expect(filters).toEqual(['curio-pores-sunken', 'curio-pores-sunken-dark'])
  })
})

// The market page and the Abode pick a drawing by pool slot (game/market.js).
// A slot naming a recipe that does not exist would draw nothing at all.
describe('the pool slots that wear drawings', () => {
  it('every drawn slot names a real recipe, and every recipe has a slot', async () => {
    const { DRAWN_CURIOSITIES } = await import('../game/market.js')
    const named = Object.values(DRAWN_CURIOSITIES)
    for (const key of named) expect(curiosityRecipe(key)).toBeDefined()
    expect([...named].sort()).toEqual(
      [...DRAWN, ...Object.keys(CURIO_ART)].sort(),
    )
  })
})

describe('in party mode', () => {
  it('every curiosity is the flora charcoal, with none of its own colour', () => {
    for (const key of DRAWN) {
      cleanup()
      const { container } = render(
        <Curiosity objectKey={key} base={100} unit="px" dark />,
      )
      const painted = CHARMS.includes(key)
        ? container.querySelector('svg [stroke]')
        : container.querySelector('[filter]')
      const paint = painted.getAttribute('fill')
      if (paint && paint !== 'none') expect(paint).toBe(FLORA_PARTY_DARK)
      else expect(painted.getAttribute('style')).toContain('rgb(36, 36, 36)')
    }
  })

  it('keeps each texture, worn in charcoal', () => {
    for (const key of DRAWN.filter((k) => !CHARMS.includes(k))) {
      cleanup()
      const { container } = render(
        <>
          <CuriosityDefs keys={[key]} />
          <Curiosity objectKey={key} base={100} unit="px" dark />
        </>,
      )
      const filter = container.querySelector('[filter]').getAttribute('filter')
      const id = filter.slice('url(#'.length, -1)
      expect(id).toMatch(/-dark$/)
      expect(container.querySelector(`filter#${id}`)).not.toBeNull()
    }
  })
})

// The whole-drawing curiosities (curioArt.jsx, 2026-12-13).
describe('the whole-drawing curiosities', () => {
  const names = Object.keys(CURIO_ART)

  it('draws each one at its chosen size, grabbable over its whole frame', () => {
    for (const name of names) {
      // The bowl and the specks stay put (their number is an amount), the
      // mushroom has one size, and so do the line drawings but the spiral.
      const { amount, oneSize, line, yarn } = CURIO_ART[name]
      const side = line && !yarn ? 40 : amount || oneSize ? 130 : 200
      for (const dark of [false, true]) {
        const { container } = render(
          <Curiosity objectKey={name} base={100} size={200} dark={dark} />,
        )
        const svg = container.querySelector('svg')
        expect(svg.getAttribute('viewBox')).toBe(`0 0 ${side} ${side}`)
        expect(svg.querySelector('.curiosity-grab')).not.toBeNull()
        cleanup()
      }
    }
  })

  const drawnAt = (name, size) => {
    cleanup()
    return render(<Curiosity objectKey={name} base={100} size={size} />)
      .container
  }

  it('grows the spiral by adding thread, not by thickening it', () => {
    const [small, large] = [80, 240].map((size) => {
      const path = drawnAt('spiral', size).querySelector('path')
      return {
        points: path.getAttribute('d').split('L').length,
        pen: path.getAttribute('stroke-width'),
      }
    })
    expect(large.points).toBeGreaterThan(small.points)
    expect(large.pen).toBe(small.pen)
  })

  it('sells the line drawings in one small size, the spiral aside', () => {
    const drawings = [
      'charm-crown',
      'charm-cherry',
      'charm-shell',
      'charm-anchor',
      'charm-shield',
      'charm-key',
      'star-nine',
      'star-four',
      'arch',
      'basket',
    ]
    for (const name of drawings) {
      expect(curiositySizes(name)).toBeUndefined()
      // A copy bought earlier at a larger size shrinks to the one size too.
      expect(curiosityBox(name, 240)).toEqual({ w: 40, h: 40 })
      expect(priceForSize(name, undefined, undefined)).toBe(4)
    }
    expect(curiositySizes('spiral')).toBeDefined()
  })

  it('offers no size slider for the mushroom', () => {
    expect(curiositySizes('fungus')).toBeUndefined()
  })

  it('adds more specks, never bigger ones', () => {
    const radii = (size) =>
      [...drawnAt('specks', size).querySelectorAll('circle')].map((c) =>
        Number(c.getAttribute('r')),
      )
    const [few, many] = [radii(60), radii(240)]
    expect(many.length).toBeGreaterThan(few.length)
    expect(Math.max(...many)).toBe(Math.max(...few))
  })

  it('raises the liquid as the amount grows, in a bowl that stays put', () => {
    const surface = (size) => {
      const container = drawnAt('vessel', size)
      return {
        box: container.querySelector('svg').getAttribute('viewBox'),
        y: Number(
          container.querySelector('g[clip-path] ellipse').getAttribute('cy'),
        ),
      }
    }
    const [low, high] = [surface(60), surface(240)]
    expect(high.y).toBeLessThan(low.y)
    expect(high.box).toBe(low.box)
  })

  it('wears none of its own colour in party mode', () => {
    for (const name of names) {
      const { container } = render(
        <Curiosity objectKey={name} base={100} dark />,
      )
      for (const colour of Object.values(MARKET_COLOURS)) {
        expect(container.innerHTML).not.toContain(colour)
      }
      cleanup()
    }
  })

  it('has every filter it names defined on the page', () => {
    for (const name of names) {
      const { container } = render(
        <>
          <CuriosityDefs keys={[name]} />
          <Curiosity objectKey={name} base={100} />
        </>,
      )
      const used = [...container.innerHTML.matchAll(/url\(#(curio-[^)]+)\)/g)]
      for (const [, id] of used) {
        expect(container.querySelector(`[id="${id}"]`)).not.toBeNull()
      }
      cleanup()
    }
  })
})

describe('the glow', () => {
  const glowOf = (objectKey, props) =>
    render(
      <Curiosity objectKey={objectKey} base={172.5} {...props} />,
    ).container.querySelector('.curiosity-glow')

  it('lights every kind of drawing', () => {
    for (const key of [
      'oval-large',
      'stone-1',
      'charm-crown',
      'arch',
      'spiral',
      'crystal-blue',
      'triangle',
      'vessel',
    ]) {
      expect(glowOf(key), key).not.toBeNull()
    }
  })

  it('leaves the bark logs and the smoke unlit', () => {
    for (const key of ['column-tall', 'column-bent', 'smoke', 'smoke-blue']) {
      expect(glowOf(key), key).toBeNull()
    }
  })

  it('does not light twice what lights itself', () => {
    expect(glowOf('fungus')).toBeNull()
    expect(glowOf('specks')).toBeNull()
  })

  it('goes out in party mode', () => {
    expect(glowOf('stone-1', { dark: true })).toBeNull()
  })
})
