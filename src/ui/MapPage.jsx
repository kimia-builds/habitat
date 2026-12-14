// The Map (T4.1): the planet of N-Z-D, reached from the expedition
// meter. The whole planet is hinted at from day one as a faint outline
// (Kimia's decision 2026-07-19); regions light up inside it as the
// expedition steps into them, radiating outward from the landing site.
//
// What shows here and what doesn't:
//   - shapes are seeded generative placeholders until the holistic map
//     is designed (ui/mapLayout.js). No names are written on the planet,
//     and no dates (Kimia's call 2026-07-19, T4.2). A known region
//     simply glows.
//   - a region opens its own page (T5.9, ui/RegionMapPage.jsx). Only
//     known regions open, except while MAP_PLAYTEST_ALL_REGIONS is on.
//   - landmark markers are fully plumbed (game/map.js) but none can
//     render until T6.1 decides which flora species are landmarks.
//   - the discovery-moment narration slots exist (content/narration.js,
//     mapRegions) — their ambient-swell moment is wired in T5.2.

import {
  LANDMARK_FLORA,
  MAP_PLAYTEST_ALL_REGIONS,
  MAP_REGION_COUNT,
} from '../game/constants.js'
import { discoveredRegionCount, landmarkMarkers } from '../game/map.js'
import { expeditionSteps } from '../game/meters.js'
import { narrationSlot } from '../content/narration.js'
import { buildMapLayout, landmarkPoint } from './mapLayout.js'
import { useText } from './language.jsx'

function MapPage({
  completions,
  worldSeed,
  onBack,
  onOpenRegion,
  landmarkSpecies = LANDMARK_FLORA,
  allRegionsOpen = MAP_PLAYTEST_ALL_REGIONS,
}) {
  const { t, language } = useText()
  const layout = buildMapLayout(worldSeed)
  const known = discoveredRegionCount(expeditionSteps(completions))
  const markers = landmarkMarkers(completions, landmarkSpecies)

  return (
    <section className="map-page">
      <h2 className="page-title">{t('page.map')}</h2>
      <div className="page-box">
        {/* The shared world-page canvas (T5.4): the same 1000 x 600 frame
          the Abode and the Library hold, so nothing resizes under you as
          you cross between the four gameplay pages. Only the FRAME is
          shared — the planet keeps its own square shape and stands in the
          middle of it, as a round thing in a wide window should. */}
        <div className="world-canvas-window">
          <div className="map-scene world-canvas">
            <svg
              className="map-svg"
              viewBox={`0 0 ${layout.size} ${layout.size}`}
              role="group"
              aria-label={t('map.planet')}
            >
              <path className="map-silhouette" d={layout.silhouettePath} />
              {layout.regions
                .slice(0, allRegionsOpen ? MAP_REGION_COUNT : known)
                .map(({ region, path, hue }) => {
                  const discovered = region < known
                  const open = () => onOpenRegion(region)
                  return (
                    <path
                      key={region}
                      className={[
                        'map-door',
                        discovered ? 'map-region' : 'map-region-unknown',
                        region === known - 1 && 'map-region-frontier',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      style={
                        discovered
                          ? { color: `hsl(${hue} 65% 62%)` }
                          : undefined
                      }
                      d={path}
                      role="button"
                      tabIndex={0}
                      aria-label={
                        narrationSlot(
                          `mapRegions.region${region + 1}`,
                          undefined,
                          language,
                        ) ?? undefined
                      }
                      onClick={open}
                      onKeyDown={(event) => {
                        if (event.key !== 'Enter' && event.key !== ' ') return
                        event.preventDefault()
                        open()
                      }}
                    />
                  )
                })}
              {markers.map((marker) => {
                const { x, y } = landmarkPoint(worldSeed, layout, marker)
                return (
                  <g
                    key={marker.completionId}
                    className="map-landmark"
                    transform={`translate(${x} ${y})`}
                  >
                    <line x1="0" y1="7" x2="0" y2="-1" />
                    <circle cx="0" cy="-4" r="3.5" />
                  </g>
                )
              })}
            </svg>
          </div>
        </div>
        <p className="map-caption">
          {t('map.regionsKnown', { known, total: MAP_REGION_COUNT })}
        </p>
        <button className="pebble" onClick={onBack}>
          ← <span>{t('nav.backToHabits')}</span>
        </button>
      </div>
    </section>
  )
}

export default MapPage
