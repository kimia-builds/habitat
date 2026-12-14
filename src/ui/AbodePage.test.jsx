import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import AbodePage from './AbodePage.jsx'
import { CANVAS_HEIGHT, CANVAS_WIDTH } from './worldCanvas.js'
import { ABODE_SKIES, DEFAULT_ABODE_SKY } from '../game/abode.js'
import { FLORA_CANON } from './floraCanon.js'
import { friendBox } from './tracedFriends.js'

afterEach(cleanup)

// One flora find, as game/flora.js's floraFinds reports it.
const find = (completionId, status, shape = 'n10') => ({
  completionId,
  habitId: 'h1',
  dayKey: '2026-07-16',
  status,
  shape,
})

// One gathered flora on the ground, as game/abode.js's abodeItems
// resolves it (stored place or default spot) — since T4.3b carrying a
// kind and the single id the layout map keys on.
const item = (completionId, over = {}) => ({
  ...find(completionId, 'gathered'),
  kind: 'flora',
  id: completionId,
  x: 0.3,
  y: 0.58,
  ...over,
})

// One owned market object on the ground (T4.3b), keyed by its purchase id.
const objectItem = (id, over = {}) => ({
  kind: 'object',
  id,
  // A slot with no drawing yet, so these tests keep the placeholder
  // glyph's known size; the drawn curiosities have their own tests below.
  objectKey: '15:2',
  price: 12,
  boughtAt: 5000,
  x: 0.3,
  y: 0.58,
  ...over,
})

// The props every render needs: the four handlers, and the save's seed. The
// seed is not optional scenery — it is what deals each flora its shape, size
// and fill (floraDeal.js), so a real Abode always has one.
const defaults = () => ({
  worldSeed: 'seed',
  onDecide: vi.fn(),
  onMove: vi.fn(),
  onSell: vi.fn(),
  onBack: vi.fn(),
})

beforeAll(() => {
  // jsdom can't measure SVG; give the scene a frame so drags have
  // somewhere to land. Clicks are guarded and work regardless.
  SVGSVGElement.prototype.getBoundingClientRect = () => ({
    left: 0,
    top: 0,
    width: 240,
    height: 160,
    right: 240,
    bottom: 160,
    x: 0,
    y: 0,
    toJSON: () => {},
  })
})

describe('the open ground', () => {
  it('shows bare ground when empty — no prose, no count', () => {
    const { container } = render(
      <AbodePage finds={[]} items={[]} {...defaults()} />,
    )
    expect(screen.getByRole('heading', { name: 'your abode' })).toBeDefined()
    expect(screen.getByRole('group', { name: 'the ground' })).toBeDefined()
    // The scene itself: since T5.4 that is the sky layer, not a horizon.
    expect(container.querySelector('.abode-sky-layer')).not.toBeNull()
    expect(container.querySelectorAll('p')).toHaveLength(0)
    expect(screen.queryByRole('button', { name: 'a flora find' })).toBeNull()
  })

  it('stands every gathered flora on the ground — no found dates anywhere', () => {
    render(
      <AbodePage
        finds={[find('c1', 'gathered'), find('c2', 'gathered')]}
        items={[item('c1'), item('c2', { x: 0.7 })]}
        {...defaults()}
      />,
    )
    expect(
      screen.getAllByRole('button', { name: 'a flora find' }),
    ).toHaveLength(2)
    expect(screen.queryByText(/found/)).toBeNull()
  })
})

describe('the waiting list', () => {
  it('keeps undecided flora apart from the ground, with gather / compost', () => {
    const spies = defaults()
    render(<AbodePage finds={[find('c1', 'pending')]} items={[]} {...spies} />)
    expect(
      screen.getByRole('list', { name: 'waiting to decide' }),
    ).toBeDefined()
    fireEvent.click(screen.getByRole('button', { name: 'gather' }))
    expect(spies.onDecide).toHaveBeenCalledWith('c1', 'gathered')
    fireEvent.click(screen.getByRole('button', { name: 'compost' }))
    expect(spies.onDecide).toHaveBeenCalledWith('c1', 'left')
  })

  it('shows no list at all when nothing is waiting', () => {
    render(
      <AbodePage
        finds={[find('c1', 'gathered')]}
        items={[item('c1')]}
        {...defaults()}
      />,
    )
    expect(screen.queryByRole('list', { name: 'waiting to decide' })).toBeNull()
  })
})

