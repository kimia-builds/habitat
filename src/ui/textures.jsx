/*
 * textures.jsx — N-Z-D shared texture primitives (design-bible §8)
 * =============================================================================
 * The "texture library written once in code" that asset-production-strategy
 * calls for: every world asset (flora, fungi, curiosities, terrain…) composes
 * its surface from these primitives instead of re-inventing texture per asset.
 * Built in an asset session, merged in the T5.3 coding session. Lives on the
 * DesignPage workbench for the eyeball pass (spec §5b); it moves into the real
 * assets in later T5.3 / T6.1 sessions, and the workbench leaves with them.
 *
 * There are TWO kinds of primitive in here, and they integrate differently:
 *
 *   1. FILTER primitives (7) — pure SVG <filter> defs. You apply one to ANY
 *      shape with filter="url(#tex-moss)". Cheap, reusable, resolution-free.
 *      Render <TextureDefs/> once, high in an SVG tree, then reference the ids.
 *
 *   2. PROCEDURAL primitive (1, four modes) — the hair/fur. A filter can't make
 *      hair, so this is a seeded generator that emits hundreds of tapered
 *      "spindle" strands. Call hairField(...) and drop the result inside a
 *      clipped <g>.
 *
 * DESIGN-BIBLE COMPLIANCE NOTES (keep these true):
 *   • Glow is intrinsic to living things and its COLOUR NEVER VARIES (§3, §7).
 *     Organic textures here glow green; rock/ground do NOT glow. Keep it that way.
 *   • "Silhouette first, texture second, colour last" (§3): these are the
 *     SECOND layer — always applied on top of / clipped to a silhouette shape,
 *     never used to define one.
 *   • Colours below STAY HERE (settled T5.2a, 2026-08-10). The design-tokens
 *     file now exists (`src/tokens.css`), and it holds the colours the
 *     stylesheet wears. These are surface tints fed to SVG filter primitives
 *     as JavaScript strings — no CSS rule reads them — so they live beside the
 *     filters that use them, the same call friendPalettes.js and sky.jsx got.
 *     They are still stand-ins in the sense that matters: the art pass may
 *     retune them, and design-bible §8 is what they answer to.
 *
 * WHAT MAPS TO KIMIA'S APPROVED SCREENSHOTS:
 *   tex-moss      = "moss" / the demo's "fractal-noise grain"
 *   tex-bark      = "bark"
 *   tex-pores     = "pores" / the demo's "thresholded pores"
 *   tex-sponge    = "sponge"
 *   tex-pumice    = "pumice"   (filter grain + optional pumicePits() overlay)
 *   tex-weathered = "weathered rock"
 *   tex-cratered  = "cratered stone" / the demo's "deep-crater rock"
 *   hairField()   = "soft fibres (curled)" | "curly coat" | "wispy waves" | "dense underfur"
 * =============================================================================
 */

/* -----------------------------------------------------------------------------
 * COLOUR TABLE  —  the texture library's own paints (see the header: these do
 * not move to tokens.css; no CSS rule reads them).
 * `light` is the feDiffuseLighting colour (the surface tint). Organic families
 * carry a green light + a glow; rock/ground carry a cool grey light + NO glow.
 * --------------------------------------------------------------------------- */
export const TEX_COLORS = {
  mossLight: '#63d79c', // TODO token: organic surface tint (green)
  barkLight: '#7fce9e', // TODO token
  barkBrownLight: '#8a5c3a', // the columns' dark brown (T5.3j) — a curiosity's
  // own colour, not the library's green: rock/made things do not have to glow (§7).
  poresTint: [0.34, 0.93, 0.72], // rgb 0–1 for the pore fill (feColorMatrix)
  spongeLight: '#5fc79a', // TODO token
  pumiceLight: '#a9bccd', // TODO token: rock surface tint (cool grey)
  weatheredLight: '#a9bccd', // TODO token
  crateredLight: '#a9bccd', // TODO token
  // hair depth-of-colour ramp (dark root-shadow → mid body → bright tip)
  hairDark: [0x16, 0x30, 0x20],
  hairMid: [0x4f, 0xb8, 0x82],
  hairBright: [0xc6, 0xff, 0xda],
  hairAccents: [
    [0x3d, 0x9c, 0x72],
    [0x2f, 0x7a, 0x54],
    [0x63, 0xd7, 0xc0],
    [0x7f, 0xe6, 0xab],
    [0x38, 0x8f, 0x66],
  ],
  pumicePit: '#232a31', // dark vesicle holes overlaid on pumice
}

/* =============================================================================
 * 1. FILTER PRIMITIVES
 * Render <TextureDefs/> once. Apply to a shape: <rect ... filter="url(#tex-moss)"/>
 * Every filter ends with feComposite operator="in" against SourceAlpha, so it is
 * CLIPPED to whatever shape you attach it to — give that shape a solid fill.
 * ---------------------------------------------------------------------------
 * TUNING CHEAT-SHEET (what each knob does):
 *   baseFrequency  ↑ = finer grain / smaller features.  Two values = anisotropic.
 *   numOctaves     ↑ = more fine detail layered in (also slower).
 *   surfaceScale   ↑ = deeper relief / taller bumps & craters.
 *   elevation      ↓ = grazing light = longer, more dramatic shadows in the relief.
 *   seed           = change to get a different-but-same-style instance.
 * =========================================================================== */
