// The ONE place that touches the browser's localStorage (CLAUDE.md rule:
// components never do). Everything the app remembers lives under a
// single key, wrapped in a versioned envelope:
//
//   {
//     schemaVersion: 16,
//     habits:      [...],   // since v2 each carries scheduleHistory
//                           // and archivedAt — see game/habits.js
//     completions: [...],   // see game/completions.js — since v3 each
//                           // carries its drops (T3.2); the drops can now
//                           // include FRIENDS (T4.4) — { kind: 'friend',
//                           // category, individual } — the one change v8
//                           // gates (see game/friends.js)
//     settings:    { dayCutoffHour: 3,
//                    language: 'en',          // which language the
//                              // interface speaks — added in T6.13
//                    weekShape: 'mon',        // which day the week starts
//                              // on: 'mon', 'sun' or 'sat' — added in T6.15
//                    abodeSky: 'ember',       // which of the four nebula
//                              // skies the Abode wears — added in T5.4
//                    fieldNotesShownOn: null,  // the last Sunday the
//                              // field notes auto-opened — added in T2.3
//                    startupShownOn: null,     // the last Habitat day
//                              // the startup fade played — added in T4.5
//                    lastExportedOn: null },   // the last Habitat day a
//                              // backup was exported — added in T6.4a,
//                              // the only thing that knows how stale
//                              // the backup is
//     checkedInThrough: null,  // last day whose check-in was answered
//                              // ('YYYY-MM-DD' or null) — added in T1.4
//     worldSeed: '…',          // anchors every seeded drop roll — created
//                              // once, at first run, never changed (T3.2)
//     floraDecisions: {},      // completionId → 'gathered' | 'left' |
//                              // 'composted' (no entry = still pending)
//                              // — see game/flora.js, added in T3.3
//     bookcaseLayout: {},      // publicationId → { x, row, facing } —
//                              // where each book sits on the constant
//                              // bookshelf and which way it faces
//                              // (no entry = default slot, spine)
//                              // — see game/bookcase.js, added in T4.2
//     donatedBooks: [],        // publication ids given away from the
//                              // bookshelf — added in v14 (T5.6)
//     abodeLayout: {},         // floraId | purchaseId → { x, y, angle?, z?, locked? }
//                              // — where each gathered flora (and, since
//                              // T4.3b, each owned market object) stands
//                              // on the Abode's open ground (no entry =
//                              // default spot), and how far it is turned
//                              // (angle in degrees; none = upright, T5.5)
//                              // — see game/abode.js, added in T4.3
//     purchases: [],           // the owned market objects, one entry per
//                              // instance: { id, objectKey, price,
//                              // boughtAt } — duplicates allowed, the
//                              // price frozen at buy time so a sell
//                              // always refunds exactly what was paid
//                              // — see game/market.js, added in T4.3b
//   }
//
// Since v17 (T5.3l) a completion may hold 'newFlora', 'motherTree' and
// 'keepsake' drops, which an older app would refuse to read, hence the bump.
//
// Since v14 (T5.6) the envelope carries `donatedBooks` — books given
// away. An older app would put them back on the shelf, hence the bump.
//
// Since v13 (T6.15) settings carry `weekShape` — 'mon', 'sun' or 'sat',
// the day each week starts on. A setting, independent of language; it
// rides in the envelope and travels in backups like the others. Changing
// it rewrites no mark: the same record is simply grouped differently.
//
// Since v12 (T5.4) settings carry `abodeSky` — which of the four nebula
// skies (game/abode.js's ABODE_SKIES) the Abode's background wears.
// Kimia flips between them while she arranges, so it is a SETTING and not
// a piece of the world: it rides in the envelope and travels in backups,
// and restoring a backup restores the sky it was taken under.
//
// Since v11 (T6.13) settings carry `language` — 'en' or 'fa', which
// interface language Habitat is speaking. It rides INSIDE the envelope,
// and so travels in backups: restoring a backup restores the language
// it was taken in, which is the same promise every other setting makes.
//
// Since v10 (T6.6) a completion may also carry `pastGame: true` —
// see game/completions.js and game/newgame.js. Nothing else in the
// envelope changed; the bump exists so a v10 backup, in which some
// marks are meant not to count, is never loaded by an older app that
// would count them all.
//
// The schemaVersion lets a future Habitat recognise and upgrade old
// backups — upgradeData below does exactly that for v1.

