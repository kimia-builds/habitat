/*
 * A CURIOSITY, DRAWN FOR REAL (T5.3j, opened 2026-09-01) — the market objects,
 * and the third member of the family Friend.jsx and Flora.jsx started.
 *
 * It puts together the three things the code knows about an object, each
 * settled on its own and living in its own file:
 *
 *   the SIZE     — its place in the one scale all three families share
 *                  (objectCanon.js), never a number typed in by hand
 *   the OUTLINE  — a wobbled shape, because "the lines should not be dead
 *                  straight but rather hand-drawn" (handDrawn.js)
 *   the SURFACE  — one texture from the library, worn in this object's own
 *                  colour (textures.jsx, and the recipes below)
 *
 * A SCREEN CHOOSES A BASE, NOT A SIZE — the friends' rule and the flora's, kept
 * here too. `base` is how much room the LARGEST FRIEND gets on this screen, so
 * an object, a plant and a visitor standing on one ground are true to each other
 * by construction and there is no way to ask for an object at a size of your own.
 *
 * DESIGN-BIBLE §10a, which this answers to: objects are "less blobbish than
 * living things — the line between made and grown"; their colour is "the
 * broadest palette in the app; each object may own its own distinct colours";
 * they "may glow or not (no obligation)"; and their size range is wide, with
 * price correlating directly with physical size.
 *
 * WHERE IT IS UP TO. All eight shapes passed Kimia's eye and went into the game
 * on 2026-10-09: the Market stall and the Abode draw them (game/market.js's
 * DRAWN_CURIOSITIES says which pool slot wears which), and ObjectGlyph.jsx's
 * placeholder line-drawings remain only for the pool slots with no drawing yet.
 * The pool is 48 objects (§10a); these are the first of them, and Kimia's list
 * is explicitly not exhaustive.
 */

import { Fragment, useId } from 'react'
import { CHARM_SHAPES, OBJECT_SHAPE_OVERRIDES } from './CharmSymbol.jsx'
import { MARKET_COLOURS } from './marketColours.js'
import { CURIO_ART, CURIO_FRAME, CurioArtFilters } from './curioArt.jsx'
import { FLORA_PARTY_DARK } from './floraColours.js'
import {
  OBJECT_SIZE_RANGES,
  objectDefaultSize,
  objectDrawnBox,
  objectUnitScale,
} from './objectCanon.js'
import { bentLogLayout } from './bentLog.js'
import { wobblyBlob, wobblyEllipse, wobblyRect } from './handDrawn.js'
import {
  BarkFilter,
  BlackBarkFilter,
  CrateredFilter,
  SmokeFilter,
  SunkenPoresFilter,
} from './textures.jsx'

/*
 * THE RECIPES. One entry per object: how its outline is built, and what surface
 * it wears. Kimia describes an object in a sentence — "10x60px and 40x300px
 * rectangular columns which are dark brown with bark texture (but twist the
 * bark texture by 90 degrees so the lines fall vertical rather than
 * horizontal)... curve the edges rather than having sharp corners" — and an
 * entry here is that sentence, written down.
 *
 * Colours live beside the drawings, the call design-notes §11d settled and the
 * one floraColours.js and friendPalettes.js already keep: the tokens file holds
 * what the STYLESHEET wears, and no CSS rule reads these.
 */

/*
 * THE CORNER — "curve the edges rather than having sharp corners" (Kimia,
 * 2026-09-01). A FRACTION of the narrow side rather than a fixed number of
 * units, because a corner is part of the SHAPE and the shape is what she gave
 * two sizes of. A fixed radius was tried first and looked wrong: it rounded the
 * 10-wide column into a full capsule while leaving the 40-wide one visibly
 * square, so the pair read as two different objects rather than two sizes of
 * one. (The texture and the wobble below go the other way, and deliberately —
 * see objectCanon.js. Surface is drawn by a hand and stays one size; shape is
 * the thing itself and scales with it.)
 */
const COLUMN_CORNER = 0.35

/*
 * THE WOBBLE — "the lines should not be dead straight but rather hand-drawn."
 * In drawing units, so the same hand shows on every object: one number for the
 * whole set, not one per family, because two curiosities standing on the same
 * ground were drawn by the same person on the same day (handDrawn.js).
 *
 * CAPPED AT A TENTH OF THE NARROW SIDE, though, which is the one place the
 * hand has to give way. A deviation that reads as a drawn line on a 40-wide
 * column is a quarter of the width of a 10-wide one, and a stick that thin
 * would stop being a column and start being a squiggle. So the cap: full hand
 * where there is room for it, a proportionally quieter one where there is not.
 */