/* -----------------------------------------------------------------------------
 * BARK — ridged furrows, with its tint AND ITS DIRECTION parameterised (T5.3j).
 *
 * The grain is anisotropic: one axis of `baseFrequency` is slow (long features)
 * and the other fast (tight ones), and which is which is the whole look. The
 * library's original — 0.016 across, 0.11 down — varies slowly from side to
 * side and quickly from top to bottom, so its furrows LIE DOWN: they run
 * horizontally. (The old comment beside it said "vertical", which the drawing
 * has never agreed with; it is corrected here rather than quietly kept.)
 *
 * KIMIA'S CALL (2026-09-01), for the columns: "twist the bark texture by 90
 * degrees so the lines fall vertical rather than horizontal." That is exactly
 * the two numbers swapped, which is what `turn: 'vertical'` does — no rotation
 * transform, which would have turned the LIGHTING too and lit the column from
 * an angle nothing else on the screen is lit from.
 *
 * The default instance is untouched in both respects — the same green, the same
 * horizontal lie — so the swatch Kimia has already judged draws as it did.
 *
 * ON THE BROWN, AND ON §8. The bible's texture table let curiosities draw from
 * Rock and Fungal only, never "plant-like", which is where bark is filed. Kimia
 * settled that on 2026-09-01: "bark is just the internal name we've given a
 * visual texture that fits this particular curiosity... my rules about what
 * things can or should look like should not necessarily correspond to the names
 * you've given textures." §8's table is amended to match. The name describes a
 * LOOK; it does not decide what may wear it.
 * --------------------------------------------------------------------------- */
export function BarkFilter({
  id = 'tex-bark',
  light = TEX_COLORS.barkLight,
  turn = 'horizontal',
}) {
  // Slow along the furrows, fast across them. Which axis gets which IS the turn.
  const freq = turn === 'vertical' ? '0.11 0.016' : '0.016 0.11'
  return (
    <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency={freq}
        numOctaves="5"
        seed="7"
        result="n"
      />
      <feDiffuseLighting
        in="n"
        surfaceScale="2.6"
        diffuseConstant="1.05"
        lightingColor={light}
        result="l"
      >
        <feDistantLight azimuth="220" elevation="48" />
      </feDiffuseLighting>
      <feComposite in="l" in2="SourceAlpha" operator="in" />
    </filter>
  )
}

/* -----------------------------------------------------------------------------
 * THE BLACK LOG (Kimia, 2026-12-12): the log is black, and only its grain is
 * lighter, in shades of black. The bark's own relief (the same furrows as
 * above, turned vertical) is lit in white, then everything below the ridges is
 * pushed down to black. `GRAIN` is how light the tallest ridge gets, 0–1: the
 * second faintest of the four she was shown on the nebula skies.
 * --------------------------------------------------------------------------- */
const BLACK_BARK = { grain: 0.21, ridgeFrom: 0.7, black: 0.03 }

export function BlackBarkFilter({ id }) {
  const { grain, ridgeFrom, black } = BLACK_BARK
  const slope = grain / (1 - ridgeFrom)
  return (
    <filter
      id={id}
      x="-15%"
      y="-15%"
      width="130%"
      height="130%"
      colorInterpolationFilters="sRGB"
    >
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.11 0.016"
        numOctaves="5"
        seed="7"
        result="n"
      />
      <feDiffuseLighting
        in="n"
        surfaceScale="2.6"
        diffuseConstant="1.05"
        lightingColor="#ffffff"
        result="l"
      >
        <feDistantLight azimuth="220" elevation="48" />
      </feDiffuseLighting>
      <feComponentTransfer in="l" result="ridges">
        {['feFuncR', 'feFuncG', 'feFuncB'].map((Func) => (
          <Func
            key={Func}
            type="linear"
            slope={slope}
            intercept={black - slope * ridgeFrom}
          />
        ))}
      </feComponentTransfer>
      <feComposite in="ridges" in2="SourceAlpha" operator="in" />
    </filter>
  )
}

/* -----------------------------------------------------------------------------
 * PORES — the shared pore FIELD, so the library's swatch and the discs below
 * scatter the same pores in the same places at the same size.
 *
 * These three numbers are the pore texture: how big a pore is (baseFrequency),
 * how ragged its edge is (numOctaves) and which particular scatter it is
 * (seed). They were the swatch's from the day Kimia judged it, and they are
 * lifted out here rather than copied so that the two ways of WEARING the pores
 * can never drift into two different textures.
 * --------------------------------------------------------------------------- */
const PORE_GRAIN = { freq: '0.19', octaves: '2', seed: '9' }

/* -----------------------------------------------------------------------------
 * PORES WORN AS SUNKEN PITS (T5.3j, Kimia 2026-09-01) — the oval discs.
 *
 * The library's own pores (`tex-pores`, below in TextureDefs) paint the pore
 * blobs as flat colour and leave the gaps between them transparent, which is a
 * fine swatch and an impossible OBJECT: a disc made only of pores would have
 * see-through holes in it. Asked how the pores should read on a solid disc,
 * Kimia chose DARKER SUNKEN PITS rather than raised bumps.
 *
 * So the same pore field is used the other way up. The threshold that made the
 * pores stand out of the noise is inverted (`slope` negative), which makes them
 * HOLLOWS instead; that hollowed field is then handed to diffuse lighting as a
 * height map, exactly as the sponge does, so the surface comes out opaque, in
 * this object's own colour, with the pits shaded where their walls turn away
 * from the light. Everything on this screen is lit from the same azimuth, so a
 * pit here is lit the way a bark furrow is on the columns.
 *
 * The pits are blurred a little first: an unblurred threshold gives a vertical
 * cliff, which lights as a hard black ring and reads as a printed dot rather
 * than a dent. The depth and the angle of the light were then settled by
 * looking — deep enough that the pits are plainly dents, shallow enough that
 * the disc does not turn crawly at 400px across. `light` has no default: the
 * only things that wear this are curiosities, and design-bible §10a gives
 * every curiosity its own colour.
 * --------------------------------------------------------------------------- */