// The soil below the frame. jsdom lays nothing out, so give it a place:
// under the 240 x 160 test frame.
function placeSoil() {
  const soil = document.querySelector('.abode-giveback')
  soil.getBoundingClientRect = () => ({
    left: 20,
    top: 200,
    right: 220,
    bottom: 260,
    width: 200,
    height: 60,
  })
  return soil
}

const dragTo = (thing, x, y) => {
  fireEvent.pointerDown(thing, { clientX: 72, clientY: 93 })
  fireEvent.pointerMove(window, { clientX: x, clientY: y })
}

describe('giving things back (T5.6)', () => {
  it('nothing is selected: a plain tap does nothing', () => {
    const spies = { ...defaults(), onOrder: vi.fn(), onToggleLock: vi.fn() }
    render(<AbodePage finds={[]} items={[item('c1')]} {...spies} />)
    const flora = screen.getByRole('button', { name: 'a flora find' })
    fireEvent.pointerDown(flora, { clientX: 72, clientY: 90 })
    fireEvent.pointerUp(window, { clientX: 72, clientY: 90 })
    expect(spies.onOrder).not.toHaveBeenCalled()
    expect(spies.onToggleLock).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'compost' })).toBeNull()
    expect(spies.onMove).not.toHaveBeenCalled()
  })

  it('the soil is there only while dragging', () => {
    render(<AbodePage finds={[]} items={[item('c1')]} {...defaults()} />)
    const soil = placeSoil()
    expect(soil.classList.contains('shown')).toBe(false)
    dragTo(screen.getByRole('button', { name: 'a flora find' }), 100, 100)
    expect(soil.classList.contains('shown')).toBe(true)
    fireEvent.pointerUp(window, { clientX: 100, clientY: 100 })
    expect(soil.classList.contains('shown')).toBe(false)
  })

  it('a flora dropped on the soil is composted, not moved', () => {
    const spies = defaults()
    render(<AbodePage finds={[]} items={[item('c1')]} {...spies} />)
    const soil = placeSoil()
    dragTo(screen.getByRole('button', { name: 'a flora find' }), 120, 230)
    expect(soil.classList.contains('over')).toBe(true)
    // Out of the frame, the thing rides on the pointer.
    expect(document.querySelector('.abode-ghost.shrunk')).not.toBeNull()
    fireEvent.pointerUp(window, { clientX: 120, clientY: 230 })
    expect(spies.onDecide).toHaveBeenCalledWith('c1', 'composted')
    expect(spies.onMove).not.toHaveBeenCalled()
    expect(document.querySelector('.abode-ghost')).toBeNull()
    expect(document.querySelectorAll('.abode-crumble span').length).toBe(30)
  })

  it('a curiosity dropped on the soil is sold', () => {
    const spies = defaults()
    render(<AbodePage finds={[]} items={[objectItem('p1')]} {...spies} />)
    placeSoil()
    dragTo(screen.getByRole('button', { name: 'a curiosity' }), 120, 230)
    fireEvent.pointerUp(window, { clientX: 120, clientY: 230 })
    expect(spies.onSell).toHaveBeenCalledWith('p1')
    expect(spies.onDecide).not.toHaveBeenCalled()
    expect(spies.onMove).not.toHaveBeenCalled()
  })

  it('let go anywhere else outside the frame, it stays and only moves', () => {
    const spies = defaults()
    render(<AbodePage finds={[]} items={[item('c1')]} {...spies} />)
    placeSoil()
    dragTo(screen.getByRole('button', { name: 'a flora find' }), 400, 230)
    fireEvent.pointerUp(window, { clientX: 400, clientY: 230 })
    expect(spies.onDecide).not.toHaveBeenCalled()
    expect(spies.onMove).toHaveBeenCalledWith('c1', { x: 1, y: 1 })
  })

  it('a press the browser cancels changes nothing, even over the soil', () => {
    const spies = defaults()
    render(<AbodePage finds={[]} items={[item('c1')]} {...spies} />)
    placeSoil()
    dragTo(screen.getByRole('button', { name: 'a flora find' }), 120, 230)
    fireEvent.pointerCancel(window)
    fireEvent.pointerUp(window, { clientX: 120, clientY: 230 })
    expect(spies.onDecide).not.toHaveBeenCalled()
    expect(spies.onMove).not.toHaveBeenCalled()
  })
})