import { gameCompletions } from '../game/newgame.js'
import { DEFAULT_LANGUAGE, isLanguage, translate } from '../content/ui.js'
import {
  DEFAULT_ABODE_SKY,
  isAbodeSky,
  validateAbodeLayout,
} from '../game/abode.js'
import { validateCompletion } from '../game/completions.js'
import { DEFAULT_DAY_CUTOFF_HOUR, SYMBOL_COUNT } from '../game/constants.js'
import {
  compactRows,
  rowFromHeight,
  settleShelf,
  validateBookcaseLayout,
  validateDonatedBooks,
} from '../game/bookcase.js'
import {
  DEFAULT_WEEK_SHAPE,
  dayKeyFromTimestamp,
  isValidDayKey,
  isWeekShape,
  validateCutoffHour,
} from '../game/days.js'
import { validateFloraDecisions } from '../game/flora.js'
import { validateHabit } from '../game/habits.js'
import { validatePurchases } from '../game/market.js'

const STORAGE_KEY = 'habitat-data'
// Exported so tests can assert "the upgrade chain reaches the CURRENT
// version" rather than hard-coding a number that has to be edited in
// nine places on every schema bump.
export const SCHEMA_VERSION = 17

// The world seed: the one random act in the whole drops system —
// everything after it is a pure function of this string (T3.1's
// no-slot-machine rule). Created once per world, stored forever, and
// carried along in backups so an import restores the same luck.
function newWorldSeed() {
  return crypto.randomUUID()
}

export function emptyData() {
  return {
    schemaVersion: SCHEMA_VERSION,
    habits: [],
    completions: [],
    settings: {
      dayCutoffHour: DEFAULT_DAY_CUTOFF_HOUR,
      fieldNotesShownOn: null,
      startupShownOn: null,
      lastExportedOn: null,
      language: DEFAULT_LANGUAGE,
      abodeSky: DEFAULT_ABODE_SKY,
      weekShape: DEFAULT_WEEK_SHAPE,
    },
    checkedInThrough: null,
    worldSeed: newWorldSeed(),
    floraDecisions: {},
    bookcaseLayout: {},
    donatedBooks: [],
    abodeLayout: {},
    purchases: [],
  }
}

// v1 → v2 (T2.3): habits gain a date-stamped schedule history (so
// streak judgements can never be rewritten by later edits) and an
// archive timestamp. Past schedule edits were never recorded, so a v1
// habit's history reads as its current schedule from birth (Kimia's
// decision 2026-07-16 — the limitation fades as new history
// accumulates). A v1 archive's moment is likewise unknown, so the
// upgrade moment stands in. Anything malformed is left untouched for
// validateData to complain about properly.
function upgradeData(data, now = Date.now()) {
  return upgradeV16toV17(
    upgradeV15toV16(
      upgradeV14toV15(upgradeV13toV14(upgradeToV13(data, now))),
    ),
  )
}

// v16 -> v17 (T5.3l): new drop kinds; nothing already stored changes.
function upgradeV16toV17(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 16) return data
  return { ...data, schemaVersion: 17 }
}

