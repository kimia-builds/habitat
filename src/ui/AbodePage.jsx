// The Abode proper (T4.3): OPEN GROUND under sky — a patch of N-Z-D,
// no walls, the same quiet scene whether it holds one gathered flora
// or fifty (Kimia's decisions 2026-07-20). Play, not inventory
// management: everything on the ground is a floating thing — drag it
// anywhere and arrange freely; the arrangement is remembered per item
// (storage v6's abodeLayout, game/abode.js — and composting a find,
// undoing the completion that dropped it, or selling an object back
// quietly takes the item and its place with it).
//
// Two kinds share the ground: gathered flora (T4.3) and the market
// objects Kimia owns (T4.3b). NOTHING IS SELECTED (T5.6, 2026-12-12):
// dragging a thing moves it. Dragging it out of the frame and letting go
// on the soil below gives it back — compost for a flora, sell for an
// object, always at exactly the price paid (spec §5: no penalty, no
// spread). There is no undo.
// No found dates anywhere (Kimia's call — the Bookcase/Map rule).
//
// Flora still waiting to be decided (gather / compost) are NOT on the
// ground: they wait in a small plain list above it — the doorstep.
// They aren't home yet, so they get no place until gathered.
//
// Flora are code-drawn placeholder sprigs in the expedition stream's
// mint until the T5.3 art pass, and stay generic ("a flora find")
// until T6.1 names the species; objects are seeded curiosities
// (ui/ObjectGlyph.jsx), generic ("a curiosity") on the same schedule.
//
// ORDER AND LOCK (T5.8). Two more toggles beside rotate; at most one of
// the three is on. ORDER: a click moves a thing through the layers (the
// rule is game/abode.js's cycleLayer). LOCK: a click locks or unlocks it.
// A locked thing wears a small padlock and behaves like the sky: it
// cannot be moved, turned, reordered or given back, and presses pass
// through it to whatever is behind (except while the lock toggle is on,
// so it can be unlocked). Layers change through ORDER only.
//
// ROTATE (a toggle above the Abode, T5.6 — it replaces the rotate / save /
// cancel words of T5.5). While it is on, pressing a thing and dragging
// turns it about its own centre, flat in the plane of the screen, by how
// far the pointer circles it (a dial; game/abode.js's dialAngle). Nothing
// can be moved or given back meanwhile, and a turn keeps itself. Friends
// are not turned.
//
// PARTY MODE (T4.4, spec §5b): the quiet / party toggle — a switch
// with an icon on either side — pops the friends we have made up
// AMONG the flora in a randomised formation. The flora and objects
// keep their exact places and stay draggable (party mode only ever
// adds, never disturbs); friends are not draggable, their formation is
// not remembered (a refresh, or re-toggling, re-rolls it), and NOTHING
// about a party is stored. Friends are simply present here — the
// signature animations never play in the Abode (decision 2026-07-20).
// The toggle is greyed out, reading "not yet", until the first friend
// exists.

import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import {
  ABODE_SKIES,
  DEFAULT_ABODE_SKY,
  dialAngle,
  normalizeAngle,
  stackOrder,
} from '../game/abode.js'
import { COMPOST_CRUMBLE_MS } from '../game/constants.js'
import { DRAWN_CURIOSITIES } from '../game/market.js'
import Curiosity, {
  CuriosityDefs,
  curiosityBox,
  curiosityColour,
} from './Curiosity.jsx'
import Find, { findBox, findColour } from './Find.jsx'
import Friend from './Friend.jsx'
import Keepsake, { keepsakeBox } from './Keepsake.jsx'
import {
  Crumble,
  DragGhost,
  DropZone,
  EDGE_SCROLL_EVERY_MS,
  EDGE_SCROLL_STEP_PX,
  EDGE_SCROLL_ZONE_PX,
  isOverZone,
} from './GivingBack.jsx'
import ObjectGlyph from './ObjectGlyph.jsx'
import { floraBaseWhereSmallestIs } from './floraCanon.js'
import { keepsakeThing } from './arrivalText.js'
import { FRIEND_CATEGORIES } from '../game/constants.js'
import { baseWhereSmallestIs } from './friendCanon.js'
import { friendBox } from './tracedFriends.js'
import { useText } from './language.jsx'
import { objectUnitScale } from './objectCanon.js'
import { AbodeSky } from './sky.jsx'
import { CANVAS_HEIGHT, CANVAS_VIEWBOX, CANVAS_WIDTH } from './worldCanvas.js'