describe('dragging', () => {
  it('commits the place as scene fractions on pointer-up, clamped in', () => {
    const spies = defaults()
    render(
      <AbodePage
        finds={[find('c1', 'gathered')]}
        items={[item('c1')]}
        {...spies}
      />,
    )
    const flora = screen.getByRole('button', { name: 'a flora find' })
    fireEvent.pointerDown(flora, { clientX: 72, clientY: 93 })
    // A wiggle below the threshold is not a drag yet.
    fireEvent.pointerMove(window, { clientX: 73, clientY: 93 })
    // Then a real move: three quarters across, halfway down.
    fireEvent.pointerMove(window, { clientX: 180, clientY: 80 })
    fireEvent.pointerUp(window, { clientX: 180, clientY: 80 })
    expect(spies.onMove).toHaveBeenCalledWith('c1', { x: 0.75, y: 0.5 })
  })

  it('never sends a place outside the scene, even if the pointer leaves it', () => {
    const spies = defaults()
    render(
      <AbodePage
        finds={[find('c1', 'gathered')]}
        items={[item('c1')]}
        {...spies}
      />,
    )
    const flora = screen.getByRole('button', { name: 'a flora find' })
    fireEvent.pointerDown(flora, { clientX: 72, clientY: 93 })
    fireEvent.pointerMove(window, { clientX: 400, clientY: -50 })
    fireEvent.pointerUp(window, { clientX: 400, clientY: -50 })
    expect(spies.onMove).toHaveBeenCalledWith('c1', { x: 1, y: 0 })
  })
})

describe('owned objects on the ground (T4.3b)', () => {
  it('stands an owned object among the flora, named a curiosity', () => {
    render(
      <AbodePage
        finds={[find('c1', 'gathered')]}
        items={[item('c1'), objectItem('p1')]}
        worldSeed="seed"
        {...defaults()}
      />,
    )
    expect(screen.getByRole('button', { name: 'a flora find' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'a curiosity' })).toBeDefined()
  })

  it('stands a DRAWN curiosity at its canon size, true to the flora around it', () => {
    // '1:2' is the large oval: 400 x 300 where the Abode's base is 172.5.
    render(
      <AbodePage
        finds={[]}
        items={[objectItem('p1', { objectKey: '1:2' })]}
        worldSeed="seed"
        {...defaults()}
      />,
    )
    const drawing = screen
      .getByRole('button', { name: 'a curiosity' })
      .querySelector('svg')
    expect(Number(drawing.getAttribute('width'))).toBeCloseTo(400, 0)
    expect(Number(drawing.getAttribute('height'))).toBeCloseTo(300, 0)
  })

  it('drags an object like any flora — onMove with its purchase id', () => {
    const spies = defaults()
    render(
      <AbodePage
        finds={[]}
        items={[objectItem('p1')]}
        worldSeed="seed"
        {...spies}
      />,
    )
    const object = screen.getByRole('button', { name: 'a curiosity' })
    fireEvent.pointerDown(object, { clientX: 72, clientY: 93 })
    fireEvent.pointerMove(window, { clientX: 180, clientY: 80 })
    fireEvent.pointerUp(window, { clientX: 180, clientY: 80 })
    expect(spies.onMove).toHaveBeenCalledWith('p1', { x: 0.75, y: 0.5 })
  })
})

// One friend visiting in party mode, as game/friends.js reports them.
const friend = (category, individual, completionId) => ({
  completionId,
  category,
  individual,
  dayKey: '2026-07-20',
})