function upgradeToV13(data, now) {
  return upgradeV12toV13(
    upgradeV11toV12(
      upgradeV10toV11(
        upgradeV9toV10(
          upgradeV8toV9(
            upgradeV7toV8(
              upgradeV6toV7(
                upgradeV5toV6(
                  upgradeV4toV5(
                    upgradeV3toV4(upgradeV2toV3(upgradeV1toV2(data, now))),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  )
}

function upgradeV1toV2(data, now) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 1) return data
  const rawCutoff = data.settings?.dayCutoffHour
  const cutoff =
    Number.isInteger(rawCutoff) && rawCutoff >= 0 && rawCutoff <= 23
      ? rawCutoff
      : DEFAULT_DAY_CUTOFF_HOUR
  const habits = Array.isArray(data.habits)
    ? data.habits.map((habit) => {
        if (
          typeof habit !== 'object' ||
          habit === null ||
          !Number.isInteger(habit.createdAt)
        ) {
          return habit
        }
        return {
          ...habit,
          scheduleHistory: habit.scheduleHistory ?? [
            {
              schedule: habit.schedule,
              fromDay: dayKeyFromTimestamp(habit.createdAt, cutoff),
            },
          ],
          archivedAt: habit.archivedAt ?? (habit.archived ? now : null),
        }
      })
    : data.habits
  return { ...data, schemaVersion: 2, habits }
}

// v2 → v3 (T3.2): the world gets its seed, and completions start
// carrying their drops. Existing completions get an EMPTY drops list —
// Kimia's decision 2026-07-19: drops start fresh from this update; old
// history never showers retroactive rewards. Anything malformed is
// left untouched for validateData to complain about properly.
function upgradeV2toV3(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 2) return data
  const completions = Array.isArray(data.completions)
    ? data.completions.map((completion) =>
        typeof completion === 'object' && completion !== null
          ? { drops: [], ...completion }
          : completion,
      )
    : data.completions
  return {
    ...data,
    schemaVersion: 3,
    completions,
    worldSeed: data.worldSeed ?? newWorldSeed(),
  }
}

// v3 → v4 (T3.3): the envelope gains the flora decisions map — what
// happened to each flora find (gathered / left / composted). A v3 save
// predates deciding, so every find it holds is still pending: an empty
// map says exactly that.
function upgradeV3toV4(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 3) return data
  return {
    ...data,
    schemaVersion: 4,
    floraDecisions: data.floraDecisions ?? {},
  }
}

// v4 → v5 (T4.2): the envelope gains the bookcase layout — where each
// publication sits on the constant bookshelf and which way it faces
// (game/bookcase.js). A v4 save predates arranging, so every book it
// holds still stands in its default slot, spine out: an empty map says
// exactly that.
function upgradeV4toV5(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 4) return data
  return {
    ...data,
    schemaVersion: 5,
    bookcaseLayout: data.bookcaseLayout ?? {},
  }
}

// v5 → v6 (T4.3): the envelope gains the abode layout — where each
// gathered flora stands on the Abode's open ground (game/abode.js). A
// v5 save predates arranging, so every flora it holds still stands in
// its default spot: an empty map says exactly that.
function upgradeV5toV6(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 5) return data
  return {
    ...data,
    schemaVersion: 6,
    abodeLayout: data.abodeLayout ?? {},
  }
}

// v6 → v7 (T4.3b): the envelope gains the purchases list — the market
// objects Kimia owns, one entry per instance, its price frozen at buy
// time (game/market.js). A v6 save predates the Market, so it owns
// nothing yet: an empty list says exactly that.
function upgradeV6toV7(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 6) return data
  return {
    ...data,
    schemaVersion: 7,
    purchases: data.purchases ?? [],
  }
}

// v7 → v8 (T4.4): drops can now include FRIENDS — { kind: 'friend',
// category, individual } stored on completions (game/friends.js). No
// field moves and nothing is renumbered: the bump exists so a backup
// that contains friends is never loaded by an older app that couldn't
// validate them. A v7 save simply has no friends yet.
function upgradeV7toV8(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 7) return data
  return { ...data, schemaVersion: 8 }
}

// v8 → v9 (T6.4a): settings gain lastExportedOn — the Habitat day a
// backup was last exported, which is the only thing that can tell us
// how stale the safety copy is. A v8 save has never recorded one, and
// null is honest about that: it reads as "no backup yet", which for a
// save that predates the feature is exactly right.
function upgradeV8toV9(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 8) return data
  const settings =
    typeof data.settings === 'object' && data.settings !== null
      ? { lastExportedOn: null, ...data.settings }
      : data.settings
  return { ...data, schemaVersion: 9, settings }
}

// v9 → v10 (T6.6): completions may now carry `pastGame: true` — a mark
// left over from a game Kimia has started over from (game/newgame.js).
// No field moves and nothing is renumbered: the bump exists so a
// backup in which some marks are meant NOT to count is never loaded by
// an older app that would count them all. A v9 save has never been
// started over, so every mark it holds counts — which is exactly what
// carrying no stamp already means.
function upgradeV9toV10(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 9) return data
  return { ...data, schemaVersion: 10 }
}

// v10 -> v11 (T6.13): settings gain `language` — which language the
// interface speaks. Every save that predates the switch was written by
// an English-only Habitat, so English is not a default standing in for
// an unknown; it is the honest answer.
function upgradeV10toV11(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 10) return data
  const settings =
    typeof data.settings === 'object' && data.settings !== null
      ? { language: DEFAULT_LANGUAGE, ...data.settings }
      : data.settings
  return { ...data, schemaVersion: 11, settings }
}

// v11 -> v12 (T5.4): settings gain `abodeSky` — which of the four nebula
// skies the Abode wears (game/abode.js's ABODE_SKIES). A save written
// before the choice existed has never made one, and the default is not a
// guess standing in for an unknown: every abode before today looked the
// same, and the first sky is the one they all become.
function upgradeV11toV12(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 11) return data
  const settings =
    typeof data.settings === 'object' && data.settings !== null
      ? { abodeSky: DEFAULT_ABODE_SKY, ...data.settings }
      : data.settings
  return { ...data, schemaVersion: 12, settings }
}