const OBJECT_WOBBLE = 2.5
const WOBBLE_CAP = 0.1

// The wobble this box actually gets — see OBJECT_WOBBLE for the cap's reason.
function wobbleFor({ w, h }, amp) {
  return Math.min(amp, Math.min(w, h) * WOBBLE_CAP)
}

// Both columns are the same drawing rule at two sizes — which is what makes
// them a pair, even though Kimia's two are not the same proportions.
function columnOutline(box, seed) {
  return wobblyRect({
    ...box,
    r: Math.min(box.w, box.h) * COLUMN_CORNER,
    seed,
    amp: wobbleFor(box, OBJECT_WOBBLE),
  })
}

/*
 * THE DISCS — "200x150px and 400x300px oval discs, orange, with pore texture."
 * One shape at two sizes, which is what the two columns are NOT: both are 4:3,
 * so the large disc is the small one enlarged, the way a large flora is a small
 * one enlarged (objectCanon.js).
 *
 * They share a seed for that reason. The two outlines still are not the same
 * curve traced twice, and deliberately: the hand is a SIZE (see above), so the
 * larger disc carries the same little deviations across twice the distance and
 * comes out the calmer of the two — a bigger thing drawn by the same hand,
 * rather than a photograph of the small one blown up.
 */
function ovalOutline(box, seed) {
  return wobblyEllipse({
    ...box,
    seed,
    amp: wobbleFor(box, OBJECT_WOBBLE),
  })
}

/*
 * THE SMOKE — "250x250px baby pink semi transparent smoke", and then, asked
 * what its edge should do and what surface it should wear: "a soft cloudy
 * puff" with no hard edge at all, and "just vary the level of transparency
 * across the smoke like how real smoke would be".
 *
 * SO THE OUTLINE IS STILL DRAWN, and this is worth being clear about, because
 * a puff with no edge sounds like a thing with no shape. The blob below is what
 * decides where the smoke IS — where it bulges, where it draws in — and
 * SmokeFilter (textures.jsx) then blurs that footprint away to nothing at the
 * rim and eats holes in it, so no line is ever visible. Take the outline away
 * and you would have a circle of fog; take the filter away and you would have a
 * solid pink blob.
 *
 * A BIGGER LOBE than the stones get. A stone is a lump; smoke is pulled about,
 * and a footprint that rolls further in and out is what gives the puff its
 * uneven reach before the filter has done anything at all.
 */
function smokeOutline(box, seed) {
  return wobblyBlob({
    ...box,
    seed,
    lobe: 0.26,
    amp: wobbleFor(box, OBJECT_WOBBLE),
  })
}

/*
 * THE STONES — "three of these should be organic random blob shapes", at 250
 * square, in the cratered stone texture (Kimia, 2026-09-01), each in its own
 * pastel (2026-12-12).
 *
 * THREE SHAPES AT ONE SIZE — which is the discs' relationship stood on its
 * head, and it is why they are three recipes over ONE canon entry (see
 * `canon` below). The discs are one shape at two sizes: same seed, so the
 * large is the small enlarged. These are the opposite: one size, three seeds,
 * so they are three different lumps that happen to be equally big — three
 * stones off the same beach rather than one stone photographed three times.
 *
 * The lobes are what makes each one its own: `wobblyBlob` rides a few slow
 * harmonics round the ring, so one side bulges where another draws in, and a
 * different seed deals a different set of them (handDrawn.js).
 */
function stoneOutline(box, seed) {
  return wobblyBlob({
    ...box,
    seed,
    amp: wobbleFor(box, OBJECT_WOBBLE),
  })
}

/*
 * THE CHARM OBJECTS (2026-10-10, Kimia: "6 new objects in the market that
 * resemble the charms"). Each one is the real charm drawing from
 * CharmSymbol.jsx — the same shapes, in the same colour — made big enough to
 * stand in the Abode. They are LINE drawings, which is the one thing the other
 * eight are not, and that is why each also carries an invisible rectangle over
 * its whole frame (see `Curiosity` below): a charm is mostly gaps, and a finger
 * that lands between the cherries or inside the crown must still pick it up.
 *
 * THE LINE GROWS WITH THE DRAWING (2026-12-13, "the line weight should remain
 * proportionate to the size"): every line drawing is authored in the same
 * CURIO_FRAME square with a 6-unit pen and then scaled whole, so a drawing
 * twice the size wears a line twice as heavy. The yarn spiral is the one
 * exception: its thread is one thickness, because it grows by getting longer.
 */