export function SunkenPoresFilter({ id = 'tex-pores-sunken', light }) {
  return (
    <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency={PORE_GRAIN.freq}
        numOctaves={PORE_GRAIN.octaves}
        seed={PORE_GRAIN.seed}
        result="n"
      />
      {/* The swatch's own threshold, turned upside down. Its is
          alpha = 5a - 1.1, which stands a pore UP wherever the noise runs
          high; this is 2.1 - 5a, the same line mirrored about the same
          crossing point, so exactly the pores the swatch raises are the
          hollows this sinks. Getting the intercept wrong here does not fail
          loudly, it just quietly draws a different, sparser texture — which
          it did on the first attempt, and looked like freckles. */}
      <feComponentTransfer in="n" result="pits">
        <feFuncA type="linear" slope="-5" intercept="2.1" />
      </feComponentTransfer>
      <feGaussianBlur in="pits" stdDeviation="1.6" result="soft" />
      <feDiffuseLighting
        in="soft"
        surfaceScale="4.5"
        diffuseConstant="1.15"
        lightingColor={light}
        result="l"
      >
        <feDistantLight azimuth="220" elevation="50" />
      </feDiffuseLighting>
      <feComposite in="l" in2="SourceAlpha" operator="in" />
    </filter>
  )
}

/* -----------------------------------------------------------------------------
 * SPONGE — a porous holey mass, its tint PARAMETERISED. The discrete alpha
 * table PUNCHES HOLES (the 0s), then diffuse lighting gives the remaining walls
 * relief in `light`. Standalone (not inlined in TextureDefs) because organic
 * surfaces no longer glow one green: a FRIEND wears the sponge in its own body
 * colour (Kimia's rule, T5.3b), so it must be emittable under a per-friend id
 * and tint. TextureDefs renders the default green instance for the swatch.
 * --------------------------------------------------------------------------- */
export function SpongeFilter({
  id = 'tex-sponge',
  light = TEX_COLORS.spongeLight,
}) {
  return (
    <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.11"
        numOctaves="3"
        seed="14"
        result="n"
      />
      <feComponentTransfer in="n" result="h">
        <feFuncA type="discrete" tableValues="1 1 1 0 0 1 1" />
      </feComponentTransfer>
      <feDiffuseLighting
        in="h"
        surfaceScale="2.2"
        diffuseConstant="1.0"
        lightingColor={light}
        result="l"
      >
        <feDistantLight azimuth="220" elevation="55" />
      </feDiffuseLighting>
      <feComposite in="l" in2="SourceAlpha" operator="in" />
    </filter>
  )
}

/* -----------------------------------------------------------------------------
 * CRATERED STONE — deep relief (high surfaceScale) + grazing light (low
 * elevation) = pronounced craters. The demo "deep-crater rock". NO glow.
 *
 * Standalone, and its tint parameterised, for the same reason the sponge and
 * the bark are: the STONES wear this (T5.3j), and a curiosity carries its
 * surface's filter in its own <defs> rather than relying on the workbench
 * page's library being on screen. Kimia kept the library's own cool grey for
 * them (2026-09-02), so what the stones pass in is the default — but it is a
 * parameter now, because design-bible §10a gives every object its own colour
 * and the next stone-like thing may not be grey.
 * --------------------------------------------------------------------------- */
export function CrateredFilter({
  id = 'tex-cratered',
  light = TEX_COLORS.crateredLight,
}) {
  return (
    <filter id={id} x="-15%" y="-15%" width="130%" height="130%">
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.055"
        numOctaves="5"
        seed="7"
        result="n"
      />
      <feDiffuseLighting
        in="n"
        surfaceScale="3.4"
        diffuseConstant="1.05"
        lightingColor={light}
        result="l"
      >
        <feDistantLight azimuth="235" elevation="42" />
      </feDiffuseLighting>
      <feComposite in="l" in2="SourceAlpha" operator="in" />
    </filter>
  )
}