// v12 -> v13 (T6.15): settings gain `weekShape` — which day the week
// starts on ('mon', 'sun' or 'sat'). Every save before the choice
// existed was judged in Monday weeks, so 'mon' is the honest answer, not
// a guess — and nothing in the record changes.
function upgradeV12toV13(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 12) return data
  const settings =
    typeof data.settings === 'object' && data.settings !== null
      ? { weekShape: DEFAULT_WEEK_SHAPE, ...data.settings }
      : data.settings
  return { ...data, schemaVersion: 13, settings }
}

// v13 -> v14 (T5.6): books can be donated. Nobody could before, so the
// list starts empty.
function upgradeV13toV14(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 13) return data
  return {
    ...data,
    schemaVersion: 14,
    donatedBooks: data.donatedBooks ?? [],
  }
}

// v14 -> v15 (T5.7): a book with no place in `bookcaseLayout` now means
// "waiting to be kept". Every book already received was on the shelf, so
// each is given its place there, snapped snug.
function upgradeV14toV15(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 14) return data
  const next = { ...data, schemaVersion: 15 }
  // Anything malformed is left for validateData to complain about.
  if (
    !Array.isArray(data.completions) ||
    !data.completions.every((c) => Array.isArray(c?.drops)) ||
    typeof data.bookcaseLayout !== 'object' ||
    data.bookcaseLayout === null ||
    Array.isArray(data.bookcaseLayout) ||
    !Array.isArray(data.donatedBooks)
  ) {
    return next
  }
  return {
    ...next,
    bookcaseLayout: settleShelf(
      data.bookcaseLayout,
      gameCompletions(data.completions),
      data.donatedBooks,
    ),
  }
}

// v15 -> v16 (T5.7): the bookshelf grows row by row, so a place holds its
// row rather than a height on three fixed planks. Empty rows close up.
function upgradeV15toV16(data) {
  if (typeof data !== 'object' || data === null) return data
  if (data.schemaVersion !== 15) return data
  const next = { ...data, schemaVersion: 16 }
  const places = Object.entries(data.bookcaseLayout ?? {})
  // Anything malformed is left for validateData to complain about.
  if (!places.every(([, place]) => typeof place === 'object' && place)) {
    return next
  }
  return {
    ...next,
    bookcaseLayout: compactRows(
      Object.fromEntries(
        places.map(([id, { y, ...place }]) => [
          id,
          { ...place, row: place.row ?? rowFromHeight(y) },
        ]),
      ),
    ),
  }
}

// Older saves and backups predate completions, settings and (from
// T1.4) checkedInThrough; filling ONLY those gaps with defaults lets
// old data load cleanly. Nothing present is ever touched, and
// schemaVersion/habits are deliberately not defaulted — a file
// without them isn't a Habitat backup at all.
function withDefaults(data) {
  if (typeof data !== 'object' || data === null) return data
  return {
    ...data,
    completions: data.completions === undefined ? [] : data.completions,
    settings:
      data.settings === undefined
        ? {
            dayCutoffHour: DEFAULT_DAY_CUTOFF_HOUR,
            fieldNotesShownOn: null,
            startupShownOn: null,
            lastExportedOn: null,
            language: DEFAULT_LANGUAGE,
            abodeSky: DEFAULT_ABODE_SKY,
            weekShape: DEFAULT_WEEK_SHAPE,
          }
        : typeof data.settings === 'object' && data.settings !== null
          ? {
              fieldNotesShownOn: null,
              startupShownOn: null,
              lastExportedOn: null,
              language: DEFAULT_LANGUAGE,
              abodeSky: DEFAULT_ABODE_SKY,
              weekShape: DEFAULT_WEEK_SHAPE,
              ...data.settings,
            }
          : data.settings,
    checkedInThrough:
      data.checkedInThrough === undefined ? null : data.checkedInThrough,
  }
}

// A refused backup. The message is the deck's English words, so anything
// that just prints `problem.message` still reads sensibly; `key` and
// `vars` ride along so the screen can say it in the chosen language
// instead (BackupControls). The file is parsed before the language is
// known, which is why the language is not looked up here.
function backupProblem(key, vars) {
  const problem = new Error(translate(DEFAULT_LANGUAGE, key, vars))
  problem.key = key
  problem.vars = vars
  return problem
}