describe('party mode (T4.4)', () => {
  it('dims the stage while friends visit and lights it again after', () => {
    const { container } = render(
      <AbodePage
        finds={[find('c1', 'gathered')]}
        items={[{ id: 'c1', kind: 'flora', shape: 'n10', x: 0.5, y: 0.8 }]}
        friends={[friend(0, 1, 'f1')]}
        {...defaults()}
        worldSeed="seed"
      />,
    )
    const scene = container.querySelector('.abode-scene')
    const toggle = screen.getByRole('switch', { name: 'party mode' })
    fireEvent.click(toggle)
    expect(scene.classList.contains('party')).toBe(true)
    expect(container.querySelector('.flora-dark')).not.toBeNull()
    fireEvent.click(toggle)
    expect(scene.classList.contains('party')).toBe(false)
    expect(container.querySelector('.flora-dark')).toBeNull()
  })

  // Kimia's call 2026-08-12: all three parts of the toggle name
  // themselves on hover. The switch's ACCESSIBLE name stays "party
  // mode" — a switch has to say what it turns on — while its hover
  // label is the friendlier "pick your mood".
  it('every part of the toggle names itself on hover', () => {
    const { container } = render(
      <AbodePage
        finds={[]}
        items={[]}
        friends={[friend(0, 1, 'f1')]}
        worldSeed="seed"
        {...defaults()}
      />,
    )
    const mode = container.querySelector('.abode-mode')
    const [quiet, gathering] = [...mode.children].filter(
      (child) => child.tagName === 'SPAN',
    )
    expect(quiet.title).toBe('quietude')
    expect(gathering.title).toBe('party mode')
    expect(screen.getByRole('switch', { name: 'party mode' }).title).toBe(
      'pick your mood',
    )
  })

  it('says only "not yet" everywhere while no friend exists', () => {
    const { container } = render(
      <AbodePage finds={[]} items={[]} friends={[]} {...defaults()} />,
    )
    const mode = container.querySelector('.abode-mode')
    expect(mode.title).toBe('not yet')
    for (const child of [...mode.children].filter(
      (c) => c.tagName === 'SPAN',
    )) {
      expect(child.title).toBe('not yet')
    }
  })

  it('the toggle is greyed out — "not yet" — while no friend exists', () => {
    const { container } = render(
      <AbodePage finds={[]} items={[]} friends={[]} {...defaults()} />,
    )
    expect(container.querySelector('.abode-mode-off')).not.toBeNull()
    const toggle = screen.getByRole('switch', { name: 'party mode' })
    expect(toggle.disabled).toBe(true)
    // Toggling does nothing; no friends visit.
    fireEvent.click(toggle)
    expect(screen.queryByRole('img', { name: 'a visiting friend' })).toBeNull()
  })

  it('the toggle ungreys the moment a friend exists, and the friends visit among the flora', () => {
    const { container } = render(
      <AbodePage
        finds={[find('c1', 'gathered')]}
        items={[item('c1')]}
        friends={[friend(0, 1, 'f1'), friend(3, 1, 'f2')]}
        worldSeed="seed"
        {...defaults()}
      />,
    )
    const toggle = screen.getByRole('switch', { name: 'party mode' })
    expect(toggle.disabled).toBe(false)
    fireEvent.click(toggle)
    expect(
      screen.getAllByRole('img', { name: 'a visiting friend' }),
    ).toHaveLength(2)
    // The flora is still there, still itself.
    expect(screen.getByRole('button', { name: 'a flora find' })).toBeDefined()
    // And no signature animation plays anywhere in the Abode.
    expect(container.querySelector('[class*="friend-anim-"]')).toBeNull()
  })

  it('friends are simply present: not draggable, not clickable, no hold state', () => {
    const spies = defaults()
    render(
      <AbodePage
        finds={[]}
        items={[objectItem('p1')]}
        friends={[friend(0, 1, 'f1')]}
        worldSeed="seed"
        {...spies}
      />,
    )
    fireEvent.click(screen.getByRole('switch', { name: 'party mode' }))
    const visitor = screen.getByRole('img', { name: 'a visiting friend' })
    // A press on a friend is not a drag and not a click: nothing moves,
    // nothing is held — the visit is not interactive.
    fireEvent.pointerDown(visitor, { clientX: 72, clientY: 90 })
    fireEvent.pointerMove(window, { clientX: 180, clientY: 80 })
    fireEvent.pointerUp(window, { clientX: 180, clientY: 80 })
    expect(spies.onMove).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'sell' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'compost' })).toBeNull()
  })

  it('friends never overlap one another, however many come', () => {
    // A crowd of the biggest friends, rolled many times over (the scatter
    // is random, so one lucky roll proves nothing).
    const crowd = [8, 8, 8, 5, 5, 9, 9, 0, 0, 0].map((category, i) =>
      friend(category, i + 1, `f${i}`),
    )
    for (let roll = 0; roll < 25; roll++) {
      const { container, unmount } = render(
        <AbodePage
          finds={[]}
          items={[]}
          friends={crowd}
          worldSeed="seed"
          {...defaults()}
        />,
      )
      fireEvent.click(screen.getByRole('switch', { name: 'party mode' }))
      const boxes = [...container.querySelectorAll('.abode-party-friend')].map(
        (node) => {
          const art = node.querySelector('.friend-art')
          const width = parseFloat(art.style.width)
          const [aw, ah] = art.style.aspectRatio.split('/').map(Number)
          return {
            x: (parseFloat(node.style.left) / 100) * CANVAS_WIDTH,
            y: (parseFloat(node.style.top) / 100) * CANVAS_HEIGHT,
            width,
            height: (width * ah) / aw,
          }
        },
      )
      expect(boxes).toHaveLength(crowd.length)
      for (let a = 0; a < boxes.length; a++) {
        for (let b = a + 1; b < boxes.length; b++) {
          const A = boxes[a]
          const B = boxes[b]
          const across =
            Math.min(A.x + A.width / 2, B.x + B.width / 2) -
            Math.max(A.x - A.width / 2, B.x - B.width / 2)
          const down =
            Math.min(A.y, B.y) - Math.max(A.y - A.height, B.y - B.height)
          expect(across > 0 && down > 0).toBe(false)
        }
      }
      unmount()
    }
    // 25 full renders of ten drawn friends take ~3s, so the default 5s limit
    // is too tight when the machine is busy (a full `npm test` timed out at
    // 6s on 2026-11-16). The rolls and the assertion are unchanged.
  }, 30000)

  it('friends at the party glow their own colour', () => {
    const { container } = render(
      <AbodePage
        finds={[]}
        items={[]}
        friends={[friend(0, 1, 'f1')]}
        worldSeed="seed"
        {...defaults()}
      />,
    )
    fireEvent.click(screen.getByRole('switch', { name: 'party mode' }))
    const body = container.querySelector('.abode-party-friend .friend-art-body')
    expect(body.style.color).not.toBe('')
    expect(body.style.color).not.toMatch(/black|rgb\(0, 0, 0\)|#000/)
  })

  it('stores nothing: the ground underneath is left byte-identical', () => {
    const spies = defaults()
    render(
      <AbodePage
        finds={[find('c1', 'gathered')]}
        items={[item('c1')]}
        friends={[friend(0, 1, 'f1')]}
        worldSeed="seed"
        {...spies}
      />,
    )
    const toggle = screen.getByRole('switch', { name: 'party mode' })
    fireEvent.click(toggle) // on
    fireEvent.click(toggle) // off again
    // No write of any kind reached the outside world — no move, no
    // decision, no sell. The layout map never hears about a party.
    expect(spies.onMove).not.toHaveBeenCalled()
    expect(spies.onDecide).not.toHaveBeenCalled()
    expect(spies.onSell).not.toHaveBeenCalled()
    expect(screen.queryByRole('img', { name: 'a visiting friend' })).toBeNull()
  })

  it('flora stay draggable in the middle of a party', () => {
    const spies = defaults()
    render(
      <AbodePage
        finds={[find('c1', 'gathered')]}
        items={[item('c1')]}
        friends={[friend(0, 1, 'f1')]}
        worldSeed="seed"
        {...spies}
      />,
    )
    fireEvent.click(screen.getByRole('switch', { name: 'party mode' }))
    const flora = screen.getByRole('button', { name: 'a flora find' })
    fireEvent.pointerDown(flora, { clientX: 72, clientY: 93 })
    fireEvent.pointerMove(window, { clientX: 180, clientY: 80 })
    fireEvent.pointerUp(window, { clientX: 180, clientY: 80 })
    expect(spies.onMove).toHaveBeenCalledWith('c1', { x: 0.75, y: 0.5 })
  })
})