/* -----------------------------------------------------------------------------
 * SMOKE (T5.3j, Kimia 2026-09-01, and every ruling below 2026-09-02) — the one
 * object in the set that has no edge.
 *
 * NOT A LIBRARY TEXTURE, and it is not in the TEXTURES list at the bottom of
 * this file: the seven swatches are SURFACES, things a solid shape can be made
 * of, and this is a way of drawing a BODY that is not solid. It lives here
 * because this is where filters live.
 *
 * WHAT KIMIA ASKED FOR, over two passes:
 *
 *   "a soft cloudy puff" with no hard edge at all, and no texture — "just vary
 *   the level of transparency across the smoke like how real smoke would be"
 *
 *   then, seeing the first one: "could we get the smoke to be less
 *   complicated… it shouldn't really have as much variation in texture inside
 *   of it as it does. it should feel a bit more like a blob of SPRAY PAINT.
 *   variations in transparency should be a smoother gradient from most to
 *   least opaque from centre to edge. the edges currently look great, the
 *   centre fill just needs to be simplified. keep the maximum opacity level as
 *   is, just smoothen it."
 *
 * So the puff is built out of two things, and the second pass is entirely about
 * how they are mixed:
 *
 *   THE FALLOFF (s) — the shape's own alpha, blurred hard. Solid in the middle,
 *   fading to nothing at the rim. This is the spray-paint gradient, and on its
 *   own it is all the variation the centre gets.
 *
 *   THE MOTTLE (m) — a slow fractal noise, thick in some places and thin in
 *   others. This is what tears the rim into wisps instead of leaving a soft
 *   round stamp.
 *
 * THE FIRST VERSION MULTIPLIED THEM — alpha = s × m — which is why it came back
 * too busy: the mottle then showed everywhere at full strength, straight
 * through the middle of the puff, and read as a texture rather than as smoke.
 *
 * SO THE MOTTLE IS FILLED IN TOWARDS THE CENTRE before it is used:
 *
 *     m′ = m + s(1 − m)      the mottle, pulled towards solid by the falloff
 *     alpha = s × m′
 *
 * Read it at the two ends and it is exactly her sentence. In the middle s is 1,
 * so m′ is 1 whatever the noise says — the mottle is completely filled in and
 * all that is left is the smooth falloff. Out at the rim s is small, so m′ is
 * very nearly m — the noise survives in full and the edge tears exactly as it
 * did before. Everything between is a gradual handover. The one line of
 * arithmetic that does it is the "screen" operation, `i1 + i2 − i1·i2`, which
 * feComposite can do in a single primitive.
 *
 * THE NOISE ITSELF IS UNTOUCHED, and that is the other half of her note: "the
 * edges currently look great". Calming the mottle down was tried first — 4
 * octaves to 2, a slower base frequency — and it did simplify the centre, but
 * it also took the fine detail out of the rim, and the puff came back a soft
 * pink blob with no torn edge at all. The complaint was never that the noise
 * was wrong; it was that the noise was showing where it had no business
 * showing. So the noise is exactly what she approved and only its MIXING
 * changed.
 *
 * THE CENTRE IS FLAT ON PURPOSE, and it was put to her as a question rather
 * than guessed at. Filling the mottle in leaves the middle one even pink, with
 * the fade happening in a band at the rim — a plateau, not a gradient, which is
 * arguably not what "a smoother gradient from most to least opaque from centre
 * to edge" asks for. So both were built and shown side by side: the flat centre,
 * and one whose opacity also slopes gently down from the middle out. Kimia
 * chose the FLAT centre (2026-09-02), so the slope is gone rather than left in
 * as an unused dial — a blob of spray paint held still is even in the middle.
 *
 * THE MAXIMUM OPACITY IS NOW A NUMBER OF ITS OWN, and unchanged at 0.78 — her
 * "keep the maximum opacity level as is". It used to be buried in the mottle
 * table (its highest value), which is a poor place for it: the two things have
 * nothing to do with each other, and smoothing the one would have silently
 * moved the other. The table now runs to 1 and the cap is applied at the end.
 *
 * IT IS THE ONLY THING HERE THAT DOES NOT END CLIPPED TO ITS SHAPE. Every other
 * filter in this file finishes with `feComposite operator="in"` against
 * SourceAlpha, which is what keeps a texture inside the thing wearing it. Smoke
 * has to be allowed out past its own footprint or the blur would be sliced off
 * by a crisp edge — the exact thing it is not supposed to have.
 *
 * NO LIGHTING, so no glow (her call, in line with the columns and the discs):
 * the colour is flooded in flat and only its transparency varies. A puff shaded
 * by a light source would have a near side and a far side, which is a solid.
 * --------------------------------------------------------------------------- */
const SMOKE_MAX_OPACITY = 0.78

export function SmokeFilter({ id = 'tex-smoke', colour, seed = 3 }) {
  return (
    <filter id={id} x="-45%" y="-45%" width="190%" height="190%">
      {/* THE MOTTLE — the field that tears the rim into wisps, and the same
          one Kimia approved the edges of. Low frequency for big soft billows,
          four octaves for the fine detail that does the tearing; in drawing
          units, like every other grain in the object set, so a billow is one
          size whatever the screen does. The table is the original curve with
          its top at 1 rather than at 0.78: how see-through the smoke gets
          overall is the cap at the end now, not something hidden in here. */}
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.012"
        numOctaves="4"
        seed={seed}
        result="n"
      />
      <feComponentTransfer in="n" result="mottle">
        <feFuncA type="table" tableValues="0.128 0.795 0.385 1 0.308" />
      </feComponentTransfer>
      {/* THE FALLOFF: the shape's own edge, blurred away to nothing. */}
      <feGaussianBlur in="SourceAlpha" stdDeviation="17" result="soft" />
      {/* m′ = m + s(1 − m). k1 = −1, k2 = k3 = 1 is i1 + i2 − i1·i2, so where
          the falloff is solid the mottle is filled in to solid with it, and
          where the falloff is fading the mottle comes through untouched. */}
      <feComposite
        in="soft"
        in2="mottle"
        operator="arithmetic"
        k1="-1"
        k2="1"
        k3="1"
        k4="0"
        result="filled"
      />
      {/* alpha = s × m′ — arithmetic with k1 alone is a multiply. */}
      <feComposite
        in="soft"
        in2="filled"
        operator="arithmetic"
        k1="1"
        k2="0"
        k3="0"
        k4="0"
        result="cloud"
      />
      {/* The one place the whole puff's transparency is set. */}
      <feComponentTransfer in="cloud" result="capped">
        <feFuncA type="linear" slope={SMOKE_MAX_OPACITY} />
      </feComponentTransfer>
      {/* The colour, flat, poured into that shape. */}
      <feFlood floodColor={colour} result="pink" />
      <feComposite in="pink" in2="capped" operator="in" />
    </filter>
  )
}

