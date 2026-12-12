import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import BookcasePage from './BookcasePage.jsx'

afterEach(cleanup)

// One publication on the shelf, as game/bookcase.js's bookcaseItems
// resolves it (stored place or default slot, always complete).
const item = (id, type = 'magazine', over = {}) => ({
  id,
  type,
  dayKey: '2026-07-16',
  publicationId: null,
  x: 0.3,
  row: 0,
  facing: 'spine',
  shelved: true,
  ...over,
})

const handlers = () => ({
  onMove: vi.fn(),
  onFace: vi.fn(),
  onRead: vi.fn(),
  onDonate: vi.fn(),
  onKeep: vi.fn(),
  onBack: vi.fn(),
})

beforeAll(() => {
  // jsdom can't measure SVG; give the shelf a frame so drags have
  // somewhere to land. Clicks are guarded and work regardless.
  SVGSVGElement.prototype.getBoundingClientRect = () => ({
    left: 0,
    top: 0,
    width: 240,
    height: 180,
    right: 240,
    bottom: 180,
    x: 0,
    y: 0,
    toJSON: () => {},
  })
})

describe('the constant bookshelf', () => {
  it('shows bare shelves when empty — no prose, no count', () => {
    const { container } = render(<BookcasePage items={[]} {...handlers()} />)
    expect(
      screen.getByRole('heading', { name: 'readers library' }),
    ).toBeDefined()
    expect(screen.getByRole('group', { name: 'the bookshelf' })).toBeDefined()
    expect(container.querySelectorAll('.bookshelf-plank')).toHaveLength(1)
    expect(container.querySelectorAll('p')).toHaveLength(0)
    expect(screen.queryByRole('button', { name: /a magazine/ })).toBeNull()
  })

  it('renders every publication as a spine', () => {
    render(
      <BookcasePage
        items={[item('c1:0', 'magazine'), item('c2:0', 'novel')]}
        {...handlers()}
      />,
    )
    expect(screen.getByRole('button', { name: 'a magazine' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'a novel' })).toBeDefined()
    // Nothing face-out yet: no read buttons anywhere.
    expect(screen.queryByRole('button', { name: /read/ })).toBeNull()
  })

  it('publications carry no glow (books update, 2026-12-12)', () => {
    const { container } = render(
      <BookcasePage items={[item('c1:0', 'magazine')]} {...handlers()} />,
    )
    expect(container.querySelector('[filter]')).toBeNull()
  })
})

describe('spine ↔ front', () => {
  it('a click (press without movement) turns a spine face-out', () => {
    const spies = handlers()
    render(<BookcasePage items={[item('c1:0')]} {...spies} />)
    const book = screen.getByRole('button', { name: 'a magazine' })
    fireEvent.pointerDown(book, { clientX: 20, clientY: 150 })
    fireEvent.pointerUp(window, { clientX: 20, clientY: 150 })
    expect(spies.onFace).toHaveBeenCalledWith('c1:0', 'front')
    expect(spies.onMove).not.toHaveBeenCalled()
  })

  it('the keyboard turns a book too', () => {
    const spies = handlers()
    render(<BookcasePage items={[item('c1:0')]} {...spies} />)
    fireEvent.keyDown(screen.getByRole('button', { name: 'a magazine' }), {
      key: 'Enter',
    })
    expect(spies.onFace).toHaveBeenCalledWith('c1:0', 'front')
  })

  it('a face-out cover offers reading, and a click elsewhere on the cover turns it back', () => {
    const spies = handlers()
    render(
      <BookcasePage
        items={[item('c1:0', 'novel', { facing: 'front' })]}
        {...spies}
      />,
    )
    expect(screen.getByRole('button', { name: 'read a novel' })).toBeDefined()
    const cover = screen.getByRole('button', { name: 'a novel' })
    fireEvent.pointerDown(cover, { clientX: 20, clientY: 150 })
    fireEvent.pointerUp(window, { clientX: 21, clientY: 150 })
    expect(spies.onFace).toHaveBeenCalledWith('c1:0', 'spine')
  })

  it('a face-out cover has one inner control, for reading', () => {
    const { container } = render(
      <BookcasePage
        items={[item('c1:0', 'magazine', { facing: 'front' })]}
        {...handlers()}
      />,
    )
    const cover = screen.getByRole('button', { name: 'a magazine' })
    expect(cover.querySelectorAll('[role="button"]')).toHaveLength(1)
    expect(container.querySelector('svg svg')).toBeNull()
  })

  it('the read side opens the spread popup — and reading stores nothing (no facing flip)', () => {
    const spies = handlers()
    const front = item('c1:0', 'dictionary', { facing: 'front' })
    render(<BookcasePage items={[front]} {...spies} />)
    const zone = screen.getByRole('button', { name: 'read a dictionary' })
    fireEvent.pointerDown(zone, { clientX: 20, clientY: 150 })
    fireEvent.pointerUp(window, { clientX: 20, clientY: 150 })
    expect(spies.onRead).toHaveBeenCalledWith(front)
    expect(spies.onFace).not.toHaveBeenCalled()
    expect(spies.onMove).not.toHaveBeenCalled()
  })
})