const CHARM_LINE = 6

// How far the hand drifts off a perfectly drawn line — the same
// "organic wobble, not sketchiness" the other outlines get (handDrawn.js),
// done here as a gentle displacement because a charm is made of many strokes
// rather than one closed outline.
const CHARM_WOBBLE = 5

// One smoke per main colour: the same footprint and the same filter, so they
// differ in nothing but the colour. Plain 'smoke' is the pink one — it was the
// first smoke, and copies already bought keep that key.
const SMOKES = {
  smoke: 'pink',
  'smoke-orange': 'orange',
  'smoke-yellow': 'yellow',
  'smoke-green': 'green',
  'smoke-blue': 'blue',
  'smoke-purple': 'purple',
}

// The symbol objects: which charm's shape and which of the six colours. They
// come in one small size, like the other line drawings below.
const charm = (number, colour) => ({
  charm: number,
  colour: MARKET_COLOURS[colour],
  surface: 'charm-wobble',
  canon: 'drawing-small',
})

// A drawing from curioArt.jsx. Line ones are drawn with the charms' pen and
// wobble; solid ones bring their own filters. All stand in one square frame.
const drawing = (name) => ({
  art: CURIO_ART[name],
  colour: CURIO_ART[name].colour,
  surface: CURIO_ART[name].line ? 'charm-wobble' : 'curio-art',
  // The yarn spiral is the one line drawing that keeps a size slider.
  canon:
    CURIO_ART[name].line && !CURIO_ART[name].yarn ? 'drawing-small' : 'curio',
})

const RECIPES = {
  ...Object.fromEntries(
    Object.keys(CURIO_ART).map((name) => [name, drawing(name)]),
  ),
  'charm-crown': charm(1, 'yellow'),
  'charm-cherry': charm(2, 'orange'),
  'charm-shell': charm(3, 'pink'),
  'charm-anchor': charm(4, 'purple'),
  'charm-shield': charm(5, 'blue'),
  'charm-key': charm(6, 'green'),
  'column-thin': {
    outline: columnOutline,
    surface: 'bark-vertical',
    seed: 41,
  },
  'column-tall': {
    outline: columnOutline,
    surface: 'bark-vertical',
    seed: 77,
  },
  // The curved log (2026-12-12): the tall column's recipe, bent (bentLog.js).
  'column-bent': {
    bent: true,
    outline: columnOutline,
    surface: 'bark-vertical',
    seed: 77,
  },
  'oval-small': {
    outline: ovalOutline,
    surface: 'pores-sunken',
    seed: 23,
  },
  'oval-large': {
    outline: ovalOutline,
    surface: 'pores-sunken',
    seed: 23,
  },
  ...Object.fromEntries(
    Object.entries(SMOKES).map(([key, colour]) => [
      key,
      {
        outline: smokeOutline,
        surface: `smoke-${colour}`,
        canon: 'smoke',
        seed: 61,
      },
    ]),
  ),
  /*
   * `canon` — THE ONE PLACE A RECIPE'S KEY IS NOT THE CANON'S KEY. Kimia gave
   * one stone size (250 square) and asked for three stones at it, so there are
   * three objects sharing one entry in the sizing table. Pointing all three at
   * `stone` rather than writing 'stone-1: 250x250' three times into
   * objectCanon.js keeps that file exactly what it claims to be: the sizes she
   * gave, once each, in her own numbers.
   */
  'stone-1': {
    outline: stoneOutline,
    surface: 'stone-pink',
    canon: 'stone',
    seed: 5,
  },
  'stone-2': {
    outline: stoneOutline,
    surface: 'stone-orange',
    canon: 'stone',
    seed: 12,
  },
  'stone-3': {
    outline: stoneOutline,
    surface: 'stone-blue',
    canon: 'stone',
    seed: 31,
  },
}

/*
 * THE SURFACES the recipes name. A surface is a filter to render into the
 * page's <defs> plus the id to hang on the shape — the sponge's arrangement
 * (textures.jsx), because a curiosity wears its OWN colour rather than the
 * library's default green.
 *
 * `glow` — EVERY CURIOSITY GLOWS (Kimia, 2026-12-14), in its own colour, at
 * the flora's level. Two stay unlit: the black bark logs, which have no colour
 * to give off, and the smoke.
 */