describe('the ground is a fixed canvas you scroll around (T5.4)', () => {
  it('draws the scene at the shared world-page size, not a stretched one', () => {
    render(<AbodePage finds={[]} items={[]} worldSeed="seed" {...defaults()} />)
    const ground = screen.getByRole('group', { name: 'the ground' })
    // The viewBox is the canvas exactly, so one unit is one pixel — the
    // thing every position in the scene depends on.
    expect(ground.getAttribute('viewBox')).toBe(
      `0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`,
    )
    // And the scene it sits in wears the shared class the stylesheet
    // sizes and refuses to let flexbox squash (index.css, .world-canvas).
    expect(ground.parentElement.classList.contains('world-canvas')).toBe(true)
  })

  it('sits inside a window, so a narrow screen scrolls instead of shrinking', () => {
    render(<AbodePage finds={[]} items={[]} worldSeed="seed" {...defaults()} />)
    const ground = screen.getByRole('group', { name: 'the ground' })
    const scene = ground.parentElement
    expect(scene.classList.contains('world-canvas')).toBe(true)
    expect(scene.parentElement.classList.contains('world-canvas-window')).toBe(
      true,
    )
  })
})

describe('the four skies (T5.4)', () => {
  it('offers one choice per sky, with the chosen one marked', () => {
    render(
      <AbodePage
        finds={[]}
        items={[]}
        worldSeed="seed"
        sky="violet"
        {...defaults()}
      />,
    )
    const group = screen.getByRole('radiogroup')
    const choices = within(group).getAllByRole('radio')
    expect(choices).toHaveLength(ABODE_SKIES.length)
    // Exactly one is the answer in force — the whole point of a radio
    // group, and what tells Kimia which sky she is looking at.
    const chosen = choices.filter(
      (c) => c.getAttribute('aria-checked') === 'true',
    )
    expect(chosen).toHaveLength(1)
  })

  it('asks for a new sky when one is pressed, and does not decide alone', () => {
    const spies = defaults()
    const onChooseSky = vi.fn()
    render(
      <AbodePage
        finds={[]}
        items={[]}
        worldSeed="seed"
        sky={DEFAULT_ABODE_SKY}
        onChooseSky={onChooseSky}
        {...spies}
      />,
    )
    const choices = screen.getAllByRole('radio')
    const other = choices.find(
      (c) => c.getAttribute('aria-checked') === 'false',
    )
    fireEvent.click(other)
    expect(onChooseSky).toHaveBeenCalledTimes(1)
    // The name it reports back is one of the four the game knows, which
    // is what storage will validate before it is saved.
    expect(ABODE_SKIES).toContain(onChooseSky.mock.calls[0][0])
    // Choosing a sky is not a move, a decision or a sale.
    expect(spies.onMove).not.toHaveBeenCalled()
    expect(spies.onDecide).not.toHaveBeenCalled()
    expect(spies.onSell).not.toHaveBeenCalled()
  })

  it('draws no ground and no horizon — the sky is the whole scene', () => {
    render(<AbodePage finds={[]} items={[]} worldSeed="seed" {...defaults()} />)
    const ground = screen.getByRole('group', { name: 'the ground' })
    // Kimia's call 2026-08-21: one opaque sky edge to edge, with
    // everything sitting cleanly on top of it.
    expect(ground.querySelector('.abode-soil')).toBeNull()
    expect(ground.querySelector('.abode-horizon')).toBeNull()
  })

  it('puts the sky behind everything rather than inside the drawing', () => {
    render(<AbodePage finds={[]} items={[]} worldSeed="seed" {...defaults()} />)
    const scene = screen.getByRole('group', {
      name: 'the ground',
    }).parentElement
    const layer = scene.querySelector('.abode-sky-layer')
    expect(layer).not.toBeNull()
    // It is a sibling BEFORE the ground drawing, so nothing Kimia
    // arranges has to be drawn around it.
    expect(layer.nextElementSibling).toBe(
      screen.getByRole('group', { name: 'the ground' }),
    )
  })
})

