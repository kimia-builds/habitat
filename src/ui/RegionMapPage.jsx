// One region's own map (T5.9), opened from the holistic Map. The frame is
// the shared world canvas, so it never shrinks: a smaller window covers
// part of the map and scrolls (Kimia, 2026-12-14). It is empty until
// Kimia's drawings of each region arrive.

import { narrationSlot } from '../content/narration.js'
import { useText } from './language.jsx'
import { CANVAS_VIEWBOX } from './worldCanvas.js'

function RegionMapPage({ region, onBack }) {
  const { t, language } = useText()
  // The region's name is one of Kimia's story words; blank shows nothing.
  const name =
    narrationSlot(`mapRegions.region${region + 1}`, undefined, language) ?? ''

  return (
    <section className="map-page">
      <h2 className="page-title">{name}</h2>
      <div className="page-box">
        <div className="world-canvas-window">
          <svg
            className="region-map world-canvas"
            viewBox={CANVAS_VIEWBOX}
            role="img"
            aria-label={name}
          />
        </div>
        <button className="pebble" onClick={onBack}>
          ← <span>{t('page.map')}</span>
        </button>
      </div>
    </section>
  )
}

export default RegionMapPage