/*
 * The log is black (textures.jsx). This grey is only for the light it gives
 * off as dust when sold, where true black would vanish on the dark ground.
 */
const LOG_GREY = '#4a4a4a'

const SURFACES = {
  // Not a texture: a slight, even drift that keeps the charm's lines from being
  // ruler-straight.
  'charm-wobble': {
    glow: true,
    colour: null,
    Filter: ({ id }) => (
      <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.02"
          numOctaves="2"
          seed="7"
          result="drift"
        />
        <feDisplacementMap
          in="SourceGraphic"
          in2="drift"
          scale={CHARM_WOBBLE}
          xChannelSelector="R"
          yChannelSelector="G"
        />
      </filter>
    ),
  },
  'bark-vertical': {
    glow: false,
    colour: LOG_GREY,
    Filter: ({ id }) => <BlackBarkFilter id={id} />,
    DarkFilter: ({ id }) => (
      <BarkFilter id={id} light={FLORA_PARTY_DARK} turn="vertical" />
    ),
  },
  // The whole-drawing curiosities (curioArt.jsx) share one set of filters.
  'curio-art': {
    glow: true,
    colour: null,
    Filter: () => <CurioArtFilters />,
  },
  // Pores worn as pits rather than as raised bumps — Kimia's call when asked
  // how they should read on a solid disc (textures.jsx says how it is done).
  'pores-sunken': {
    glow: true,
    colour: MARKET_COLOURS.yellow,
    Filter: ({ id }) => (
      <SunkenPoresFilter id={id} light={MARKET_COLOURS.yellow} />
    ),
    DarkFilter: ({ id }) => (
      <SunkenPoresFilter id={id} light={FLORA_PARTY_DARK} />
    ),
  },
  /*
   * The one surface that is not a surface: the smoke has no skin, it has a
   * varying amount of itself (textures.jsx). Nothing lights it, so what you see
   * is the pastel itself at whatever transparency that patch of puff has. No
   * glow — a puff with no edge has nothing to glow around.
   */
  ...Object.fromEntries(
    Object.values(SMOKES).map((name) => [
      `smoke-${name}`,
      {
        glow: false,
        colour: MARKET_COLOURS[name],
        Filter: ({ id }) => (
          <SmokeFilter id={id} colour={MARKET_COLOURS[name]} />
        ),
        DarkFilter: ({ id }) => (
          <SmokeFilter id={id} colour={FLORA_PARTY_DARK} />
        ),
      },
    ]),
  ),
  // One colour to a stone (Kimia, 2026-12-12): her red, orange and blue.
  ...Object.fromEntries(
    ['pink', 'orange', 'blue'].map((name) => [
      `stone-${name}`,
      {
        glow: true,
        colour: MARKET_COLOURS[name],
        Filter: ({ id }) => (
          <CrateredFilter id={id} light={MARKET_COLOURS[name]} />
        ),
        DarkFilter: ({ id }) => (
          <CrateredFilter id={id} light={FLORA_PARTY_DARK} />
        ),
      },
    ]),
  ),
}

export function curiosityRecipe(key) {
  return RECIPES[key]
}

/**
 * Which entry in objectCanon.js this object takes its size from — its own key
 * for all but the three stones, which share one (see RECIPES). Anything that
 * needs an object's canon size by hand, like the shelf that labels it, asks
 * this rather than assuming the two keys are the same word.
 */
export function curiosityCanonKey(key) {
  return RECIPES[key]?.canon ?? key
}

// The colour this object gives off (the Abode's soil glows in it). Nothing
// for a slot with no drawing yet: the caller keeps its own default.
export function curiosityColour(key) {
  const recipe = RECIPES[key]
  if (!recipe) return undefined
  return recipe.colour ?? SURFACES[recipe.surface].colour
}

// The slider for this object: its smallest and largest size, and where it
// starts. Nothing for an object with no range (no slider is offered).
export function curiositySizes(key) {
  const sizeKey = curiosityCanonKey(key)
  const range = OBJECT_SIZE_RANGES[sizeKey]
  if (!RECIPES[key] || !range || RECIPES[key].art?.oneSize) return undefined
  const [min, max] = range
  return {
    min,
    max,
    start: Math.min(max, Math.max(min, objectDefaultSize(sizeKey))),
  }
}