// T5.3i — the real flora and the real friends on the ground, and the one thing
// that must hold between them: Kimia's rule that the canon sizes hold in
// relation to each other everywhere and always. These tests never assert a
// pixel size; they assert RATIOS, so tuning the scene's base is free and
// bending a proportion is not.
describe('the real flora on the ground', () => {
  // Two finds from two regions, so two different shapes.
  const twoShapes = () => ({ first: 'c1', second: 'c2' })

  function floraOnGround(container) {
    return [...container.querySelectorAll('.abode-flora-art')]
  }

  it('draws each find at its own dealt shape and size, at the one flora size', () => {
    const { first, second } = twoShapes()
    const { container } = render(
      <AbodePage
        finds={[find(first, 'gathered'), find(second, 'gathered', '1')]}
        items={[item(first), item(second, { x: 0.7, shape: '1' })]}
        {...defaults()}
      />,
    )
    const [a, b] = floraOnGround(container)
    expect(a).toBeDefined()
    expect(b).toBeDefined()
    const heights = [a, b]
      .map((svg) => Number(svg.getAttribute('height')))
      .sort((x, y) => x - y)
    // One size for every find: different shapes, the same height.
    expect(heights[1]).toBeCloseTo(heights[0], 5)
  })

  it('stands every flora on its own foot, whatever its height', () => {
    const { first, second } = twoShapes()
    const { container } = render(
      <AbodePage
        finds={[find(first, 'gathered'), find(second, 'gathered', '1')]}
        items={[item(first), item(second, { x: 0.7, shape: '1' })]}
        {...defaults()}
      />,
    )
    // Both were placed on the same ground line, so both must have their
    // BOTTOM there — a taller plant grows upward, it does not sink.
    for (const svg of floraOnGround(container)) {
      const foot =
        Number(svg.getAttribute('y')) + Number(svg.getAttribute('height'))
      expect(foot).toBeCloseTo(0.58 * CANVAS_HEIGHT, 5)
    }
  })

  it('measures the visiting friends against the same base as the flora', () => {
    const { first } = twoShapes()
    const { container } = render(
      <AbodePage
        finds={[find(first, 'gathered')]}
        items={[item(first)]}
        friends={[friend(0, 1, 'f1'), friend(8, 1, 'f2')]}
        {...defaults()}
      />,
    )
    fireEvent.click(screen.getByRole('switch', { name: 'party mode' }))
    const widths = [...container.querySelectorAll('.friend-art')].map((node) =>
      Number(node.style.width.replace('px', '')),
    )
    expect(widths).toHaveLength(2)
    // A plip against a chitu, at whatever base this scene chose: the character
    // sheet's own proportion, unbent.
    const [plip, chitu] = widths
    expect(chitu / plip).toBeCloseTo(
      friendBox('chitu', 1).width / friendBox('plip', 1).width,
      5,
    )
    // …and the flora is in the SAME scale, not merely true to its own family:
    // a small flora is 0.28 where the chitu's width is 1.
    const floraHeight = Number(
      floraOnGround(container)[0].getAttribute('height'),
    )
    expect(floraHeight / chitu).toBeCloseTo(
      FLORA_CANON.small / friendBox('chitu', 1).width,
      5,
    )
  })

  it('shows the finds waiting to be decided as the flora they are', () => {
    const { first, second } = twoShapes()
    const { container } = render(
      <AbodePage
        finds={[find(first, 'pending'), find(second, 'pending', '1')]}
        items={[]}
        {...defaults()}
      />,
    )
    const waiting = container.querySelectorAll('.abode-list svg[viewBox]')
    expect(waiting).toHaveLength(2)
    const heights = [...waiting]
      .map((svg) => parseFloat(svg.getAttribute('height')))
      .sort((x, y) => x - y)
    // The doorstep sizes from the smallest FLORA rather than the smallest
    // friend — it holds nothing else — but every find is the same height.
    expect(heights[1]).toBeCloseTo(heights[0], 5)
  })
})