export function TextureDefs() {
  const c = TEX_COLORS
  const [pr, pg, pb] = c.poresTint
  return (
    <defs>
      {/* MOSS — fine even organic grain. Also serves as the demo "fractal-noise grain". */}
      <filter id="tex-moss" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="4"
          seed="11"
          result="n"
        />
        <feDiffuseLighting
          in="n"
          surfaceScale="1.9"
          diffuseConstant="1.05"
          lightingColor={c.mossLight}
          result="l"
        >
          <feDistantLight azimuth="220" elevation="55" />
        </feDiffuseLighting>
        <feComposite in="l" in2="SourceAlpha" operator="in" />
      </filter>

      {/* BARK — ridged furrows. The library's own green instance, lying the
          way it always has; see BarkFilter for the tint and the turn. */}
      <BarkFilter />

      {/* PORES — thresholded noise → scattered raised pore blobs. The big negative
          alpha bias in the last matrix row is the "threshold": push it more
          negative for fewer/tighter pores, less negative for more. */}
      <filter id="tex-pores" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency={PORE_GRAIN.freq}
          numOctaves={PORE_GRAIN.octaves}
          seed={PORE_GRAIN.seed}
          result="n"
        />
        <feColorMatrix
          in="n"
          type="matrix"
          values={`0 0 0 0 ${pr}  0 0 0 0 ${pg}  0 0 0 0 ${pb}  0 0 0 5 -1.1`}
          result="c"
        />
        <feComposite in="c" in2="SourceAlpha" operator="in" />
      </filter>

      {/* SPONGE — porous holey mass. Default green instance for the swatch;
          the tint is parameterised (see SpongeFilter) because a FRIEND now
          wears the sponge in its OWN body colour (Kimia's rule, T5.3b). */}
      <SpongeFilter />

      {/* PUMICE — fine light rock grain. Pair with pumicePits() below for the
          characteristic vesicle holes. NO glow (rock class). */}
      <filter id="tex-pumice" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.5"
          numOctaves="4"
          seed="23"
          result="n"
        />
        <feDiffuseLighting
          in="n"
          surfaceScale="1.3"
          diffuseConstant="1.05"
          lightingColor={c.pumiceLight}
          result="l"
        >
          <feDistantLight azimuth="220" elevation="55" />
        </feDiffuseLighting>
        <feComposite in="l" in2="SourceAlpha" operator="in" />
      </filter>

      {/* WEATHERED ROCK — smooth worn, gentle low-frequency mottling. NO glow. */}
      <filter id="tex-weathered" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.06"
          numOctaves="4"
          seed="17"
          result="n"
        />
        <feDiffuseLighting
          in="n"
          surfaceScale="1.1"
          diffuseConstant="1.05"
          lightingColor={c.weatheredLight}
          result="l"
        >
          <feDistantLight azimuth="220" elevation="58" />
        </feDiffuseLighting>
        <feComposite in="l" in2="SourceAlpha" operator="in" />
      </filter>

      {/* CRATERED STONE — the library's own instance, in the grey it has always
          worn; see CrateredFilter for the tint. */}
      <CrateredFilter />

      {/* Support filters used by the hair generator's depth passes. */}
      <filter id="tex-soft3">
        <feGaussianBlur stdDeviation="2.4" />
      </filter>
      <filter id="tex-glow1" x="-120%" y="-120%" width="340%" height="340%">
        <feGaussianBlur stdDeviation="1.4" />
      </filter>
    </defs>
  )
}

/* -----------------------------------------------------------------------------
 * PUMICE PITS — optional procedural overlay that completes the pumice look.
 * Draw AFTER the tex-pumice rect, inside the same clip. Returns <circle> holes.
 * --------------------------------------------------------------------------- */
export function pumicePits({
  x = 0,
  y = 0,
  w = 200,
  h = 200,
  seed = 1,
  count = 90,
} = {}) {
  const rng = mulberry32(seed)
  const pits = []
  for (let i = 0; i < count; i++) {
    const px = x + 6 + rng() * (w - 12)
    const py = y + 6 + rng() * (h - 12)
    const r = 1.5 + rng() * 2.5
    pits.push(
      <circle
        key={`pit${i}`}
        cx={px.toFixed(1)}
        cy={py.toFixed(1)}
        r={r.toFixed(1)}
        fill={TEX_COLORS.pumicePit}
        opacity={(0.5 + rng() * 0.4).toFixed(2)}
      />,
    )
  }
  return pits
}