/**
 * The room an object takes, in drawing units, at the size chosen for it. The
 * bowl and the specks stay one size whatever the slider says: there the
 * chosen number is an amount, not a size. The mushroom and the line drawings
 * but the spiral have one canon size, so a size saved on an older copy is
 * passed over.
 */
export function curiosityBox(key, size) {
  const recipe = RECIPES[key]
  const canon = curiosityCanonKey(key)
  const sized =
    OBJECT_SIZE_RANGES[canon] && !recipe?.art?.amount && !recipe?.art?.oneSize
  return objectDrawnBox(canon, sized ? size : undefined)
}

/**
 * The <defs> a page needs before it can draw these — one filter per surface any
 * of the objects on it actually uses. Screens mount this rather than importing
 * textures.jsx themselves: a screen should not have to know that a column is
 * made of bark.
 *
 * `keys` the objects this page draws, so a page pays only for what it shows.
 */
export function CuriosityDefs({ keys }) {
  const used = [
    ...new Set(keys.map((key) => RECIPES[key]?.surface).filter(Boolean)),
  ]
  return (
    <svg width="0" height="0" aria-hidden="true" className="texture-defs">
      <defs>
        {used.map((name) => {
          const { Filter, DarkFilter } = SURFACES[name]
          return (
            <Fragment key={name}>
              <Filter id={`curio-${name}`} />
              {DarkFilter && <DarkFilter id={`curio-${name}-dark`} />}
            </Fragment>
          )
        })}
      </defs>
    </svg>
  )
}

/**
 * `objectKey`  which curiosity — a key in objectCanon.js
 * `base`       how much room the LARGEST FRIEND gets on this screen
 * `unit`       the unit `base` is in — '' for a drawing's own units (inside
 *              another svg), or 'rem'
 * `x` / `y`    the top-left corner, when this sits inside another svg
 * `className`  extra classes for the svg
 * `dark`       party mode: the flora's charcoal, texture kept
 * `size`       the longest side chosen at the Market, in Abode pixels; left
 *              out, the object is its canon size
 *
 * Nothing is drawn rather than something wrong being drawn: an unknown key is a
 * bug elsewhere and there is no sensible object to substitute.
 */
/*
 * The curved log: the straight log's outline and filter, drawn once per slice
 * and turned along the curve. Sized from the chosen box, so the grain stays
 * one size like every other object's.
 */
const SLICE_OVERLAP = 1.5 // drawing units, so no hairline shows between slices
const SLICE_PAD = 8 // room around the log for its hand-drawn wobble

function BentLog({ box, recipe, filter, fill }) {
  const clip = `bent-${useId().replace(/\W/g, '')}`
  // How much the chosen size shrinks or grows the canon's curved log.
  const k = box.h / objectDrawnBox('column-bent').h
  const straight = objectDrawnBox('column-tall')
  const w = straight.w * k
  const h = straight.h * k
  const { slices, step, left, top } = bentLogLayout(w, h)
  return (
    <>
      <clipPath id={clip}>
        <path d={recipe.outline({ w, h }, recipe.seed)} />
      </clipPath>
      <g transform={`translate(${-left} ${-top})`}>
        {slices.map(({ x, y, angle }, i) => {
          const before = i === 0 ? SLICE_PAD : SLICE_OVERLAP / 2
          const after = i === slices.length - 1 ? SLICE_PAD : SLICE_OVERLAP / 2
          return (
            <g
              key={i}
              transform={`translate(${x} ${y}) rotate(${angle}) translate(${-w / 2} ${-(i + 0.5) * step})`}
            >
              <g clipPath={`url(#${clip})`}>
                <rect
                  x={-SLICE_PAD}
                  y={i * step - before}
                  width={w + 2 * SLICE_PAD}
                  height={step + before + after}
                  fill={fill}
                  filter={filter}
                />
              </g>
            </g>
          )
        })}
      </g>
    </>
  )
}

