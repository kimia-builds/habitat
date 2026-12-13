// narration.js — the reader for Habitat's story words (T3.4, T6.14).
//
// THE WORDS NO LONGER LIVE HERE. Since T6.14 slice 3 every line of story
// is an entry in the copy deck, src/content/ui.js (the `story.*`
// entries, each with a plain-English note) — edit them there. This file
// only walks them: it builds the table below from the deck and hands
// back one slot at a time.
//
// Blank-rule (story half of the deck): a slot left as '' shows nothing
// in the app — no broken text, never invented copy, no fallback. That
// holds per language: a blank Farsi line shows nothing in Farsi rather
// than borrowing the English.
//
// Narration is momentary (spec decisions 2026-07-19): these lines play
// once, in the moment, and are never stored or re-readable in the app.
// The standing exceptions are `friendCards` (each species) and
// `friendNotes` (each friend), re-readable on the Guest Book.

import { DEFAULT_LANGUAGE, LANGUAGES, fill, nest } from './ui.js'

// The story in every language, each nested by path: firstReveals,
// spreadPopup, friendIntros, friendCards, friendNotes, cameos, mapRegions. Derived
// from the deck; tests may overwrite slots, so these are plain mutable
// objects.
export const NARRATION_BY_LANGUAGE = Object.fromEntries(
  LANGUAGES.map((code) => [code, nest('story', code)]),
)

// The English table.
export const NARRATION = NARRATION_BY_LANGUAGE[DEFAULT_LANGUAGE]

// Look a slot up by its path, e.g. narrationSlot('firstReveals.flora.title').
// Returns the text, or null when the slot is empty, blank, or doesn't
// exist yet — so callers show nothing rather than inventing copy.
//
// `vars` fills the {holes} a slot chose to write (2026-08-20), using the
// same filler the interface words use — narrationSlot('cameos.bigDay',
// { n: 11 }) turns '{n} steps in one day!' into '11 steps in one day!'.
// A slot that writes no holes ignores it entirely, which is every slot
// but the cameos today.
//
// `language` is the one Habitat is speaking (useText().language). Every
// screen must pass it; left out, it reads English.
export function narrationSlot(path, vars, language = DEFAULT_LANGUAGE) {
  let value = NARRATION_BY_LANGUAGE[language] ?? NARRATION
  for (const key of path.split('.')) {
    if (value === null || typeof value !== 'object') return null
    value = value[key]
  }
  if (typeof value !== 'string') return null
  const text = value.trim()
  return text === '' ? null : fill(text, vars)
}