describe('the rotate toggle (T5.6)', () => {
  // A curiosity at (0.3, 0.58) on the 240 x 160 test frame (scale 0.24):
  // its middle sits at screen (72, 77.76).
  const CENTRE = { x: 72, y: 77.76 }

  function setUp(over = {}) {
    const spies = { ...defaults(), onTurn: vi.fn() }
    render(<AbodePage finds={[]} items={[objectItem('p1', over)]} {...spies} />)
    return spies
  }
  const toggle = () => screen.getByRole('switch', { name: 'rotate' })
  const thing = () => screen.getByRole('button', { name: 'a curiosity' })
  const turnedBy = () =>
    thing()
      .getAttribute('transform')
      ?.match(/rotate\([^)]*\)/)?.[0] ?? null
  const degrees = () =>
    Number(turnedBy()?.slice('rotate('.length).split(' ')[0])
  const quarterTurn = () => {
    fireEvent.pointerDown(thing(), {
      clientX: CENTRE.x + 40,
      clientY: CENTRE.y,
    })
    fireEvent.pointerMove(window, { clientX: CENTRE.x, clientY: CENTRE.y + 40 })
  }

  it('is off to begin with, so a drag moves', () => {
    const spies = setUp()
    expect(toggle().getAttribute('aria-checked')).toBe('false')
    quarterTurn()
    fireEvent.pointerUp(window, { clientX: CENTRE.x, clientY: CENTRE.y + 40 })
    expect(spies.onMove).toHaveBeenCalledTimes(1)
    expect(spies.onTurn).not.toHaveBeenCalled()
  })

  it('on, a drag turns like a dial and keeps itself on release', () => {
    const spies = setUp()
    fireEvent.click(toggle())
    quarterTurn()
    expect(degrees()).toBeCloseTo(90)
    fireEvent.pointerUp(window)
    expect(spies.onTurn).toHaveBeenCalledTimes(1)
    expect(spies.onTurn.mock.calls[0][0]).toBe('p1')
    expect(spies.onTurn.mock.calls[0][1]).toBeCloseTo(90)
    expect(spies.onMove).not.toHaveBeenCalled()
  })

  it('starts from the angle it already has', () => {
    setUp({ angle: 30 })
    fireEvent.click(toggle())
    quarterTurn()
    expect(degrees()).toBeCloseTo(120)
  })

  it('on, nothing can be given back', () => {
    const spies = setUp()
    fireEvent.click(toggle())
    const soil = document.querySelector('.abode-giveback')
    soil.getBoundingClientRect = () => ({
      left: 0,
      top: 200,
      right: 240,
      bottom: 260,
      width: 240,
      height: 60,
    })
    fireEvent.pointerDown(thing(), { clientX: 72, clientY: 90 })
    fireEvent.pointerMove(window, { clientX: 120, clientY: 230 })
    expect(soil.classList.contains('shown')).toBe(false)
    fireEvent.pointerUp(window, { clientX: 120, clientY: 230 })
    expect(spies.onSell).not.toHaveBeenCalled()
    expect(spies.onMove).not.toHaveBeenCalled()
  })

  it('a tap while on turns nothing', () => {
    const spies = setUp()
    fireEvent.click(toggle())
    fireEvent.pointerDown(thing(), { clientX: 90, clientY: 90 })
    fireEvent.pointerUp(window, { clientX: 90, clientY: 90 })
    expect(spies.onTurn).not.toHaveBeenCalled()
  })

  it('friends are not turnable: a held friend does not exist', () => {
    render(
      <AbodePage
        finds={[]}
        items={[]}
        friends={[{ completionId: 'f1', category: 'plip', individual: 0 }]}
        {...defaults()}
      />,
    )
    expect(screen.queryByRole('button', { name: 'rotate' })).toBeNull()
  })
})

