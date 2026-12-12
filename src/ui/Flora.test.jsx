import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import Flora, { floraBox } from './Flora.jsx'
import { floraHeight, floraWidth } from './floraCanon.js'
import { FLORA_PARTY_DARK } from './floraColours.js'
import { floraIdentity } from './floraDeal.js'

afterEach(cleanup)

const SEED = 'seed'
const BASE = 100

function draw(completionId, props = {}) {
  const { container } = render(
    <Flora
      completionId={completionId}
      worldSeed={SEED}
      shape="n10"
      base={BASE}
      {...props}
    />,
  )
  return container.querySelector('svg')
}

describe('a flora drawn for real', () => {
  it('stands at the size the canon gives its dealt class', () => {
    const svg = draw('c1')
    const { silhouette, sizeClass } = floraIdentity('c1', SEED, 'n10')
    expect(svg.getAttribute('height')).toBe(
      String(floraHeight(sizeClass, BASE)),
    )
    expect(svg.getAttribute('width')).toBe(
      String(floraWidth(sizeClass, silhouette, BASE)),
    )
    // The drawing keeps its own shape: the box is the trace's canvas, so
    // nothing is ever stretched to fit.
    expect(svg.getAttribute('viewBox')).toBe(
      `0 0 ${silhouette.viewBox.w} ${silhouette.viewBox.h}`,
    )
  })

  it('goes one charcoal shape with no aura when dark (party mode)', () => {
    const svg = draw('c1', { dark: true })
    const paths = svg.querySelectorAll('path')
    expect(paths).toHaveLength(1)
    expect(paths[0].getAttribute('fill')).toBe(FLORA_PARTY_DARK)
    expect(svg.querySelector('filter')).toBeNull()
  })

  it('is one solid shape in its own colour, with no outline', () => {
    const svg = draw('c1')
    const { silhouette, fill } = floraIdentity('c1', SEED, 'n10')
    const paths = [...svg.querySelectorAll('path')]
    // aura and body — nothing else.
    expect(paths).toHaveLength(2)
    for (const p of paths) expect(p.getAttribute('d')).toBe(silhouette.d)
    const body = paths[1]
    expect(body.getAttribute('fill')).toBe(fill.hex)
    // Solid, so no star of the sky shows through.
    expect(body.getAttribute('fill-opacity')).toBeNull()
    expect(body.getAttribute('stroke')).toBeNull()
  })

  it('glows its own body colour, in the drawing rather than around it', () => {
    const svg = draw('c1')
    const { fill } = floraIdentity('c1', SEED, 'n10')
    const aura = svg.querySelector('path[filter]')
    expect(aura.getAttribute('fill')).toBe(fill.hex)
    expect(aura.getAttribute('filter')).toMatch(/^url\(#/)
    // The colour is on the element too, so a stylesheet can light a held
    // plant in its own light without knowing which one it is.
    expect(svg.style.color).not.toBe('')
  })

  it('gives two flora on one page ids of their own', () => {
    const { container } = render(
      <>
        <Flora
          completionId="c1"
          worldSeed={SEED}
          shape="n10"
          base={BASE}
          idPrefix="first-"
        />
        <Flora
          completionId="c1"
          worldSeed={SEED}
          shape="n10"
          base={BASE}
          idPrefix="second-"
        />
      </>,
    )
    const ids = [...container.querySelectorAll('filter')].map((c) => c.id)
    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)
  })
})

describe('the room a find needs', () => {
  it('is the same answer the drawing gives itself', () => {
    const svg = draw('c2')
    const box = floraBox('c2', SEED, 'n10', BASE)
    expect(svg.getAttribute('width')).toBe(String(box.width))
    expect(svg.getAttribute('height')).toBe(String(box.height))
  })
})

describe('the glow at rest', () => {
  it('carries the shared flora class, which the stylesheet lights', () => {
    const svg = draw('c1', { className: 'extra' })
    expect(svg.classList.contains('flora')).toBe(true)
    expect(svg.classList.contains('extra')).toBe(true)
  })
})