function Curiosity({
  objectKey,
  base,
  size,
  unit = '',
  x,
  y,
  className = '',
  dark = false,
  ...rest
}) {
  const recipe = RECIPES[objectKey]
  if (!recipe) return null
  // Almost always the object's own key. The three stones are the exception:
  // they are three objects at one canon size, so they say which entry they
  // take their size from (see RECIPES).
  const box = curiosityBox(objectKey, size)
  const surface = SURFACES[recipe.surface]
  const { w, h } = box
  // What this screen's base makes of it. The viewBox stays the drawn box, so
  // the scale from one to the other is the same for every object on the page.
  const perUnit = objectUnitScale(base)
  const drawn = { w: box.w * perUnit, h: box.h * perUnit }
  // The glow, wrapped round whatever gets drawn. A drawing that already
  // lights itself is left alone, and party mode puts every light out.
  const glows = !dark && surface.glow && !recipe.art?.selfLit
  const lit = (drawing) =>
    glows ? (
      <g
        className="curiosity-glow"
        style={{ color: recipe.art?.glowColour ?? curiosityColour(objectKey) }}
      >
        {drawing}
      </g>
    ) : (
      drawing
    )

  /*
   * THE FRAME IS THE OBJECT'S SIZE IN ABODE PIXELS, and the whole texture rule
   * rides on that (objectCanon.js says why at length). The viewBox is the
   * drawn box; the rendered size is the canon's answer for this screen's base.
   * Every object on a screen is therefore scaled by the same factor, so a bark
   * furrow is the same width on the thin column as on the tall one.
   *
   * The filter has to breathe past the edge — a furrow's relief is lit from
   * outside the shape — so the svg carries a little overflow room. It is
   * `overflow: visible` rather than a padded viewBox, which would have changed
   * the drawing's units and broken the very rule above.
   */
  if (recipe.art) {
    const { Art, line, yarn } = recipe.art
    const scale = `scale(${w / CURIO_FRAME})`
    const art = (
      <Art
        colour={recipe.colour}
        dark={dark}
        pen={CHARM_LINE}
        size={w}
        amount={size ?? CURIO_FRAME}
      />
    )
    // The wobble sits INSIDE the scaling, so it grows with the drawing too.
    // The yarn draws itself at full size, so it is not scaled at all.
    const wobbled = line ? <g filter="url(#curio-charm-wobble)">{art}</g> : art
    return (
      <svg
        viewBox={`0 0 ${w} ${h}`}
        x={x}
        y={y}
        width={`${drawn.w}${unit}`}
        height={`${drawn.h}${unit}`}
        className={className}
        style={{ overflow: 'visible' }}
        aria-hidden="true"
        {...rest}
      >
        {/* Grabbable over the whole frame, gaps included (as the charms). */}
        <rect
          className="curiosity-grab"
          width={w}
          height={h}
          fill="transparent"
        />
        {lit(yarn ? wobbled : <g transform={scale}>{wobbled}</g>)}
      </svg>
    )
  }
  if (recipe.charm) {
    // The charm's own drawing is 24 units across. It is brought up to the
    // shared square (pen CHARM_LINE there) and then scaled whole.
    const k = CURIO_FRAME / 24
    return (
      <svg
        viewBox={`0 0 ${w} ${h}`}
        x={x}
        y={y}
        width={`${drawn.w}${unit}`}
        height={`${drawn.h}${unit}`}
        className={className}
        style={{ overflow: 'visible' }}
        aria-hidden="true"
        {...rest}
      >
        {/* The grab area is the WHOLE frame, gaps included — not just the
            lines. Transparent but painted, so a pointer lands on it. */}
        <rect
          className="curiosity-grab"
          width={w}
          height={h}
          fill="transparent"
        />
        {lit(
          <g transform={`scale(${w / CURIO_FRAME})`}>
            <g filter={`url(#curio-${recipe.surface})`}>
              <g
                transform={`scale(${k})`}
                fill="none"
                stroke="currentColor"
                strokeWidth={CHARM_LINE / k}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  color: dark ? FLORA_PARTY_DARK : recipe.colour,
                }}
              >
                {OBJECT_SHAPE_OVERRIDES[recipe.charm] ??
                  CHARM_SHAPES[recipe.charm]}
              </g>
            </g>
          </g>,
        )}
      </svg>
    )
  }
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      x={x}
      y={y}
      width={`${drawn.w}${unit}`}
      height={`${drawn.h}${unit}`}
      className={className}
      style={{ overflow: 'visible' }}
      aria-hidden="true"
      {...rest}
    >
      {lit(
        recipe.bent ? (
          <BentLog
            box={box}
            recipe={recipe}
            fill={dark ? FLORA_PARTY_DARK : surface.colour}
            filter={`url(#curio-${recipe.surface}${dark ? '-dark' : ''})`}
          />
        ) : (
          <path
            d={recipe.outline(box, recipe.seed)}
            fill={dark ? FLORA_PARTY_DARK : surface.colour}
            filter={`url(#curio-${recipe.surface}${dark ? '-dark' : ''})`}
          />
        ),
      )}
    </svg>
  )
}

export default Curiosity