describe('the order and lock toggles (T5.8)', () => {
  const setUp = (over = {}) => {
    const spies = { ...defaults(), onOrder: vi.fn(), onToggleLock: vi.fn() }
    render(<AbodePage finds={[]} items={[objectItem('p1', over)]} {...spies} />)
    return spies
  }
  const toggle = (name) => screen.getByRole('switch', { name })
  const thing = () => screen.getByRole('button', { name: 'a curiosity' })
  const tap = () => {
    fireEvent.pointerDown(thing(), { clientX: 72, clientY: 90 })
    fireEvent.pointerUp(window, { clientX: 72, clientY: 90 })
  }

  it('only one of the three toggles is on at a time', () => {
    setUp()
    fireEvent.click(toggle('rotate'))
    fireEvent.click(toggle('order'))
    fireEvent.click(toggle('lock'))
    expect(
      ['rotate', 'order', 'lock'].map((name) =>
        toggle(name).getAttribute('aria-checked'),
      ),
    ).toEqual(['false', 'false', 'true'])
  })

  it('order: the first click is marked fresh, the next one is not', () => {
    const spies = setUp()
    fireEvent.click(toggle('order'))
    tap()
    tap()
    expect(spies.onOrder.mock.calls).toEqual([
      ['p1', true, []],
      ['p1', false, []],
    ])
  })

  it('order: names only the things whose frames cross the clicked one', () => {
    const spies = { ...defaults(), onOrder: vi.fn() }
    const things = [
      objectItem('p1'),
      item('near', { x: 0.31 }),
      item('far', { x: 0.9 }),
    ]
    render(<AbodePage finds={[]} items={things} {...spies} />)
    fireEvent.click(toggle('order'))
    tap()
    expect(spies.onOrder).toHaveBeenCalledWith('p1', true, ['near'])
  })

  it('lock: a click asks to lock or unlock', () => {
    const spies = setUp({ locked: true })
    fireEvent.click(toggle('lock'))
    tap()
    expect(spies.onToggleLock).toHaveBeenCalledWith('p1')
  })

  it('a locked thing will not move, lock toggle on or off', () => {
    const spies = setUp({ locked: true })
    fireEvent.pointerDown(thing(), { clientX: 72, clientY: 90 })
    fireEvent.pointerMove(window, { clientX: 150, clientY: 120 })
    fireEvent.pointerUp(window, { clientX: 150, clientY: 120 })
    expect(spies.onMove).not.toHaveBeenCalled()
    expect(thing().getAttribute('aria-disabled')).toBe('true')
    fireEvent.click(toggle('lock'))
    fireEvent.pointerDown(thing(), { clientX: 72, clientY: 90 })
    fireEvent.pointerUp(window, { clientX: 150, clientY: 120 })
    expect(spies.onMove).not.toHaveBeenCalled()
  })

  it('the dim is there only while the lock toggle is on', () => {
    setUp({ locked: true })
    const dimmed = () =>
      document.querySelector('.abode-scene.locking .abode-flora-hold.locked')
    expect(dimmed()).toBeNull()
    fireEvent.click(toggle('lock'))
    expect(dimmed()).not.toBeNull()
    fireEvent.click(toggle('lock'))
    expect(dimmed()).toBeNull()
  })
})