/* =============================================================================
 * 2. PROCEDURAL PRIMITIVE — HAIR / FUR
 * Each strand is a curling, double-tapered "spindle" (thin → thick → thin), so
 * it has no blunt/square root and fades to nothing at both ends. Direction does
 * a biased random walk → the strand coils. Rendered in three depth-of-colour
 * passes: a blurred dark underlayer, a mid body layer (with accent hues), and a
 * thin bright highlight layer that fades at both ends.
 *
 * USAGE:
 *   <g clipPath="url(#someShapeClip)">
 *     {hairField({ mode: 'curled', x, y, w: 200, h: 200, seed: 42 })}
 *   </g>
 * Requires <TextureDefs/> in scope (uses #tex-soft3 and #tex-glow1).
 *
 * MODES (all approved except the dropped "hooked tips"):
 *   'curled'   — soft fibres, gentle coil, medium volume.
 *   'coat'     — thicker, tighter curls (curly coat).
 *   'wispy'    — long, very fine, high count (wispy waves).
 *   'underfur' — tiny dense strands, maximum quantity (dense underfur).
 *
 * COLOUR: pass `colour: '#43e08a'` to grow the field in that hue instead of the
 * library green — hairRamp() below rebuilds the whole depth ramp from it. Used
 * by the flora fills (T5.3g), where hair IS the fill.
 *
 * COUNT SCALE: each mode's strand counts are what covers the tuning square, so
 * a box smaller than one square needs proportionally fewer — `countScale: 0.4`
 * grows four tenths as many. `denseHairField` works it out and passes it; a
 * swatch asking for a plain field never sets it.
 * =========================================================================== */