// The drawing frame (T5.4, 2026-08-21): the shared world-page canvas,
// a fixed 1000 × 600 pixels that never shrinks to fit a window — see
// worldCanvas.js for why, and index.css for the window that scrolls
// around it. The ground is constant — it never grows or reshapes;
// crowding is solved by Kimia's own arranging (the bookshelf
// precedent). The horizon sits at the fraction game/abode.js exports,
// so default spots land on the ground below it.
//
// One unit here is one pixel, which it was not before: the ground used
// to be a 240-unit drawing stretched to fill the text column.
const WIDTH = CANVAS_WIDTH
const HEIGHT = CANVAS_HEIGHT

// THE OLD SCENE'S SCALE. Before the T5.4 canvas the ground was a
// 240-unit drawing stretched to about 574px, so a unit there was 2.4
// pixels here. The things still wearing placeholder glyphs keep that
// scale, so the visible change stays the GROUND getting bigger rather
// than the whole picture zooming in.
const OLD_SCENE_SCALE = 2.4

// HOW MUCH ROOM THE GROWING AND WALKING THINGS GET HERE (T5.3i,
// 2026-08-21). One base number for the whole scene: every flora and
// every visiting friend is a fraction of it, so the two families stand
// true to each other and to their own kind — floraCanon.js and
// friendCanon.js speak the same scale, which is the entire point of
// having built them that way.
//
// Chosen by Kimia's rule for picking a base: size up from the SMALLEST
// thing, not the biggest. The smallest thing that can stand on this
// ground is a plip, so say how big a plip must be before its drawing
// reads and let everything else follow. 24px is what a plip gets in the
// Guest Book list, judged there and the same size on screen here.
//
// What that makes, for a person reading rather than computing: a flora 48px
// tall and the largest friend 173px wide.
const SCENE_BASE = baseWhereSmallestIs(24)

// THE DOORSTEP'S OWN BASE. The little list of finds waiting to be decided is
// not the ground: it holds flora and nothing else, so it sizes from the
// smallest FLORA rather than from the smallest friend. A flora stands 1.6rem,
// about a line of text.
const DOORSTEP_BASE = floraBaseWhereSmallestIs(1.6)

// A curiosity that has no drawing yet is still a placeholder glyph, and
// keeps the placeholder's size. The eight DRAWN ones (game/market.js's
// DRAWN_CURIOSITIES) ask the canon instead — objectCanon.js, the same
// table the flora and the friends share — so nothing here invents a size.
const OBJECT_SIZE = 20 * OLD_SCENE_SCALE // 48px

// A press becomes a drag once the pointer travels this many pixels;
// anything shorter is a tap, which only does something while the order or
// lock toggle is on. A
// real screen pixel, unrelated to the scene's units — it measures a finger,
// not a drawing — though since T5.4 the two happen to be the same thing.
const DRAG_THRESHOLD_PX = 4

// A pointer this close to the item's centre has no direction to speak of
// — a hair's move there swings the angle wildly — so the turn waits until
// the pointer is outside it.
const DIAL_DEAD_ZONE_PX = 6

// How far below a thing's foot its padlock sits, and how close to the frame's
// bottom edge the padlock may go.
const PADLOCK_DROP = 10
const PADLOCK_REACH = 11

// Room round the dragged figure for its glow and for any turn it wears.
const GHOST_MARGIN = 24

// The randomised formation (spec §5b): friends scattered across the
// ground half of the scene. Deliberately UNseeded — a refresh (or a
// re-toggle) re-rolls it, and nothing about a party is stored.
//
// NO TWO FRIENDS MAY OVERLAP (Kimia, 2026-11-12). Each friend is a box as big as
// its drawing (the canon says how big), standing ON its point — centred
// sideways, its feet at the point. Each one is placed by trying random spots
// until its box clears every friend already placed; the biggest are placed
// first because they are the hardest to fit. If a crowd is so large that no
// clear spot exists, the friend takes the least-overlapping spot found, so a
// party always happens rather than hanging.
const PLACEMENT_TRIES = 300

function sceneBox(friend) {
  return friendBox(FRIEND_CATEGORIES[friend.category]?.key, SCENE_BASE)
}

// How much two friends' boxes overlap, in square pixels (0 = clear).
function overlapArea(a, b) {
  const across =
    Math.min(a.x + a.width / 2, b.x + b.width / 2) -
    Math.max(a.x - a.width / 2, b.x - b.width / 2)
  const down = Math.min(a.y, b.y) - Math.max(a.y - a.height, b.y - b.height)
  return across > 0 && down > 0 ? across * down : 0
}

// If the friends placed so far leave no clear spot for the next one, the
// whole scatter starts over (2026-11-16: one unlucky early placement could
// box the last friend in and let a small overlap through, in about 1 roll
// in 200 for a crowd of ten big friends). Only a crowd that cannot fit at
// all, in any of these fresh scatters, falls back to the least-overlapping.
const FORMATION_ATTEMPTS = 60