describe('the turning motion', () => {
  it('plays on the book just turned, and not when the shelf opens', () => {
    const spies = handlers()
    const { container, rerender } = render(
      <BookcasePage items={[item('c1:0')]} {...spies} />,
    )
    expect(container.querySelector('.book-turn')).toBeNull()
    fireEvent.keyDown(screen.getByRole('button', { name: 'a magazine' }), {
      key: 'Enter',
    })
    rerender(
      <BookcasePage
        items={[item('c1:0', 'magazine', { facing: 'front' })]}
        {...spies}
      />,
    )
    expect(container.querySelector('.book-turn')).not.toBeNull()
  })
})

describe('dragging', () => {
  it('sends where the book was let go, for the shelf to settle', () => {
    const spies = handlers()
    render(<BookcasePage items={[item('c1:0')]} {...spies} />)
    const book = screen.getByRole('button', { name: 'a magazine' })
    fireEvent.pointerDown(book, { clientX: 72, clientY: 150 })
    // A wiggle below the threshold is not a drag yet.
    fireEvent.pointerMove(window, { clientX: 73, clientY: 150 })
    // Then a real move, towards the right end of the middle shelf.
    fireEvent.pointerMove(window, { clientX: 235, clientY: 110 })
    fireEvent.pointerUp(window, { clientX: 235, clientY: 110 })
    const [id, place] = spies.onMove.mock.calls[0]
    expect(id).toBe('c1:0')
    expect(Number.isFinite(place.row)).toBe(true)
    expect(place.x).toBeGreaterThan(0.9)
    expect(place.x).toBeLessThanOrEqual(1)
    expect(spies.onFace).not.toHaveBeenCalled()
  })

  it('never sends a place outside the shelf, even if the pointer leaves it', () => {
    const spies = handlers()
    render(<BookcasePage items={[item('c1:0')]} {...spies} />)
    const book = screen.getByRole('button', { name: 'a magazine' })
    fireEvent.pointerDown(book, { clientX: 72, clientY: 150 })
    fireEvent.pointerMove(window, { clientX: 400, clientY: -50 })
    fireEvent.pointerUp(window, { clientX: 400, clientY: -50 })
    const [, place] = spies.onMove.mock.calls[0]
    expect(Number.isFinite(place.row)).toBe(true)
    expect(place.x).toBeLessThanOrEqual(1)
  })
})

describe('a new book waiting', () => {
  const waiting = item('c1:0', 'novel', { shelved: false })

  it('waits above the shelf, not on it, with two choices', () => {
    const { container } = render(
      <BookcasePage items={[waiting]} {...handlers()} />,
    )
    expect(container.querySelector('.book')).toBeNull()
    expect(container.querySelectorAll('.book-waiting button')).toHaveLength(2)
  })

  it('keep sends it to the shelf; read opens it and keeps nothing', () => {
    const spies = handlers()
    const { container } = render(<BookcasePage items={[waiting]} {...spies} />)
    const [keep, read] = container.querySelectorAll('.book-waiting button')
    fireEvent.click(read)
    expect(spies.onRead).toHaveBeenCalledWith(waiting)
    expect(spies.onKeep).not.toHaveBeenCalled()
    fireEvent.click(keep)
    expect(spies.onKeep).toHaveBeenCalledWith('c1:0', expect.any(Number))
  })
})

describe('donating', () => {
  // The soil, measured below the 240 x 180 shelf jsdom is given.
  function drag(clientY) {
    const h = handlers()
    const { container } = render(<BookcasePage items={[item('c1:0')]} {...h} />)
    container.querySelector('.abode-giveback').getBoundingClientRect = () => ({
      left: 0,
      right: 240,
      top: 200,
      bottom: 260,
      width: 240,
      height: 60,
    })
    const book = screen.getByRole('button', { name: 'a magazine' })
    fireEvent.pointerDown(book, { clientX: 72, clientY: 170, button: 0 })
    fireEvent.pointerMove(window, { clientX: 100, clientY })
    const shown = container.querySelector('.abode-giveback.shown')
    fireEvent.pointerUp(window, { clientX: 100, clientY })
    return { h, shown }
  }

  it('gives the book away when let go on the soil', () => {
    const { h, shown } = drag(230)
    expect(shown).not.toBeNull()
    expect(h.onDonate).toHaveBeenCalledWith('c1:0')
    expect(h.onMove).not.toHaveBeenCalled()
  })

  it('only moves it when let go anywhere else', () => {
    const { h } = drag(400)
    expect(h.onDonate).not.toHaveBeenCalled()
    expect(h.onMove).toHaveBeenCalled()
  })
})