// Deterministic RNG so a given seed always reproduces the same field.
function mulberry32(a) {
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const U = (rng, a, b) => a + rng() * (b - a)
const hx = ([r, g, b]) =>
  '#' +
  [r, g, b]
    .map((v) =>
      Math.max(0, Math.min(255, v | 0))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')
const lerp = (c1, c2, t) => c1.map((v, i) => v + (c2[i] - v) * t)

// One spindle strand → an SVG path `d` string.
function spindle(
  x0,
  y0,
  ang,
  nseg,
  seglen,
  w0,
  curlbias,
  drift,
  rng,
  hook = 0,
) {
  const pts = [[x0, y0]]
  const dirs = []
  let a = ang
  for (let i = 0; i < nseg; i++) {
    a += curlbias + U(rng, -drift, drift)
    if (hook && i >= nseg - 2) a += hook
    pts.push([
      pts[i][0] + Math.cos(a) * seglen,
      pts[i][1] + Math.sin(a) * seglen,
    ])
    dirs.push(a)
  }
  const left = [],
    right = []
  for (let i = 0; i < pts.length; i++) {
    const t = i / nseg
    const w = w0 * Math.sin(Math.PI * t) * 0.6 + 0.04 // spindle: 0 at both ends
    const da = dirs[Math.min(i, dirs.length - 1)]
    const px = -Math.sin(da),
      py = Math.cos(da)
    left.push([pts[i][0] + px * w, pts[i][1] + py * w])
    right.push([pts[i][0] - px * w, pts[i][1] - py * w])
  }
  const fmt = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`
  return (
    'M ' +
    left.map(fmt).join(' L ') +
    ' L ' +
    right.reverse().map(fmt).join(' L ') +
    ' Z'
  )
}

const HAIR_MODES = {
  //          nseg  seglen      width       curl  drift  counts[dark,mid,bright]  lenScale
  curled: {
    nseg: 8,
    sl: [7, 11],
    w: [1.2, 2.6],
    cb: 0.16,
    dr: 0.22,
    counts: [160, 260, 150],
    lens: 1.0,
  },
  coat: {
    nseg: 11,
    sl: [5, 8],
    w: [2.4, 4.4],
    cb: 0.42,
    dr: 0.18,
    counts: [120, 190, 110],
    lens: 1.0,
  },
  wispy: {
    nseg: 10,
    sl: [8, 12],
    w: [0.8, 1.8],
    cb: 0.1,
    dr: 0.3,
    counts: [220, 340, 180],
    lens: 1.15,
  },
  underfur: {
    nseg: 5,
    sl: [3, 5],
    w: [1.4, 2.8],
    cb: 0.2,
    dr: 0.34,
    counts: [340, 520, 300],
    lens: 0.55,
  },
}

/* -----------------------------------------------------------------------------
 * TINTING THE HAIR (T5.3g, 2026-08-19). The filter surfaces take their tint as
 * a lighting colour, but hair is painted strand by strand out of a five-part
 * ramp (a dark root shadow, a mid body, a bright tip, and five accent hues
 * scattered through the body). To wear a colour, hair needs that whole ramp
 * rebuilt in it — so this derives one from a single hex.
 *
 * It is the same idea as the friends' paletteForTone(): one tone in, a whole
 * coherent set out, so nobody hand-picks thirty-odd hex values. The shape of
 * the ramp is copied from the green one that was drawn by hand and approved —
 * root near-black at the same hue, tip nearly white, accents fanned a little
 * either side of the body colour — so a tinted field reads exactly like the
 * original with the hue turned.
 * --------------------------------------------------------------------------- */

// hex → [hue 0–360, saturation 0–1, lightness 0–1]
function hexToHsl(hex) {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  if (d === 0) return [0, 0, l]
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  let h
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60
  else if (max === g) h = ((b - r) / d + 2) * 60
  else h = ((r - g) / d + 4) * 60
  return [h, s, l]
}

// [hue, saturation, lightness] → [r, g, b] 0–255, the array shape the strand
// painter's lerp() and hx() already expect.
function hslToRgb(h, s, l) {
  const hue = ((h % 360) + 360) % 360
  const sat = Math.max(0, Math.min(1, s))
  const lum = Math.max(0, Math.min(1, l))
  const c = (1 - Math.abs(2 * lum - 1)) * sat
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1))
  const m = lum - c / 2
  const seg = Math.floor(hue / 60) % 6
  const rgb = [
    [c, x, 0],
    [x, c, 0],
    [0, c, x],
    [0, x, c],
    [x, 0, c],
    [c, 0, x],
  ][seg]
  return rgb.map((v) => Math.round((v + m) * 255))
}

export function hairRamp(hex) {
  const [h, s, l] = hexToHsl(hex)
  return {
    // The root shadow: the same hue, drained and taken almost to black, so
    // the field has depth without a second colour appearing in it.
    hairDark: hslToRgb(h, s * 0.6, 0.12),
    // The body: the colour itself, untouched. This is the one the eye reads.
    hairMid: hslToRgb(h, s, l),
    // The tip: nearly white but still tinted, so strands end in light rather
    // than in a hard edge.
    hairBright: hslToRgb(h, Math.min(1, s * 1.1), 0.88),
    // Accents fanned either side of the body hue — the variation that stops a
    // field of one colour looking like a flat fill.
    hairAccents: [
      hslToRgb(h - 12, s, l * 0.8),
      hslToRgb(h + 12, s, Math.min(0.78, l * 1.15)),
      hslToRgb(h - 24, s * 0.85, l),
      hslToRgb(h + 24, s * 0.85, l * 0.9),
      hslToRgb(h, s * 0.7, Math.min(0.82, l * 1.3)),
    ],
  }
}

export function hairField({
  mode = 'curled',
  x = 0,
  y = 0,
  w = 200,
  h = 200,
  seed = 1,
  colour = null,
  countScale = 1,
} = {}) {
  const cfg = HAIR_MODES[mode] || HAIR_MODES.curled
  // No colour asked for = the library's own green, so every existing swatch
  // draws exactly as it did before tinting existed.
  const C = colour ? { ...TEX_COLORS, ...hairRamp(colour) } : TEX_COLORS
  const rng = mulberry32(seed)
  const baseAng = -Math.PI / 2 // hairs grow "up"
  // [palette, opacity, blur/glow filter, count, widthScale]
  const passes = [
    [C.hairDark, 0.55, 'tex-soft3', cfg.counts[0], 0.55],
    [C.hairMid, 1.0, null, cfg.counts[1], 1.0],
    [C.hairBright, 0.38, 'tex-glow1', cfg.counts[2], 0.45],
  ]
  const groups = []
  // The palette (first slot) is chosen per-pass by `pi` below, so it's
  // skipped in the destructure — the pass index carries it.
  passes.forEach(([, opk, filt, n, wscale], pi) => {
    const paths = []
    // A mode's counts are what covers the TUNING SQUARE; `countScale` is the
    // fraction of one square this box actually is, so a smaller box grows
    // proportionally fewer strands instead of the same number packed tighter.
    const count = Math.max(1, Math.round(n * countScale))
    for (let i = 0; i < count; i++) {
      const sx = x + U(rng, 3, w - 3)
      const sy = y + U(rng, 3, h - 3)
      const ang = baseAng + U(rng, -0.5, 0.5)
      const cb = cfg.cb * (rng() < 0.5 ? 1 : -1) // coil either direction
      const w0 = U(rng, cfg.w[0], cfg.w[1]) * wscale
      let col
      if (pi === 0) col = hx(lerp(C.hairDark, C.hairMid, U(rng, 0, 0.3)))
      else if (pi === 1)
        col = hx(
          lerp(
            C.hairAccents[(rng() * C.hairAccents.length) | 0],
            C.hairMid,
            U(rng, 0, 0.5),
          ),
        )
      else
        col = hx(
          lerp(
            C.hairBright,
            C.hairAccents[(rng() * C.hairAccents.length) | 0],
            U(rng, 0, 0.35),
          ),
        )
      const d = spindle(
        sx,
        sy,
        ang,
        cfg.nseg,
        U(rng, cfg.sl[0], cfg.sl[1]) * cfg.lens,
        w0,
        cb,
        cfg.dr,
        rng,
      )
      paths.push(
        <path
          key={`p${pi}_${i}`}
          d={d}
          fill={col}
          opacity={(opk * U(rng, 0.55, 1)).toFixed(2)}
        />,
      )
    }
    groups.push(
      <g key={`pass${pi}`} filter={filt ? `url(#${filt})` : undefined}>
        {paths}
      </g>,
    )
  })
  return groups
}

/* -----------------------------------------------------------------------------
 * A FIELD WITH NO THIN EDGE (T5.3g, Kimia 2026-08-19)
 * -----------------------------------------------------------------------------
 * `hairField` scatters roots across its box and grows every strand UPWARD. That
 * leaves the box thin along its BOTTOM: a point near the bottom edge is covered
 * only by the few roots between it and the edge, while a point in the middle is
 * covered by everything below it as well. On a square swatch nobody minds. Cut
 * a flora out of one and the shape wears that thin band across its underside —
 * which is exactly what Kimia saw and disliked.
 *
 * THE RULE SHE ASKED FOR: grow one big dense field, and cookie-cut the shape out
 * of the MIDDLE of it. That is all this function does.
 *
 *   • It grows the field over a box larger than the one asked for — enough room
 *     below for a whole strand's worth of roots, so the strands that would have
 *     been missing under the shape's belly exist and grow up into it, plus a
 *     margin at the sides and top for the small inset the generator keeps.
 *   • It then repeats that field until the density is back to what the mode was
 *     tuned for. Density is strands per area, so a box four times the size needs
 *     four passes; each pass reseeds, and because roots are scattered uniformly
 *     the passes lay over each other with no seam.
 *
 * Ask it for the box you actually want covered and clip to your shape. The
 * overscan is its business, not the caller's.
 * -------------------------------------------------------------------------- */