function rollFormation(friends) {
  const sized = friends.map((friend) => ({ friend, ...sceneBox(friend) }))
  const biggestFirst = [...sized].sort(
    (a, b) => b.width * b.height - a.width * a.height,
  )
  let bestTry = null
  for (let attempt = 0; attempt < FORMATION_ATTEMPTS; attempt++) {
    const tried = scatterOnce(biggestFirst)
    if (!bestTry || tried.crowding < bestTry.crowding) bestTry = tried
    if (tried.crowding === 0) break
  }
  const placed = bestTry.placed
  // Hand them back in the order the friends came in.
  return friends.map((friend) => {
    const spot = placed.find((p) => p.friend === friend)
    return { friend, x: spot.x / WIDTH, y: spot.y / HEIGHT }
  })
}

// One scatter: each friend, biggest first, takes the first clear random spot
// (or the least-crowded one tried). Reports the total overlap it ended with.
function scatterOnce(biggestFirst) {
  const placed = []
  let totalCrowding = 0
  for (const entry of biggestFirst) {
    let best = null
    for (let i = 0; i < PLACEMENT_TRIES; i++) {
      const spot = {
        ...entry,
        x: (0.06 + Math.random() * 0.88) * WIDTH,
        y: (0.5 + Math.random() * 0.44) * HEIGHT,
      }
      const crowding = placed.reduce(
        (sum, other) => sum + overlapArea(spot, other),
        0,
      )
      if (!best || crowding < best.crowding) best = { spot, crowding }
      if (crowding === 0) break
    }
    totalCrowding += best.crowding
    placed.push(best.spot)
  }
  return { placed, crowding: totalCrowding }
}

function clampUnit(value) {
  return Math.min(1, Math.max(0, value))
}

function prefersReducedMotion() {
  return (
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  )
}

// What a find is called: a keepsake by Kimia's words for it.
function findName(find, t, language) {
  if (find.keepsakeRegion === undefined) return t('abode.floraFind')
  return keepsakeThing(find.keepsakeRegion, language) ?? t('arrival.keepsake')
}

