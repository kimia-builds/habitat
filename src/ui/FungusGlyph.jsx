// The fungus symbol (2026-12-12): three swollen heads on writhing necks,
// painted the flora's way in the wallet's amber. One species, one drawing
// (design-bible §9b); the class it is given sets its size.

import { useId } from 'react'
import PaintedFlora from './PaintedFlora.jsx'
import { FUNGUS_ART } from './fungusArt.js'

const TONE = { hue: 40, saturation: 62, lift: 40 }

function FungusGlyph(props) {
  // Every copy on screen needs its own svg ids.
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <PaintedFlora
      silhouette={{ viewBox: { w: 100, h: 100 }, d: FUNGUS_ART.d }}
      layers={FUNGUS_ART.layers}
      tone={TONE}
      height={24}
      idPrefix={`fungus-${id}`}
      {...props}
    />
  )
}

export default FungusGlyph