function validateData(data) {
  if (typeof data !== 'object' || data === null) {
    throw backupProblem('backup.error.notABackup')
  }
  if (data.schemaVersion !== SCHEMA_VERSION) {
    throw backupProblem('backup.error.wrongVersion', {
      found: data.schemaVersion,
      expected: SCHEMA_VERSION,
    })
  }
  if (!Array.isArray(data.habits)) {
    throw backupProblem('backup.error.noHabits')
  }
  data.habits.forEach(validateHabit)
  if (!Array.isArray(data.completions)) {
    throw backupProblem('backup.error.badCompletions')
  }
  data.completions.forEach(validateCompletion)
  if (typeof data.settings !== 'object' || data.settings === null) {
    throw backupProblem('backup.error.badSettings')
  }
  validateCutoffHour(data.settings.dayCutoffHour)
  if (
    data.settings.fieldNotesShownOn !== null &&
    !isValidDayKey(data.settings.fieldNotesShownOn)
  ) {
    throw backupProblem('backup.error.badFieldNotes')
  }
  if (
    data.settings.startupShownOn !== null &&
    !isValidDayKey(data.settings.startupShownOn)
  ) {
    throw backupProblem('backup.error.badStartup')
  }
  if (
    data.settings.lastExportedOn !== null &&
    !isValidDayKey(data.settings.lastExportedOn)
  ) {
    throw backupProblem('backup.error.badBackupDate')
  }
  if (!isLanguage(data.settings.language)) {
    throw backupProblem('backup.error.badLanguage')
  }
  if (!isWeekShape(data.settings.weekShape)) {
    throw backupProblem('backup.error.badWeekShape')
  }
  if (!isAbodeSky(data.settings.abodeSky)) {
    throw backupProblem('backup.error.badSky')
  }
  if (data.checkedInThrough !== null && !isValidDayKey(data.checkedInThrough)) {
    throw backupProblem('backup.error.badCheckin')
  }
  if (typeof data.worldSeed !== 'string' || data.worldSeed === '') {
    throw backupProblem('backup.error.noSeed')
  }
  validateFloraDecisions(data.floraDecisions)
  validateBookcaseLayout(data.bookcaseLayout)
  validateDonatedBooks(data.donatedBooks)
  validateAbodeLayout(data.abodeLayout)
  validatePurchases(data.purchases)
}

export function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) return emptyData()
  const data = upgradeData(withDefaults(JSON.parse(raw)))
  validateData(data)
  return data
}

export function saveData(data) {
  validateData(data)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

// The saved language, for the two safety screens that stand outside the
// app (the width gate and the error message). It only looks: no upgrade,
// no validation, no writing — and any trouble reading reads as English,
// because these screens must never fail.
export function savedLanguage() {
  try {
    const language = JSON.parse(localStorage.getItem(STORAGE_KEY)).settings
      .language
    return isLanguage(language) ? language : DEFAULT_LANGUAGE
  } catch {
    return DEFAULT_LANGUAGE
  }
}

// True when the app holds anything worth warning about before an import
// overwrites it (the import UI in T1.3 must check this and ask first).
export function hasData() {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) return false
  const data = loadData()
  return data.habits.length > 0 || data.completions.length > 0
}

export function clearData() {
  localStorage.removeItem(STORAGE_KEY)
}

// Export: the entire envelope as human-readable JSON — this string is
// what gets saved to a backup file.
//
// It also records TODAY as the last export day, so the app can show how
// stale the safety copy is (T6.4a). Two deliberate details:
//
//   - the marker is stamped AFTER the JSON string is built, so the file
//     carries the PREVIOUS export day, not its own. Re-importing an old
//     backup therefore reports the backup as older than it is — the safe
//     direction to be wrong in, for a number whose whole job is to
//     prompt a fresh backup.
//   - the day key uses the same 3am cutoff as everything else, so a
//     backup taken at 1am counts for the Habitat day that is still
//     running, not the calendar one that just started.
export function exportData(now = Date.now()) {
  const data = loadData()
  const json = JSON.stringify(data, null, 2)
  const today = dayKeyFromTimestamp(now, data.settings.dayCutoffHour)
  if (data.settings.lastExportedOn !== today) {
    saveData({ ...data, settings: { ...data.settings, lastExportedOn: today } })
  }
  return json
}