function AbodePage({
  finds,
  items,
  friends = [],
  worldSeed,
  sky = DEFAULT_ABODE_SKY,
  onDecide,
  onMove,
  onOrder,
  onToggleLock,
  onTurn,
  onSell,
  onChooseSky,
  onBack,
}) {
  const { t, language } = useText()
  const svgRef = useRef(null)
  const zoneRef = useRef(null)
  // The item currently being dragged: its live place in the scene, the
  // pointer, and whether that pointer is outside the frame or over the
  // soil. Plain component state; storage only hears about the release.
  const [drag, setDrag] = useState(null)
  // Tidies up a drag still in the air if the page is left mid-drag.
  const endDragRef = useRef(null)
  useEffect(() => () => endDragRef.current?.(), [])
  // Which of the three toggles is on — 'rotate', 'order', 'lock' or none —
  // and the item being turned right now with the angle it shows.
  const [mode, setMode] = useState(null)
  const rotating = mode === 'rotate'
  // The item the last order click was on: clicking it again steps it on.
  const orderedRef = useRef(null)
  function toggleMode(which) {
    orderedRef.current = null
    setMode(mode === which ? null : which)
  }
  const [turning, setTurning] = useState(null)
  // A flora crumbling into the soil, for the moment that takes.
  const [crumble, setCrumble] = useState(null)
  useEffect(() => {
    if (!crumble) return undefined
    const timer = setTimeout(() => setCrumble(null), COMPOST_CRUMBLE_MS * 1.3)
    return () => clearTimeout(timer)
  }, [crumble])
  // Party mode (T4.4): off is the quiet Abode as ever. The formation
  // is re-rolled each time the mode is switched on — never stored.
  const [party, setParty] = useState(false)
  const [formation, setFormation] = useState([])

  const pending = finds.filter((find) => find.status === 'pending')

  // Where the pointer sits in scene fractions, or null when the frame
  // can't be measured (jsdom in tests) — clicks must still work there,
  // so only the drag uses this.
  function pointToFraction(event) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return null
    return {
      x: (event.clientX - rect.left) / rect.width,
      y: (event.clientY - rect.top) / rect.height,
    }
  }

  // What a tap (or Enter / Space) on a thing does: nothing, unless the
  // order or lock toggle is on.
  function tap(item) {
    if (mode === 'lock') onToggleLock?.(item.id)
    else if (mode === 'order' && !item.locked) {
      onOrder?.(item.id, orderedRef.current !== item.id, overlappingIds(item))
      orderedRef.current = item.id
    }
  }

  // The frame a thing covers on the canvas, turn included.
  function areaOf(item) {
    const { width, height } = boxOf(item)
    const turn = ((item.angle ?? 0) * Math.PI) / 180
    const cos = Math.abs(Math.cos(turn))
    const sin = Math.abs(Math.sin(turn))
    const halfWidth = (width * cos + height * sin) / 2
    const halfHeight = (width * sin + height * cos) / 2
    const x = item.x * WIDTH
    const y = item.y * HEIGHT - height / 2
    return {
      left: x - halfWidth,
      right: x + halfWidth,
      top: y - halfHeight,
      bottom: y + halfHeight,
    }
  }

  // The other things whose frames cross this one's.
  function overlappingIds(item) {
    const a = areaOf(item)
    return items
      .filter((other) => {
        if (other.id === item.id) return false
        const b = areaOf(other)
        return (
          a.left < b.right &&
          b.left < a.right &&
          a.top < b.bottom &&
          b.top < a.bottom
        )
      })
      .map((other) => other.id)
  }

  // One press on one item: watch the pointer on the WINDOW (so a drag
  // can leave the item, and the frame, and still track), decide at release
  // what it was. The bookcase's exact pattern.
  function handlePointerDown(item, event) {
    if (event.button) return // left / primary only
    event.preventDefault() // a drag across the page never selects its text
    if (item.locked) startLockedPress(item, event)
    else if (rotating) startTurn(item, event)
    else startDrag(item, event)
  }

  // A locked thing never moves: a press on it can only be a tap.
  function startLockedPress(item, event) {
    const start = { x: event.clientX, y: event.clientY }
    follow(
      () => {},
      (upEvent) => {
        if (!upEvent) return
        const distance = Math.hypot(
          upEvent.clientX - start.x,
          upEvent.clientY - start.y,
        )
        if (distance < DRAG_THRESHOLD_PX) tap(item)
      },
    )
  }

  // Listen until the press ends. A press the browser cancels (a touch
  // turned into a scroll, say) changes nothing at all.
  function follow(move, release) {
    function end() {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      endDragRef.current = null
    }
    function up(upEvent) {
      end()
      release(upEvent)
    }
    function cancel() {
      end()
      release(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    endDragRef.current = end
  }

  function startDrag(item, event) {
    const press = {
      id: item.id,
      startX: event.clientX,
      startY: event.clientY,
      clientX: event.clientX,
      clientY: event.clientY,
      x: item.x,
      y: item.y,
      dragging: false,
    }
    let scrollTimer = null
    function show() {
      const point = pointToFraction(press)
      if (point) {
        press.x = point.x
        press.y = point.y
      }
      setDrag({
        id: press.id,
        x: press.x,
        y: press.y,
        clientX: press.clientX,
        clientY: press.clientY,
        outside:
          !!point && (point.x < 0 || point.x > 1 || point.y < 0 || point.y > 1),
        over: isOverZone(zoneRef.current, press.clientX, press.clientY),
      })
    }
    function edgeScroll() {
      if (press.clientY < window.innerHeight - EDGE_SCROLL_ZONE_PX) return
      const before = window.scrollY
      window.scrollBy(0, EDGE_SCROLL_STEP_PX)
      if (window.scrollY !== before) show()
    }
    function move(moveEvent) {
      press.clientX = moveEvent.clientX
      press.clientY = moveEvent.clientY
      const distance = Math.hypot(
        press.clientX - press.startX,
        press.clientY - press.startY,
      )
      if (!press.dragging) {
        if (distance < DRAG_THRESHOLD_PX) return
        press.dragging = true
        scrollTimer = setInterval(edgeScroll, EDGE_SCROLL_EVERY_MS)
      }
      show()
    }
    follow(move, (upEvent) => {
      clearInterval(scrollTimer)
      setDrag(null)
      if (!upEvent) return
      if (!press.dragging) {
        tap(item)
      } else if (
        isOverZone(zoneRef.current, upEvent.clientX, upEvent.clientY)
      ) {
        giveBack(item, upEvent)
      } else {
        onMove(press.id, { x: clampUnit(press.x), y: clampUnit(press.y) })
      }
    })
    const stopListening = endDragRef.current
    endDragRef.current = () => {
      clearInterval(scrollTimer)
      stopListening()
    }
  }

  function giveBack(item, event) {
    if (item.kind === 'object') {
      onSell(item.id)
      return
    }
    if (!prefersReducedMotion()) {
      setCrumble({
        key: item.id,
        x: event.clientX,
        y: event.clientY - boxOf(item).height / 2,
        colour: colourOf(item),
      })
    }
    onDecide(item.id, 'composted')
  }

  // THE DIAL. The press is on the thing itself; the pointer then circles
  // its centre from anywhere. The turn is by how far the pointer has gone
  // ROUND, so a thing never jumps to meet it, and it is kept on release.
  function startTurn(item, event) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return
    const scale = rect.width / WIDTH
    const box = boxOf(item)
    // Measured afresh on every move, so scrolling mid-turn does no harm.
    function centre() {
      const now = svgRef.current.getBoundingClientRect()
      return {
        x: now.left + item.x * WIDTH * scale,
        y: now.top + (item.y * HEIGHT - box.height / 2) * scale,
      }
    }
    const start = { x: event.clientX, y: event.clientY }
    const startAngle = item.angle ?? 0
    let from = null
    let angle = startAngle
    let turned = false
    function take(point) {
      const middle = centre()
      if (
        Math.hypot(point.x - middle.x, point.y - middle.y) < DIAL_DEAD_ZONE_PX
      )
        return
      if (!from) {
        from = point
        return
      }
      angle = dialAngle(startAngle, middle, from, point)
      setTurning({ id: item.id, angle })
    }
    take(start)
    function move(moveEvent) {
      const to = { x: moveEvent.clientX, y: moveEvent.clientY }
      if (!turned) {
        if (Math.hypot(to.x - start.x, to.y - start.y) < DRAG_THRESHOLD_PX)
          return
        turned = true
      }
      take(to)
    }
    follow(move, (upEvent) => {
      setTurning(null)
      if (!upEvent) return
      if (turned && normalizeAngle(angle) !== normalizeAngle(startAngle)) {
        onTurn(item.id, angle)
      } else {
        tap(item)
      }
    })
  }

  // Enter / Space on a thing does what a tap does.
  function handleKeyDown(item, event) {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    tap(item)
  }

  // How much room an item takes: a flora asks the canon (its shape and
  // size class were dealt from the seed); a curiosity is still a
  // placeholder glyph with no canon to ask.
  function boxOf(item) {
    if (item.kind !== 'object')
      return findBox(item, item.id, worldSeed, SCENE_BASE)
    if (item.keepsakeRegion !== undefined)
      return keepsakeBox(item.keepsakeRegion, SCENE_BASE)
    const drawn = DRAWN_CURIOSITIES[item.objectKey]
    if (drawn) {
      const { w, h } = curiosityBox(drawn, item.size)
      const perUnit = objectUnitScale(SCENE_BASE)
      return { width: w * perUnit, height: h * perUnit }
    }
    return { width: OBJECT_SIZE, height: OBJECT_SIZE }
  }

  // The light a thing gives off, for the soil to glow in and the specks to
  // be made of.
  function colourOf(item) {
    if (item.kind !== 'object') return findColour(item, item.id, worldSeed)
    if (item.keepsakeRegion !== undefined) return item.colour
    return curiosityColour(DRAWN_CURIOSITIES[item.objectKey])
  }

  // One thing's figure, standing with its foot at (cx, base). The scene and
  // the figure in hand outside the frame draw it the same way.
  function figure(item, cx, base, idPrefix) {
    const box = boxOf(item)
    const drawn = DRAWN_CURIOSITIES[item.objectKey]
    if (item.kind !== 'object') {
      return (
        <Find
          find={item}
          findId={item.id}
          worldSeed={worldSeed}
          base={SCENE_BASE}
          idPrefix={idPrefix}
          className="abode-flora-art"
          dark={party}
          x={cx - box.width / 2}
          y={base - box.height}
        />
      )
    }
    if (item.keepsakeRegion !== undefined) {
      return (
        <Keepsake
          findId={item.id}
          region={item.keepsakeRegion}
          worldSeed={worldSeed}
          base={SCENE_BASE}
          colour={item.colour}
          idPrefix={idPrefix}
          className="abode-flora-art"
          dark={party}
          x={cx - box.width / 2}
          y={base - box.height}
        />
      )
    }
    if (!drawn) {
      return (
        <ObjectGlyph
          objectKey={item.objectKey}
          worldSeed={worldSeed}
          className="abode-flora-glyph"
          dark={party}
          x={cx - box.width / 2}
          y={base - box.height}
          width={box.width}
          height={box.height}
        />
      )
    }
    return (
      <>
        {/* An invisible, finger-sized target behind it: the thinnest column
          is 10px wide and would be nearly impossible to pick up
          otherwise. */}
        <rect
          x={cx - Math.max(box.width, 44) / 2}
          y={base - box.height}
          width={Math.max(box.width, 44)}
          height={box.height}
          fill="transparent"
        />
        <Curiosity
          objectKey={drawn}
          base={SCENE_BASE}
          size={item.size}
          dark={party}
          x={cx - box.width / 2}
          y={base - box.height}
        />
      </>
    )
  }

  // The quiet / party toggle (spec §5b): greyed out — "not yet", never
  // "broken" — until at least one friend exists. Switching on rolls a
  // fresh formation; switching off lets everyone go home.
  const partyAvailable = friends.length > 0
  function handlePartyToggle() {
    if (!partyAvailable) return
    const next = !party
    const arrivals = next ? rollFormation(friends) : []
    const change = () => {
      setParty(next)
      setFormation(arrivals)
    }
    // The scene cross-fades into its new self (index.css times it). A
    // browser without view transitions simply switches at once.
    if (!document.startViewTransition) return change()
    document.startViewTransition(() => flushSync(change))
  }

  // Where an item stands right now: its live drag position while
  // dragged, its resolved place otherwise.
  function placeOf(item) {
    return drag && drag.id === item.id ? drag : item
  }

  // Render order is the only z-index: the stored front-to-back order
  // (game/abode.js's stackOrder), with the dragged one on top of everything.
  const dragged = drag ? items.find((item) => item.id === drag.id) : null
  const ordered = [
    ...stackOrder(items).filter((item) => item !== dragged),
    ...(dragged ? [dragged] : []),
  ]
  const ghost = dragged && drag.outside ? dragged : null
  const ghostBox = ghost ? boxOf(ghost) : null
  const ghostSide = ghost
    ? Math.hypot(ghostBox.width, ghostBox.height) + GHOST_MARGIN
    : 0

  return (
    <section className="stub-page abode">
      <h2 className="page-title">{t('page.abode')}</h2>
      {/* The texture library's definitions, once for the whole page: every
        flora on it — the doorstep's and the ground's — paints its fill
        through them. */}
      <div className="page-box">
        {/* The quiet / party toggle (T4.4): a switch with an icon either
          side. Greyed — "not yet" — until the first friend exists.
          Every part of it names itself on hover (Kimia's call
          2026-08-12): the switch is "pick your mood", the stone side is
          "quietude", the gathering side is "party mode". Until a friend
          exists the whole thing says "not yet" instead — one honest
          answer beats three labels for something that cannot be done.
          The titles sit on SPANS wrapping the two glyphs, because the
          title attribute is HTML's and an <svg> is not obliged to
          honour it.
          The switch keeps "party mode" as its ACCESSIBLE name while its
          hover label reads "pick your mood": a switch has to say what it
          turns on, and on/off is what aria-checked reports. */}
        <div className="abode-controls">
          <div
            className={`abode-mode${partyAvailable ? '' : ' abode-mode-off'}`}
            // The disabled switch fires no hover events of its own, so the
            // "not yet" it should be saying has to live on this wrapper.
            title={partyAvailable ? undefined : t('abode.notYet')}
          >
            <span
              title={partyAvailable ? t('abode.quietude') : t('abode.notYet')}
            >
              <svg
                className={`abode-mode-icon${party ? '' : ' active'}`}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                {/* quiet: a single resting stone */}
                <circle
                  cx="12"
                  cy="12"
                  r="4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </span>
            <button
              className="abode-mode-switch"
              role="switch"
              aria-checked={party}
              aria-label={t('abode.partyMode')}
              title={partyAvailable ? t('abode.pickMood') : t('abode.notYet')}
              disabled={!partyAvailable}
              onClick={handlePartyToggle}
            >
              <span className="abode-mode-knob" />
            </button>
            <span
              title={partyAvailable ? t('abode.partyMode') : t('abode.notYet')}
            >
              <svg
                className={`abode-mode-icon${party ? ' active' : ''}`}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                {/* party: a little gathering */}
                <circle
                  cx="7"
                  cy="14"
                  r="3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle
                  cx="16.5"
                  cy="8.5"
                  r="3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <circle
                  cx="17"
                  cy="16.5"
                  r="3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </span>
          </div>

          {/* THE ROTATE TOGGLE (T5.6): on, a drag turns a thing; off, a
          drag moves it or gives it back. */}
          <div className="abode-mode">
            <span>
              <svg
                className={`abode-mode-icon${rotating ? ' active' : ''}`}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                {/* turning: an arrow most of the way round */}
                <path
                  d="M19 12a7 7 0 1 1-2.5-5.4M17 2.5v4.500h-4.500"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <button
              className="abode-mode-switch"
              role="switch"
              aria-checked={rotating}
              aria-label={t('abode.rotate')}
              title={t('abode.rotate')}
              onClick={() => toggleMode('rotate')}
            >
              <span className="abode-mode-knob" />
            </button>
          </div>

          {/* THE ORDER TOGGLE (T5.8): on, a click moves a thing through the layers. */}
          <div className="abode-mode">
            <span>
              <svg
                className={`abode-mode-icon${mode === 'order' ? ' active' : ''}`}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                {/* layers: two sheets, one over the other */}
                <path
                  d="M12 4l8 4.500l-8 4.500l-8-4.500zM4 14l8 4.500l8-4.500"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <button
              className="abode-mode-switch"
              role="switch"
              aria-checked={mode === 'order'}
              aria-label={t('abode.order')}
              title={t('abode.order')}
              onClick={() => toggleMode('order')}
            >
              <span className="abode-mode-knob" />
            </button>
          </div>

          {/* THE LOCK TOGGLE (T5.8): on, a click locks or unlocks a thing. */}
          <div className="abode-mode">
            <span>
              <svg
                className={`abode-mode-icon${mode === 'lock' ? ' active' : ''}`}
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                {/* a padlock */}
                <path
                  d="M8 11V8a4 4 0 0 1 8 0v3M6 11h12v9H6z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <button
              className="abode-mode-switch"
              role="switch"
              aria-checked={mode === 'lock'}
              aria-label={t('abode.lock')}
              title={t('abode.lock')}
              onClick={() => toggleMode('lock')}
            >
              <span className="abode-mode-knob" />
            </button>
          </div>

          {/* THE FOUR SKIES (T5.4, Kimia's call 2026-08-21). Beside the
          quiet / party toggle, so the Abode's two choices sit together.
          Each swatch IS the sky it picks — a small live drawing of it,
          not a coloured square standing for one — because these four
          differ by nebula and cloud as much as by hue, and a flat chip
          could not tell you which is which. The chosen one is a radio
          group's checked option rather than a pressed button: they are
          four answers to one question, exactly what a radio group is,
          and it keeps arrow keys working between them.
          The choice is remembered with the save (storage v12), so the
          sky you arrange under is the sky you come back to. */}
          <div
            className="abode-skies"
            role="radiogroup"
            aria-label={t('abode.pickSky')}
            title={t('abode.pickSky')}
          >
            {ABODE_SKIES.map((palette) => {
              const chosen = palette === sky
              return (
                <button
                  key={palette}
                  type="button"
                  role="radio"
                  aria-checked={chosen}
                  className={`abode-sky-swatch${chosen ? ' chosen' : ''}`}
                  title={t(`abode.sky.${palette}`)}
                  aria-label={t(`abode.sky.${palette}`)}
                  onClick={() => onChooseSky?.(palette)}
                >
                  <AbodeSky palette={palette} />
                </button>
              )
            })}
          </div>
        </div>

        {pending.length > 0 && (
          <>
            <h3>{t('abode.waitingToDecide')}</h3>
            <ul className="abode-list" aria-label={t('abode.waitingToDecide')}>
              {pending.map((find) => (
                <li key={find.completionId} className="abode-row arrival-flora">
                  <Find
                    find={find}
                    findId={find.completionId}
                    worldSeed={worldSeed}
                    base={DOORSTEP_BASE}
                    unit="rem"
                    idPrefix={`doorstep-${find.completionId}-`}
                  />
                  <span className="abode-name">
                    {findName(find, t, language)}
                  </span>
                  <button
                    className="pebble arrival-choice"
                    onClick={() => onDecide(find.completionId, 'gathered')}
                  >
                    {t('arrivals.gather')}
                  </button>
                  <button
                    className="pebble arrival-choice"
                    onClick={() => onDecide(find.completionId, 'left')}
                  >
                    {t('abode.compost')}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}

        {/* THE WINDOW ONTO THE GROUND (T5.4). The canvas inside is a
          fixed 1000 x 600 and never shrinks, so on a narrow screen this
          box is the part of it you can see and you scroll sideways to
          reach the rest — Kimia's rule, 2026-08-21. Vertical is left to
          the page's own scroll rather than nested here: two scrollbars
          inside one another is a maze, and the page already scrolls. */}
        <div className="world-canvas-window">
          <div
            className={`abode-scene world-canvas${party ? ' party' : ''}${mode ? ` ${mode === 'rotate' ? 'rotating' : mode === 'order' ? 'ordering' : 'locking'}` : ''}`}
          >
            {/* The surfaces the drawn curiosities on the ground wear. */}
            <CuriosityDefs
              keys={ordered.map((item) => DRAWN_CURIOSITIES[item.objectKey])}
            />
            {/* THE SKY (T5.4). Opaque, filling the whole canvas, and the
              only thing behind everything else — the app's own starfield
              never shows through the Abode any more. It is a separate
              layer rather than a shape inside the ground drawing so that
              nothing Kimia arranges has to be drawn around it. */}
            <div className="abode-sky-layer">
              <AbodeSky palette={sky} />
            </div>
            <svg
              ref={svgRef}
              className="abode-ground-svg"
              viewBox={CANVAS_VIEWBOX}
              role="group"
              aria-label={t('abode.ground')}
            >
              {/* NO SOIL AND NO HORIZON LINE since T5.4 (Kimia's call,
              2026-08-21). The scene is one opaque nebula sky, edge to
              edge, with everything standing cleanly on top of it. The
              sky is the layer BEHIND this drawing rather than part of
              it, so this SVG holds nothing but the things you put here.
              game/abode.js's HORIZON survives as the fraction default
              spots are laid out against — a new arrival still lands low
              in the scene instead of adrift in the middle of it. */}
              {ordered.map((item) => {
                const place = placeOf(item)
                const cx = place.x * WIDTH
                const base = place.y * HEIGHT
                // Turned: the figure turns about its own middle. While the
                // dial is live that is the angle on show.
                const angle =
                  turning?.id === item.id ? turning.angle : (item.angle ?? 0)
                const middle = base - boxOf(item).height / 2
                return (
                  <g
                    key={item.id}
                    className={`abode-flora${ghost === item ? ' away' : ''}`}
                  >
                    <g
                      role="button"
                      tabIndex={item.locked && mode !== 'lock' ? -1 : 0}
                      aria-disabled={
                        item.locked && mode !== 'lock' ? true : undefined
                      }
                      aria-pressed={mode === 'lock' ? item.locked : undefined}
                      aria-label={
                        item.kind === 'object' &&
                        item.keepsakeRegion === undefined
                          ? t('abode.curiosity')
                          : findName(item, t, language)
                      }
                      className={`abode-flora-hold${item.locked ? ' locked' : ''}`}
                      transform={
                        angle ? `rotate(${angle} ${cx} ${middle})` : undefined
                      }
                      onPointerDown={(event) => handlePointerDown(item, event)}
                      onKeyDown={(event) => handleKeyDown(item, event)}
                    >
                      {figure(item, cx, base, `${item.id}-`)}
                    </g>
                  </g>
                )
              })}
              {/* THE PADLOCKS (T5.8): drawn after every thing so nothing can
              hide one, just under each locked thing's foot, never turned.
              The foot rather than a corner: a drawing can sit well inside
              its frame, but it always stands on its foot. */}
              {ordered
                .filter((item) => item.locked)
                .map((item) => {
                  const x = item.x * WIDTH
                  const y = Math.min(
                    item.y * HEIGHT + PADLOCK_DROP,
                    HEIGHT - PADLOCK_REACH,
                  )
                  return (
                    <g
                      key={item.id}
                      className="abode-padlock"
                      data-padlock={item.id}
                      transform={`translate(${x} ${y})`}
                      aria-hidden="true"
                    >
                      <path d="M-4 -1v-3.500a4 4 0 0 1 8 0v3.500" />
                      <rect x="-6.500" y="-1" width="13" height="10" rx="2" />
                    </g>
                  )
                })}
            </svg>
            {/* Party mode: the friends, simply present among the flora — not
              draggable, not performing, never stored.
              THEY SIT ON A LAYER ABOVE THE DRAWING rather than inside it
              (T5.3i, 2026-08-21). Friend.jsx is two stacked svgs in an HTML
              wrapper — friend10.jsx's header has the reason, a blink may never
              re-blur the whole body — so a friend cannot be a shape inside
              another svg. The layer covers the same box exactly, so a scene
              fraction means the same thing in both, and it passes every press
              straight through to the flora underneath. */}
            {party && (
              <div className="abode-party-layer">
                {formation.map(({ friend, x, y }) => (
                  <span
                    key={friend.completionId}
                    className="abode-party-friend"
                    role="img"
                    aria-label={t('abode.visitingFriend')}
                    style={{ left: `${x * 100}%`, top: `${y * 100}%` }}
                  >
                    <Friend
                      category={friend.category}
                      individual={friend.individual}
                      worldSeed={worldSeed}
                      base={SCENE_BASE}
                      unit="px"
                      idPrefix={`party-${friend.completionId}-`}
                    />
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* THE SOIL (T5.6): below the frame, seen only while dragging. */}
        <DropZone
          zoneRef={zoneRef}
          shown={!!dragged || !!crumble}
          over={!!drag?.over}
          pulsing={!!crumble}
          colour={dragged ? colourOf(dragged) : crumble?.colour}
          label={
            dragged
              ? t(dragged.kind === 'object' ? 'abode.sell' : 'abode.compost')
              : ''
          }
        />
        {ghost && (
          <DragGhost
            x={drag.clientX}
            y={drag.clientY + (ghostSide - ghostBox.height) / 2}
            width={ghostSide}
            height={ghostSide}
            shrunk={drag.over}
          >
            <g
              transform={`rotate(${ghost.angle ?? 0} ${ghostSide / 2} ${ghostSide / 2})`}
            >
              {figure(
                ghost,
                ghostSide / 2,
                (ghostSide + ghostBox.height) / 2,
                'ghost-',
              )}
            </g>
          </DragGhost>
        )}
        {crumble && <Crumble {...crumble} key={crumble.key} />}

        <button className="pebble" onClick={onBack}>
          ← <span>{t('nav.backToHabits')}</span>
        </button>
      </div>
    </section>
  )
}

export default AbodePage
