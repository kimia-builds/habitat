// The Market (T4.3b): the rotating stall — spec §5 Stream 3.
//
// A SMALL SELECTION at a time, rotating every 28 lived days; the stall
// and rotation arrive as props, already derived from completion history
// (game/market.js), so this page only draws. Objects are PURCHASED,
// never dropped; buying and selling are always the same price, so the
// quiet buy button is the whole shop — no haggling, no penalty, no
// spread. Duplicates are allowed (Kimia's call 2026-07-20), so an
// object she already owns simply says so, and the wallet decides what
// can be bought: a price she can't reach just dims its button — no
// alarm, no debt, no punishment feel.
//
// Until the first region is known the pool is empty and the page shows
// a bare stall — no prose, no count (the bookshelf precedent). The
// rotation itself is never explained on the page: nothing here is
// missable, so there is nothing to countdown to (no FOMO, spec §5).

import { useState } from 'react'
import { DRAWN_CURIOSITIES } from '../game/market.js'
import Curiosity, { CuriosityDefs, curiositySizes } from './Curiosity.jsx'
import DropGlyph from './DropGlyph.jsx'
import Keepsake from './Keepsake.jsx'
import { KEEPSAKE_COLOURS } from './keepsakeColours.js'
import ObjectGlyph from './ObjectGlyph.jsx'
import { KEEPSAKE_SIZE_RANGE, KEEPSAKE_START_SIZE } from './objectCanon.js'
import { useText } from './language.jsx'

// THE STALL'S BASE: half the Abode's, so a large oval stands 200px wide
// here against 400 at home, and all eight fit the 1000-wide frame in two
// rows. Every curiosity answers to this one number, so they stay true to
// each other (objectCanon.js); only the Abode shows them at full size.
const MARKET_BASE_PX = 172.5 / 2

function MarketPage({ stall, purchases, wallet, worldSeed, onBuy, onBack }) {
  const { t } = useText()
  // Where each object's size slider has been left, by object key. Not saved:
  // only the size actually bought is kept, on the purchase itself.
  const [chosenSizes, setChosenSizes] = useState({})
  // Likewise the colour picked for each keepsake.
  const [chosenColours, setChosenColours] = useState({})
  // How many copies of each offered object Kimia already owns — said
  // quietly, since buying another is allowed.
  const ownedCounts = new Map()
  for (const purchase of purchases) {
    ownedCounts.set(
      purchase.objectKey,
      (ownedCounts.get(purchase.objectKey) ?? 0) + 1,
    )
  }

  return (
    <section className="stub-page market">
      <h2 className="page-title">{t('page.market')}</h2>
      <div className="page-box">
        {/* The shared world-page canvas (T5.4): the stall stands in the
          same 1000 x 600 frame the Abode, the Library and the Map hold,
          so the four gameplay pages are one size and nothing resizes
          under you as you move between them. A bare stall is a bare
          frame — no prose, no apology (Kimia's rule for these pages). */}
        <div className="world-canvas-window">
          <div className="market-scene world-canvas">
            <CuriosityDefs
              keys={stall.map((object) => DRAWN_CURIOSITIES[object.key])}
            />
            {stall.length > 0 && (
              <ul className="market-stall" aria-label={t('market.stall')}>
                {stall.map((object) => {
                  const owned = ownedCounts.get(object.key) ?? 0
                  const affordable = wallet >= object.price
                  const drawn = DRAWN_CURIOSITIES[object.key]
                  const keepsake = object.keepsakeRegion !== undefined
                  const colour = keepsake
                    ? (chosenColours[object.key] ?? KEEPSAKE_COLOURS[0].hex)
                    : undefined
                  const sizes = keepsake
                    ? {
                        min: KEEPSAKE_SIZE_RANGE[0],
                        max: KEEPSAKE_SIZE_RANGE[1],
                        start: KEEPSAKE_START_SIZE,
                      }
                    : curiositySizes(drawn)
                  const size = sizes && (chosenSizes[object.key] ?? sizes.start)
                  return (
                    <li key={object.key} className="market-item">
                      {keepsake ? (
                        <span className="market-figure">
                          <Keepsake
                            region={object.keepsakeRegion}
                            base={MARKET_BASE_PX}
                            size={size}
                            colour={colour}
                            unit="px"
                            idPrefix="market-"
                          />
                        </span>
                      ) : drawn ? (
                        <span className="market-figure">
                          <Curiosity
                            objectKey={DRAWN_CURIOSITIES[object.key]}
                            base={MARKET_BASE_PX}
                            size={size}
                            unit="px"
                          />
                        </span>
                      ) : (
                        <ObjectGlyph
                          objectKey={object.key}
                          worldSeed={worldSeed}
                          className="market-glyph"
                        />
                      )}
                      {keepsake && (
                        <div
                          className="market-colours"
                          role="radiogroup"
                          aria-label={t('market.colour')}
                        >
                          {KEEPSAKE_COLOURS.map(({ id, hex }, index) => (
                            <button
                              key={id}
                              type="button"
                              role="radio"
                              aria-checked={hex === colour}
                              aria-label={t('market.colourChoice', {
                                n: index + 1,
                              })}
                              className="market-colour"
                              style={{ background: hex }}
                              onClick={() =>
                                setChosenColours({
                                  ...chosenColours,
                                  [object.key]: hex,
                                })
                              }
                            />
                          ))}
                        </div>
                      )}
                      {sizes && (
                        <input
                          type="range"
                          className="market-size"
                          aria-label={t('market.size')}
                          min={sizes.min}
                          max={sizes.max}
                          value={size}
                          onChange={(event) =>
                            setChosenSizes({
                              ...chosenSizes,
                              [object.key]: Number(event.target.value),
                            })
                          }
                        />
                      )}
                      <span className="market-price">
                        <DropGlyph
                          kind="fungi"
                          className="market-price-glyph"
                        />
                        {object.price}
                      </span>
                      {owned > 0 && (
                        <span className="market-owned">
                          {t('market.owned', { n: owned })}
                        </span>
                      )}
                      <button
                        className="market-buy pebble"
                        aria-label={t('market.buyLabel', {
                          price: object.price,
                        })}
                        disabled={!affordable}
                        onClick={() =>
                          onBuy({
                            ...object,
                            ...(size && { size }),
                            ...(colour && { colour }),
                          })
                        }
                      >
                        {t('market.buy')}
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>

        <button className="pebble" onClick={onBack}>
          ← <span>{t('nav.backToHabits')}</span>
        </button>
      </div>
    </section>
  )
}

export default MarketPage