// Persistent storage (T6.4a). Browsers may evict a site's storage when
// the disk gets tight, and they evict a whole origin at once — which
// for Habitat means every day of history, silently. This asks the
// browser to mark our storage durable so routine eviction skips us.
//
// Chrome and Edge answer silently from their own engagement heuristics
// (bookmarked, installed, visited often); Firefox asks the user. Safari
// is the one this cannot fix: WebKit clears script-writable storage
// after seven days without a visit, and a persistence grant is not
// known to exempt a site from that. Exporting a real file is the only
// answer there — which is why the backup-age line exists too.
//
// Every path is guarded: an old browser, a non-secure context or a
// browser that simply refuses must never break the app. `null` means
// "the browser wouldn't say", distinct from a definite false.
export async function isStoragePersisted() {
  if (!navigator.storage?.persisted) return null
  try {
    return await navigator.storage.persisted()
  } catch {
    return null
  }
}

export async function requestPersistentStorage() {
  if (!navigator.storage?.persist) return null
  try {
    if (await navigator.storage.persisted()) return true
    return await navigator.storage.persist()
  } catch {
    return null
  }
}

// Import: validate the backup FULLY before anything is overwritten —
// a corrupt or wrong file must never destroy existing data. On success
// the app's state becomes exactly the file's contents (replace, not
// merge — Kimia's decision, 2026-07-12).
export function importData(jsonString) {
  let data
  try {
    data = JSON.parse(jsonString)
  } catch {
    throw backupProblem('backup.error.notJson')
  }
  data = upgradeData(withDefaults(data))
  validateData(data)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  return data
}

// ── THE DEFAULT VIEW ─────────────────────────────────────────────────
//
// A SECOND key, and the only thing Habitat keeps outside the versioned
// envelope above (T6.23e, 2026-08-21; the tier itself was decided
// 2026-08-12 for the charm lens and inherited whole when that task was
// absorbed into this one).
//
//   { charms: [1, 4], muted: ['habit-id', …] }
//
// It describes a BROWSER, not a record — which charms this screen likes
// to open on, and which tiles it likes kept out of its eyeline. So it is
// never written into a backup file, never restored by an import, and
// never carried to another device if Habitat ever reaches a phone. Both
// new-game doors clear it.
//
// The saved ORDER is deliberately NOT here (Kimia's call 2026-08-21).
// The order already lives inside the envelope as the habits array and so
// rides along in backups like the rest of the record; a restored backup
// therefore brings your arrangement back, but not your charms and
// mutings, which belong to the machine they were chosen on.
//
// A missing or junk value reads as "no default", never as a crash —
// nothing here is worth losing a launch over. Every read is wrapped, and
// anything unrecognisable is quietly thrown away rather than repaired.
const DEFAULT_VIEW_KEY = 'habitat-default-view'

export function emptyDefaultView() {
  return { charms: [], muted: [] }
}

// A charm is one of the six, as a whole number. Anything else — a
// string, a seventh charm, a duplicate — is dropped.
function cleanCharms(value) {
  if (!Array.isArray(value)) return []
  const kept = []
  for (const charm of value) {
    if (!Number.isInteger(charm) || charm < 1 || charm > SYMBOL_COUNT) continue
    if (!kept.includes(charm)) kept.push(charm)
  }
  return kept
}

// Habit ids are strings. Whether they still point at a habit is not
// asked here — that is game/lenses.js's `forgetMissing`, which needs the
// habit list this module deliberately knows nothing about.
function cleanIds(value) {
  if (!Array.isArray(value)) return []
  const kept = []
  for (const id of value) {
    if (typeof id !== 'string' || id === '') continue
    if (!kept.includes(id)) kept.push(id)
  }
  return kept
}

export function loadDefaultView() {
  try {
    const raw = localStorage.getItem(DEFAULT_VIEW_KEY)
    if (raw === null) return emptyDefaultView()
    const parsed = JSON.parse(raw)
    if (parsed === null || typeof parsed !== 'object') return emptyDefaultView()
    return { charms: cleanCharms(parsed.charms), muted: cleanIds(parsed.muted) }
  } catch {
    return emptyDefaultView()
  }
}

export function saveDefaultView(view) {
  const clean = {
    charms: cleanCharms(view?.charms),
    muted: cleanIds(view?.muted),
  }
  localStorage.setItem(DEFAULT_VIEW_KEY, JSON.stringify(clean))
  return clean
}

export function clearDefaultView() {
  localStorage.removeItem(DEFAULT_VIEW_KEY)
}