// The tuning square the hair modes were dialled in on. Density everywhere else
// is measured against it.
const HAIR_TUNED_BOX = 110

// The furthest a strand of this mode can travel from its root. Segment count ×
// the longest a segment gets × the mode's length scale — an upper bound, since
// a curling strand does not spend all of that going straight up.
export function hairReach(mode) {
  const cfg = HAIR_MODES[mode] || HAIR_MODES.curled
  return cfg.nseg * cfg.sl[1] * cfg.lens
}

// The small margin at the sides and top: the generator keeps roots 3 units clear
// of its own edges, and a couple more costs nothing and removes the seam.
const HAIR_EDGE_MARGIN = 6

// The box a dense field is actually GROWN over: the one asked for, plus room
// below for a full strand's worth of roots and a hairline everywhere else. Its
// own function because density is strands per area of THIS box, not of the box
// the caller asked to cover — so anything measuring density needs the same sum.
export function hairGrownBox({
  mode = 'curled',
  x = 0,
  y = 0,
  w = 200,
  h = 200,
} = {}) {
  return {
    x: x - HAIR_EDGE_MARGIN,
    y: y - HAIR_EDGE_MARGIN,
    w: w + HAIR_EDGE_MARGIN * 2,
    h: h + HAIR_EDGE_MARGIN + hairReach(mode),
  }
}

export function denseHairField({
  mode = 'curled',
  x = 0,
  y = 0,
  w = 200,
  h = 200,
  seed = 1,
  colour = null,
} = {}) {
  const box = hairGrownBox({ mode, x, y, w, h })
  // Back to the tuned density: one pass per tuning square of area.
  const squares = (box.w * box.h) / (HAIR_TUNED_BOX * HAIR_TUNED_BOX)
  const passes = Math.max(1, Math.round(squares))
  // …and when even ONE pass is more than the box needs — a box SMALLER than the
  // tuning square, which is what a small flora's fur is grown in since 2026-08-21
  // — that single pass is thinned to the fraction that fits. Without it a
  // quarter-square box would wear four times the tuned density: the right fur,
  // wrongly, four times as thick. A box of one square or more is untouched.
  const countScale = Math.min(1, squares)
  return Array.from({ length: passes }, (_, i) =>
    hairField({ mode, ...box, seed: seed + i * 101, colour, countScale }),
  )
}

/* =============================================================================
 * 3. MANIFEST — machine-readable index of every primitive in this file.
 * `family` follows design-bible §8's "who may use what" table.
 * =========================================================================== */
export const TEXTURES = [
  {
    id: 'tex-moss',
    name: 'moss',
    family: 'plant-like',
    kind: 'filter',
    glow: true,
    apply: 'filter="url(#tex-moss)"',
  },
  {
    id: 'tex-bark',
    name: 'bark',
    family: 'plant-like',
    kind: 'filter',
    glow: true,
    apply: 'filter="url(#tex-bark)" — or <BarkFilter turn="vertical" light=…/>',
  },
  {
    id: 'tex-pores',
    name: 'pores',
    family: 'fungal',
    kind: 'filter',
    glow: true,
    apply:
      'filter="url(#tex-pores)" — or <SunkenPoresFilter light=…/> for pits',
  },
  {
    id: 'tex-sponge',
    name: 'sponge',
    family: 'fungal',
    kind: 'filter',
    glow: true,
    apply: 'filter="url(#tex-sponge)"',
  },
  {
    id: 'tex-pumice',
    name: 'pumice',
    family: 'rock',
    kind: 'filter',
    glow: false,
    apply: 'filter="url(#tex-pumice)" + pumicePits()',
  },
  {
    id: 'tex-weathered',
    name: 'weathered rock',
    family: 'rock',
    kind: 'filter',
    glow: false,
    apply: 'filter="url(#tex-weathered)"',
  },
  {
    id: 'tex-cratered',
    name: 'cratered stone',
    family: 'rock',
    kind: 'filter',
    glow: false,
    apply: 'filter="url(#tex-cratered)" — or <CrateredFilter light=…/>',
  },
  {
    id: 'hair-curled',
    name: 'soft fibres (curled)',
    family: 'hair',
    kind: 'procedural',
    glow: true,
    apply: "hairField({ mode: 'curled' })",
  },
  {
    id: 'hair-coat',
    name: 'curly coat',
    family: 'hair',
    kind: 'procedural',
    glow: true,
    apply: "hairField({ mode: 'coat' })",
  },
  {
    id: 'hair-wispy',
    name: 'wispy waves',
    family: 'hair',
    kind: 'procedural',
    glow: true,
    apply: "hairField({ mode: 'wispy' })",
  },
  {
    id: 'hair-underfur',
    name: 'dense underfur',
    family: 'hair',
    kind: 'procedural',
    glow: true,
    apply: "hairField({ mode: 'underfur' })",
  },
]

export default TextureDefs
