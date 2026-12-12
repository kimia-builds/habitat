// Plain-language names for arriving drops (T3.2) — shared by the
// arrival shelf, the quiet by-the-habit notes, and the first reveals.

import { FRIEND_CATEGORIES } from '../game/constants.js'
import { floraName, friendDisplayName } from '../content/names.js'
import { narrationSlot } from '../content/narration.js'
import { KEEPSAKE_SHAPES } from './keepsakeShapes.js'

// The words for one region's flora and keepsake, or null where blank.
export function regionSpecies(region, language) {
  return floraName(KEEPSAKE_SHAPES[region].flora, language)
}

export function keepsakeThing(region, language) {
  return narrationSlot(
    `keepsakes.things.${KEEPSAKE_SHAPES[region].flora}`,
    undefined,
    language,
  )
}

// The sentence a keepsake arrives with: the fuller one the first time that
// plant yields, the plain one after.
export function keepsakeLine(region, first, language) {
  const thing = keepsakeThing(region, language)
  const species = regionSpecies(region, language)
  if (!thing) return null
  return first && species
    ? narrationSlot('keepsakes.firstLine', { species, thing }, language)
    : narrationSlot('keepsakes.foundLine', { thing }, language)
}

// One arrival, named: "a flora find", "a novel", "2 fungi", "a plip"…
// `t` and `language` both come from useText: the translator for the
// interface words, the language for Kimia's story and names.
export function arrivalLabel(arrival, t, language) {
  switch (arrival.key) {
    case 'flora':
      return t('arrival.flora')
    case 'keepsake':
      return keepsakeThing(arrival.region, language) ?? t('arrival.keepsake')
    case 'magazine':
      return t('arrival.magazine')
    case 'novel':
      return t('arrival.novel')
    case 'dictionary':
      return t('arrival.dictionary')
    case 'fungi':
      return arrival.amount === 1
        ? t('arrival.fungusOne')
        : t('arrival.fungi', { n: arrival.amount })
    case 'friend': {
      // Kimia's name for them once she writes one (T6.1a). Until then
      // the plain functional word, exactly like "a flora find" above —
      // this sentence has to name SOMETHING, and the honest generic is
      // better than a species name Claude invented.
      const key = FRIEND_CATEGORIES[arrival.friend.category].key
      return (
        friendDisplayName(key, arrival.friend.individual, language) ??
        t('arrival.friend')
      )
    }
    default:
      return t('arrival.something')
  }
}

// The quiet note beside the habit that was tapped: everything its
// still-visible arrivals delivered, in one gentle sentence.
export function arrivalNote(arrivals, t, language) {
  if (arrivals.length === 0) return null
  const list = arrivals
    .map((arrival) => arrivalLabel(arrival, t, language))
    .join(` ${t('arrival.and')} `)
  return t('arrival.note', { list })
}
