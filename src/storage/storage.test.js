import { beforeEach, describe, expect, it } from 'vitest'
import { createHabit } from '../game/habits.js'
import { ABODE_SKIES, DEFAULT_ABODE_SKY } from '../game/abode.js'
import {
  clearData,
  clearDefaultView,
  emptyData,
  emptyDefaultView,
  exportData,
  hasData,
  importData,
  loadData,
  loadDefaultView,
  requestPersistentStorage,
  isStoragePersisted,
  SCHEMA_VERSION,
  saveData,
  saveDefaultView,
} from './storage.js'

const habit = (id, name) =>
  createHabit(
    { name, symbol: 1, difficulty: 'medium', schedule: { type: 'whenever' } },
    1000,
    id,
  )

beforeEach(() => {
  localStorage.clear()
})

describe('persistence (the "survives a reload" guarantee)', () => {
  it('starts empty on a fresh browser', () => {
    // emptyData() mints a fresh world seed every call (T3.2), so the
    // comparison adopts the seed of the data under test.
    const data = loadData()
    expect(data).toEqual({ ...emptyData(), worldSeed: data.worldSeed })
    expect(typeof data.worldSeed).toBe('string')
    expect(data.worldSeed).not.toBe('')
    expect(hasData()).toBe(false)
  })

  it('loads back exactly what was saved — loadData reads storage fresh, like a reload', () => {
    const data = {
      ...emptyData(),
      habits: [habit('a', 'Read'), habit('b', 'Walk')],
    }
    saveData(data)
    // loadData() re-reads from localStorage with no in-memory cache, so
    // this is precisely what happens after closing and reopening the page.
    expect(loadData()).toEqual(data)
    expect(hasData()).toBe(true)
  })

  it('refuses to save invalid data', () => {
    expect(() =>
      saveData({ schemaVersion: 1, habits: [{ bad: true }] }),
    ).toThrow()
    expect(() => saveData({ habits: [] })).toThrow(/version/)
    expect(localStorage.getItem('habitat-data')).toBe(null) // nothing landed
  })

  it('clearData wipes everything', () => {
    saveData({ ...emptyData(), habits: [habit('a', 'Read')] })
    clearData()
    expect(localStorage.getItem('habitat-data')).toBe(null)
    expect(hasData()).toBe(false)
  })
})

describe('backup round trip (export → wipe → import)', () => {
  it('restores identical data', () => {
    const data = {
      ...emptyData(),
      habits: [
        habit('a', 'Read'),
        habit('b', 'Walk'),
        { ...habit('c', 'Old habit'), archived: true, archivedAt: 2000 },
      ],
    }
    saveData(data)

    const backup = exportData()
    clearData()
    expect(localStorage.getItem('habitat-data')).toBe(null) // truly gone

    const restored = importData(backup)
    expect(restored).toEqual(data)
    expect(loadData()).toEqual(data) // and persisted, not just returned
  })

  it('export is human-readable JSON', () => {
    saveData({ ...emptyData(), habits: [habit('a', 'Read')] })
    const backup = exportData()
    expect(JSON.parse(backup).habits[0].name).toBe('Read')
    expect(backup).toContain('\n') // pretty-printed, not one long line
  })

  it('rejects a non-JSON file and keeps existing data intact', () => {
    const data = { ...emptyData(), habits: [habit('a', 'Read')] }
    saveData(data)
    expect(() => importData('not json at all')).toThrow(/not JSON/)
    expect(loadData()).toEqual(data)
  })

  it('rejects a JSON file that is not a Habitat backup, keeping data intact', () => {
    const data = { ...emptyData(), habits: [habit('a', 'Read')] }
    saveData(data)
    expect(() => importData('{"some":"other file"}')).toThrow()
    expect(() =>
      importData('{"schemaVersion":1,"habits":[{"broken":1}]}'),
    ).toThrow()
    expect(() => importData('{"schemaVersion":99,"habits":[]}')).toThrow(
      /version 99/,
    )
    expect(loadData()).toEqual(data)
  })

  it('replaces existing data entirely on successful import (no merging)', () => {
    saveData({ ...emptyData(), habits: [habit('old', 'Old')] })
    importData(
      JSON.stringify({ ...emptyData(), habits: [habit('new', 'New')] }),
    )
    expect(loadData().habits.map((h) => h.id)).toEqual(['new'])
  })
})

describe('completions and settings in storage (added in T1.2)', () => {
  const completion = (id, dayKey) => ({
    id,
    habitId: 'a',
    recordedAt: 2000,
    dayKey,
    drops: [],
  })

  it('completions survive a save → reload round trip, day attribution intact', () => {
    const data = {
      ...emptyData(),
      habits: [habit('a', 'Read')],
      completions: [
        completion('c1', '2026-07-12'),
        completion('c2', '2026-07-13'),
      ],
    }
    saveData(data)
    expect(loadData()).toEqual(data)
    expect(loadData().completions[0].dayKey).toBe('2026-07-12')
  })

  it('the day-cutoff setting persists', () => {
    expect(loadData().settings.dayCutoffHour).toBe(3) // the default
    saveData({
      ...emptyData(),
      settings: { ...emptyData().settings, dayCutoffHour: 5 },
    })
    expect(loadData().settings.dayCutoffHour).toBe(5)
  })

  it('hasData is true when there are completions, even with no habits', () => {
    saveData({ ...emptyData(), completions: [completion('c1', '2026-07-12')] })
    expect(hasData()).toBe(true)
  })

  it('a T1.1-era backup (no completions/settings) still imports, gaining defaults', () => {
    const oldBackup = JSON.stringify({
      schemaVersion: 1,
      habits: [habit('a', 'Read')],
    })
    const restored = importData(oldBackup)
    expect(restored.habits).toHaveLength(1)
    expect(restored.completions).toEqual([])
    expect(restored.settings.dayCutoffHour).toBe(3)
    expect(loadData()).toEqual(restored)
  })

  it('the check-in marker persists and defaults to null (added in T1.4)', () => {
    expect(loadData().checkedInThrough).toBe(null) // fresh browser
    saveData({ ...emptyData(), checkedInThrough: '2026-07-13' })
    expect(loadData().checkedInThrough).toBe('2026-07-13')

    // Backups from before T1.4 have no marker; they gain the default.
    const oldBackup = JSON.stringify({ schemaVersion: 1, habits: [] })
    expect(importData(oldBackup).checkedInThrough).toBe(null)

    // A broken marker is refused like any other corruption.
    expect(() =>
      importData(
        JSON.stringify({ ...emptyData(), checkedInThrough: 'someday' }),
      ),
    ).toThrow(/check-in/)
  })

  it('rejects backups with broken completions or settings, keeping data intact', () => {
    const data = { ...emptyData(), habits: [habit('a', 'Read')] }
    saveData(data)
    expect(() =>
      importData(
        JSON.stringify({ ...emptyData(), completions: [{ nonsense: 1 }] }),
      ),
    ).toThrow()
    expect(() =>
      importData(
        JSON.stringify({ ...emptyData(), settings: { dayCutoffHour: 99 } }),
      ),
    ).toThrow()
    expect(loadData()).toEqual(data)
  })
})

describe('the v1 → v2 upgrade (T2.3)', () => {
  it('a v1 save gains schedule history, archive stamps and the field-notes marker', () => {
    // A hand-written v1 record, exactly as T1-era Habitat stored it —
    // no scheduleHistory, no archivedAt, no fieldNotesShownOn.
    const v1habit = {
      id: 'a',
      name: 'Read',
      description: '',
      symbol: 1,
      difficulty: 'medium',
      schedule: { type: 'daily' },
      archived: false,
      createdAt: 1000,
    }
    const v1archived = { ...v1habit, id: 'b', name: 'Old', archived: true }
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({
        schemaVersion: 1,
        habits: [v1habit, v1archived],
        completions: [],
        settings: { dayCutoffHour: 3 },
        checkedInThrough: null,
      }),
    )

    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION) // the chain runs v1 → … → now
    expect(data.settings.fieldNotesShownOn).toBe(null)
    expect(data.floraDecisions).toEqual({})
    expect(data.bookcaseLayout).toEqual({})
    expect(data.abodeLayout).toEqual({})
    expect(typeof data.worldSeed).toBe('string')
    const [a, b] = data.habits
    // History reads as the current schedule from birth — past edits
    // were never recorded, so this is all a v1 save can honestly say.
    expect(a.scheduleHistory).toHaveLength(1)
    expect(a.scheduleHistory[0].schedule).toEqual({ type: 'daily' })
    expect(a.archivedAt).toBe(null)
    // The v1 archive's moment is unknown; the upgrade moment stands in.
    expect(typeof b.archivedAt).toBe('number')
    // And the upgraded shape passes full validation on the next save.
    saveData(data)
    expect(loadData()).toEqual(data)
  })

  it('a v1 backup file imports the same way', () => {
    const backup = JSON.stringify({
      schemaVersion: 1,
      habits: [
        {
          id: 'a',
          name: 'Read',
          description: '',
          symbol: 1,
          difficulty: 'medium',
          schedule: { type: 'nPerWeek', n: 3 },
          archived: false,
          createdAt: 1000,
        },
      ],
    })
    const restored = importData(backup)
    expect(restored.schemaVersion).toBe(SCHEMA_VERSION)
    expect(restored.habits[0].scheduleHistory[0].schedule).toEqual({
      type: 'nPerWeek',
      n: 3,
    })
    expect(restored.settings.fieldNotesShownOn).toBe(null)
  })
})

describe('the v2 → v3 upgrade (T3.2)', () => {
  it('a v2 save gains a world seed, and old completions get EMPTY drops — start fresh, no retroactive rewards', () => {
    // A hand-written v2 record, exactly as T2/T3.1-era Habitat stored
    // it — completions without drops, no worldSeed anywhere.
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({
        schemaVersion: 2,
        habits: [habit('a', 'Read')],
        completions: [
          { id: 'c1', habitId: 'a', recordedAt: 2000, dayKey: '2026-07-12' },
        ],
        settings: { dayCutoffHour: 3, fieldNotesShownOn: null },
        checkedInThrough: null,
      }),
    )

    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION)
    expect(typeof data.worldSeed).toBe('string')
    expect(data.worldSeed).not.toBe('')
    // Kimia's decision 2026-07-19: pre-update history rolls nothing.
    expect(data.completions[0].drops).toEqual([])
    // And the upgraded shape passes full validation on the next save.
    saveData(data)
    expect(loadData()).toEqual(data)
  })

  it('a backup carries its world seed — an import restores the same luck', () => {
    saveData({ ...emptyData(), worldSeed: 'the-original-seed' })
    const backup = exportData()
    clearData()
    expect(importData(backup).worldSeed).toBe('the-original-seed')
  })

  it('drops stored on completions survive the save → reload round trip', () => {
    const data = {
      ...emptyData(),
      habits: [habit('a', 'Read')],
      completions: [
        {
          id: 'c1',
          habitId: 'a',
          recordedAt: 2000,
          dayKey: '2026-07-12',
          drops: [
            { kind: 'flora' },
            { kind: 'reading', readingType: 'novel' },
            { kind: 'fungi', amount: 2 },
          ],
        },
      ],
    }
    saveData(data)
    expect(loadData()).toEqual(data)
  })

  it('rejects a missing world seed or broken drops, like any corruption', () => {
    expect(() => saveData({ ...emptyData(), worldSeed: '' })).toThrow(
      /world seed/,
    )
    expect(() =>
      importData(
        JSON.stringify({
          ...emptyData(),
          completions: [
            {
              id: 'c1',
              habitId: 'a',
              recordedAt: 2000,
              dayKey: '2026-07-12',
              drops: [{ kind: 'gold' }],
            },
          ],
        }),
      ),
    ).toThrow(/drop kind/)
  })
})

describe('the v3 → v4 upgrade (T3.3)', () => {
  it('a v3 save gains an empty flora decisions map — every old find still pending', () => {
    // A hand-written v3 record, exactly as T3.2-era Habitat stored it —
    // no floraDecisions anywhere.
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({
        schemaVersion: 3,
        habits: [habit('a', 'Read')],
        completions: [
          {
            id: 'c1',
            habitId: 'a',
            recordedAt: 2000,
            dayKey: '2026-07-12',
            drops: [{ kind: 'flora' }],
          },
        ],
        settings: { dayCutoffHour: 3, fieldNotesShownOn: null },
        checkedInThrough: null,
        worldSeed: 'seed',
      }),
    )

    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION)
    expect(data.floraDecisions).toEqual({})
    // And the upgraded shape passes full validation on the next save.
    saveData(data)
    expect(loadData()).toEqual(data)
  })

  it('flora decisions survive the save → reload and backup round trips', () => {
    const data = {
      ...emptyData(),
      habits: [habit('a', 'Read')],
      completions: [
        {
          id: 'c1',
          habitId: 'a',
          recordedAt: 2000,
          dayKey: '2026-07-12',
          drops: [{ kind: 'flora' }],
        },
      ],
      floraDecisions: { c1: 'gathered' },
    }
    saveData(data)
    expect(loadData()).toEqual(data)

    const backup = exportData()
    clearData()
    expect(importData(backup).floraDecisions).toEqual({ c1: 'gathered' })
  })

  it('rejects broken flora decisions, like any corruption', () => {
    expect(() =>
      saveData({ ...emptyData(), floraDecisions: { c1: 'eaten' } }),
    ).toThrow(/flora decision/)
    expect(() =>
      importData(JSON.stringify({ ...emptyData(), floraDecisions: [] })),
    ).toThrow(/map/)
  })
})

describe('the v4 → v5 upgrade (T4.2)', () => {
  it('a v4 save gains a bookcase layout — the book it holds standing on a shelf', () => {
    // A hand-written v4 record, exactly as T3.3–T4.1-era Habitat stored
    // it — floraDecisions present, no bookcaseLayout anywhere.
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({
        schemaVersion: 4,
        habits: [habit('a', 'Read')],
        completions: [
          {
            id: 'c1',
            habitId: 'a',
            recordedAt: 2000,
            dayKey: '2026-07-12',
            drops: [{ kind: 'reading', readingType: 'magazine' }],
          },
        ],
        settings: { dayCutoffHour: 3, fieldNotesShownOn: null },
        checkedInThrough: null,
        worldSeed: 'seed',
        floraDecisions: {},
      }),
    )

    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION)
    expect(Object.values(data.bookcaseLayout)).toEqual([
      { x: expect.any(Number), row: 0, facing: 'spine' },
    ])
    // And the upgraded shape passes full validation on the next save.
    saveData(data)
    expect(loadData()).toEqual(data)
  })

  it('the bookcase layout survives the save → reload and backup round trips', () => {
    const data = {
      ...emptyData(),
      habits: [habit('a', 'Read')],
      completions: [
        {
          id: 'c1',
          habitId: 'a',
          recordedAt: 2000,
          dayKey: '2026-07-12',
          drops: [{ kind: 'reading', readingType: 'novel' }],
        },
      ],
      bookcaseLayout: { 'c1:0': { x: 0.25, row: 0, facing: 'front' } },
    }
    saveData(data)
    expect(loadData()).toEqual(data)

    const backup = exportData()
    clearData()
    expect(importData(backup).bookcaseLayout).toEqual({
      'c1:0': { x: 0.25, row: 0, facing: 'front' },
    })
  })

  it('rejects a broken bookcase layout, like any corruption', () => {
    expect(() =>
      saveData({
        ...emptyData(),
        bookcaseLayout: { 'c1:0': { x: 2, row: 0, facing: 'spine' } },
      }),
    ).toThrow(/between 0 and 1/)
    expect(() =>
      importData(JSON.stringify({ ...emptyData(), bookcaseLayout: [] })),
    ).toThrow(/map/)
  })
})

describe('the v5 → v6 upgrade (T4.3)', () => {
  it('a v5 save gains an empty abode layout — every gathered flora still in its default spot', () => {
    // A hand-written v5 record, exactly as T4.2-era Habitat stored it —
    // bookcaseLayout present, no abodeLayout anywhere.
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({
        schemaVersion: 5,
        habits: [habit('a', 'Read')],
        completions: [
          {
            id: 'c1',
            habitId: 'a',
            recordedAt: 2000,
            dayKey: '2026-07-12',
            drops: [{ kind: 'flora' }],
          },
        ],
        settings: { dayCutoffHour: 3, fieldNotesShownOn: null },
        checkedInThrough: null,
        worldSeed: 'seed',
        floraDecisions: { c1: 'gathered' },
        bookcaseLayout: {},
      }),
    )

    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION)
    expect(data.abodeLayout).toEqual({})
    // And the upgraded shape passes full validation on the next save.
    saveData(data)
    expect(loadData()).toEqual(data)
  })

  it('the abode layout survives the save → reload and backup round trips', () => {
    const data = {
      ...emptyData(),
      habits: [habit('a', 'Read')],
      completions: [
        {
          id: 'c1',
          habitId: 'a',
          recordedAt: 2000,
          dayKey: '2026-07-12',
          drops: [{ kind: 'flora' }],
        },
      ],
      floraDecisions: { c1: 'gathered' },
      abodeLayout: { c1: { x: 0.25, y: 0.8 } },
    }
    saveData(data)
    expect(loadData()).toEqual(data)

    const backup = exportData()
    clearData()
    expect(importData(backup).abodeLayout).toEqual({
      c1: { x: 0.25, y: 0.8 },
    })
  })

  it('rejects a broken abode layout, like any corruption', () => {
    expect(() =>
      saveData({
        ...emptyData(),
        abodeLayout: { c1: { x: 2, y: 0.5 } },
      }),
    ).toThrow(/between 0 and 1/)
    expect(() =>
      importData(JSON.stringify({ ...emptyData(), abodeLayout: [] })),
    ).toThrow(/map/)
  })
})

describe('the v6 → v7 upgrade (T4.3b)', () => {
  it('a v6 save gains an empty purchases list — nothing owned at the Market yet', () => {
    // A hand-written v6 record, exactly as T4.3-era Habitat stored it —
    // abodeLayout present, no purchases anywhere.
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({
        schemaVersion: 6,
        habits: [habit('a', 'Read')],
        completions: [
          {
            id: 'c1',
            habitId: 'a',
            recordedAt: 2000,
            dayKey: '2026-07-12',
            drops: [{ kind: 'fungi', amount: 3 }],
          },
        ],
        settings: { dayCutoffHour: 3, fieldNotesShownOn: null },
        checkedInThrough: null,
        worldSeed: 'seed',
        floraDecisions: {},
        bookcaseLayout: {},
        abodeLayout: {},
      }),
    )

    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION)
    expect(data.purchases).toEqual([])
    // And the upgraded shape passes full validation on the next save.
    saveData(data)
    expect(loadData()).toEqual(data)
  })

  it('purchases survive the save → reload and backup round trips', () => {
    const data = {
      ...emptyData(),
      habits: [habit('a', 'Read')],
      purchases: [
        { id: 'p1', objectKey: '0:1', price: 12, boughtAt: 5000 },
        { id: 'p2', objectKey: '0:1', price: 12, boughtAt: 6000 },
      ],
    }
    saveData(data)
    expect(loadData()).toEqual(data)

    const backup = exportData()
    clearData()
    expect(importData(backup).purchases).toEqual(data.purchases)
  })

  it('rejects broken purchases, like any corruption', () => {
    expect(() =>
      saveData({
        ...emptyData(),
        purchases: [{ id: 'p1', objectKey: '0:1', price: -12, boughtAt: 5 }],
      }),
    ).toThrow(/positive whole/)
    expect(() =>
      importData(JSON.stringify({ ...emptyData(), purchases: {} })),
    ).toThrow(/list/)
  })
})

describe('the v7 → v8 upgrade (T4.4)', () => {
  it('a v7 save loads unchanged — the bump only gates the friend drop kind', () => {
    // A hand-written v7 record, exactly as T4.3b-era Habitat stored it.
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({
        schemaVersion: 7,
        habits: [habit('a', 'Read')],
        completions: [
          {
            id: 'c1',
            habitId: 'a',
            recordedAt: 2000,
            dayKey: '2026-07-12',
            drops: [{ kind: 'reading', readingType: 'magazine' }],
          },
        ],
        settings: { dayCutoffHour: 3, fieldNotesShownOn: null },
        checkedInThrough: null,
        worldSeed: 'seed',
        floraDecisions: {},
        bookcaseLayout: {},
        abodeLayout: {},
        purchases: [],
      }),
    )

    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION)
    expect(data.completions[0].drops).toEqual([
      { kind: 'reading', readingType: 'magazine' },
    ])
    // And the upgraded shape passes full validation on the next save.
    saveData(data)
    expect(loadData()).toEqual(data)
  })

  it('friend drops on completions survive the save → reload and backup round trips', () => {
    const data = {
      ...emptyData(),
      habits: [habit('a', 'Read')],
      completions: [
        {
          id: 'c1',
          habitId: 'a',
          recordedAt: 2000,
          dayKey: '2026-07-20',
          drops: [{ kind: 'friend', category: 0, individual: 1 }],
        },
      ],
    }
    saveData(data)
    expect(loadData()).toEqual(data)

    const backup = exportData()
    clearData()
    expect(importData(backup).completions).toEqual(data.completions)
  })

  it('rejects a broken friend drop, like any corruption', () => {
    const broken = (drop) => ({
      ...emptyData(),
      habits: [habit('a', 'Read')],
      completions: [
        {
          id: 'c1',
          habitId: 'a',
          recordedAt: 2000,
          dayKey: '2026-07-20',
          drops: [drop],
        },
      ],
    })
    expect(() =>
      saveData(broken({ kind: 'friend', category: 10, individual: 1 })),
    ).toThrow(/category/)
    expect(() =>
      saveData(broken({ kind: 'friend', category: 0, individual: 0 })),
    ).toThrow(/individual/)
  })
})

describe('the v8 → v9 upgrade (T6.4a)', () => {
  it('a v8 save gains a null backup marker — it has never been exported', () => {
    // A hand-written v8 record, exactly as T4.4-era Habitat stored it.
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({
        schemaVersion: 8,
        habits: [habit('a', 'Read')],
        completions: [],
        settings: {
          dayCutoffHour: 3,
          fieldNotesShownOn: null,
          startupShownOn: null,
        },
        checkedInThrough: null,
        worldSeed: 'seed',
        floraDecisions: {},
        bookcaseLayout: {},
        abodeLayout: {},
        purchases: [],
      }),
    )

    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION)
    expect(data.settings.lastExportedOn).toBe(null)
    // Nothing else moved, and the upgraded shape survives a save.
    expect(data.settings.dayCutoffHour).toBe(3)
    saveData(data)
    expect(loadData()).toEqual(data)
  })

  it('keeps a backup marker that is already there', () => {
    const data = {
      ...emptyData(),
      settings: { ...emptyData().settings, lastExportedOn: '2026-08-01' },
    }
    saveData(data)
    expect(loadData().settings.lastExportedOn).toBe('2026-08-01')
  })

  it('rejects a backup marker that is not a real day', () => {
    const withMarker = (marker) => ({
      ...emptyData(),
      settings: { ...emptyData().settings, lastExportedOn: marker },
    })
    expect(() => saveData(withMarker('not-a-day'))).toThrow(/backup-date/)
    expect(() => saveData(withMarker('2026-02-30'))).toThrow(/backup-date/)
    expect(() => saveData(withMarker(1234567890))).toThrow(/backup-date/)
  })
})

describe('exporting stamps the backup day (T6.4a)', () => {
  // 2026-08-06 14:00 local — comfortably inside the Habitat day, so the
  // 3am cutoff cannot make this test ambiguous.
  const afternoon = new Date(2026, 7, 6, 14, 0).getTime()

  it('records the day of the export', () => {
    saveData({ ...emptyData(), habits: [habit('a', 'Read')] })
    expect(loadData().settings.lastExportedOn).toBe(null)

    exportData(afternoon)
    expect(loadData().settings.lastExportedOn).toBe('2026-08-06')
  })

  it('uses the 3am cutoff, so a 1am export belongs to the day still running', () => {
    saveData({ ...emptyData(), habits: [habit('a', 'Read')] })
    exportData(new Date(2026, 7, 7, 1, 0).getTime())
    expect(loadData().settings.lastExportedOn).toBe('2026-08-06')
  })

  it('the exported FILE carries the previous marker, not its own export', () => {
    // Deliberate: the marker is stamped after the string is built, so a
    // restored backup reports itself as older than it is. Erring toward
    // "back up again" is the safe direction for this particular number.
    saveData({ ...emptyData(), habits: [habit('a', 'Read')] })
    const backup = exportData(afternoon)
    expect(JSON.parse(backup).settings.lastExportedOn).toBe(null)
    expect(loadData().settings.lastExportedOn).toBe('2026-08-06')
  })

  it('exports the same data it always did, marker aside', () => {
    const data = { ...emptyData(), habits: [habit('a', 'Read')] }
    saveData(data)
    const restored = importData(exportData(afternoon))
    expect(restored.habits).toEqual(data.habits)
    expect(restored.worldSeed).toBe(data.worldSeed)
  })
})

describe('asking the browser to keep our storage (T6.4a)', () => {
  const withStorageApi = async (api, run) => {
    const original = Object.getOwnPropertyDescriptor(navigator, 'storage')
    Object.defineProperty(navigator, 'storage', {
      value: api,
      configurable: true,
    })
    try {
      await run()
    } finally {
      if (original) Object.defineProperty(navigator, 'storage', original)
      else delete navigator.storage
    }
  }

  it('says "unknown" rather than throwing when the browser lacks the API', async () => {
    await withStorageApi(undefined, async () => {
      expect(await isStoragePersisted()).toBe(null)
      expect(await requestPersistentStorage()).toBe(null)
    })
  })

  it('asks for persistence when storage is not yet persisted', async () => {
    let asked = false
    await withStorageApi(
      {
        persisted: async () => false,
        persist: async () => {
          asked = true
          return true
        },
      },
      async () => {
        expect(await requestPersistentStorage()).toBe(true)
        expect(asked).toBe(true)
      },
    )
  })

  it('does not ask again when storage is already persisted', async () => {
    let asked = false
    await withStorageApi(
      {
        persisted: async () => true,
        persist: async () => {
          asked = true
          return true
        },
      },
      async () => {
        expect(await requestPersistentStorage()).toBe(true)
        expect(asked).toBe(false)
      },
    )
  })

  it('reports a refusal as false, not as an error', async () => {
    await withStorageApi(
      { persisted: async () => false, persist: async () => false },
      async () => {
        expect(await requestPersistentStorage()).toBe(false)
      },
    )
  })

  it('swallows a browser that throws — durability is never worth a crash', async () => {
    await withStorageApi(
      {
        persisted: async () => {
          throw new Error('refused')
        },
        persist: async () => {
          throw new Error('refused')
        },
      },
      async () => {
        expect(await isStoragePersisted()).toBe(null)
        expect(await requestPersistentStorage()).toBe(null)
      },
    )
  })
})

describe('the v9 → v10 upgrade (T6.6)', () => {
  it('a v9 save loads unchanged — the bump only gates the past-game stamp', () => {
    // A hand-written v9 record, exactly as T6.4a-era Habitat stored it.
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({
        schemaVersion: 9,
        habits: [habit('a', 'Read')],
        completions: [
          {
            id: 'c1',
            habitId: 'a',
            recordedAt: 2000,
            dayKey: '2026-08-10',
            drops: [{ kind: 'fungi', amount: 2 }],
          },
        ],
        settings: {
          dayCutoffHour: 3,
          fieldNotesShownOn: null,
          startupShownOn: null,
          lastExportedOn: '2026-08-10',
        },
        checkedInThrough: null,
        worldSeed: 'seed',
        floraDecisions: {},
        bookcaseLayout: {},
        abodeLayout: {},
        purchases: [],
      }),
    )

    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION)
    // Carrying no stamp already means "counts", which is right for a
    // save that has never been started over.
    expect(data.completions[0].pastGame).toBeUndefined()
    expect(data.completions[0].drops).toEqual([{ kind: 'fungi', amount: 2 }])
    // And the upgraded shape passes full validation on the next save.
    saveData(data)
    expect(loadData()).toEqual(data)
  })

  it('the past-game stamp survives the save → reload and backup round trips', () => {
    const data = {
      ...emptyData(),
      habits: [habit('a', 'Read')],
      completions: [
        {
          id: 'c1',
          habitId: 'a',
          recordedAt: 2000,
          dayKey: '2026-08-10',
          drops: [],
          pastGame: true,
        },
      ],
    }
    saveData(data)
    expect(loadData()).toEqual(data)

    const backup = exportData()
    clearData()
    expect(importData(backup).completions[0].pastGame).toBe(true)
  })

  it('rejects a broken past-game stamp, like any corruption', () => {
    const withStamp = (pastGame) => ({
      ...emptyData(),
      habits: [habit('a', 'Read')],
      completions: [
        {
          id: 'c1',
          habitId: 'a',
          recordedAt: 2000,
          dayKey: '2026-08-10',
          drops: [],
          pastGame,
        },
      ],
    })
    expect(() => saveData(withStamp('yes'))).toThrow(/pastGame/)
    // false is a shape Habitat never writes, so it is never accepted.
    expect(() => importData(JSON.stringify(withStamp(false)))).toThrow(
      /pastGame/,
    )
  })
})

describe('the v11 → v12 upgrade (T5.4)', () => {
  it('a v11 save loads wearing the first sky — the one every abode had', () => {
    // A hand-written v11 record, exactly as T6.13-era Habitat stored it:
    // no abodeSky field, because the Abode had no sky to choose.
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({
        schemaVersion: 11,
        habits: [habit('a', 'Read')],
        completions: [],
        settings: {
          dayCutoffHour: 3,
          fieldNotesShownOn: null,
          startupShownOn: null,
          lastExportedOn: '2026-08-20',
          language: 'en',
        },
        checkedInThrough: null,
        worldSeed: 'seed',
        floraDecisions: {},
        bookcaseLayout: {},
        abodeLayout: {},
        purchases: [],
      }),
    )

    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION)
    expect(data.settings.abodeSky).toBe(DEFAULT_ABODE_SKY)
    // Nothing else moved.
    expect(data.settings.language).toBe('en')
    expect(data.settings.lastExportedOn).toBe('2026-08-20')
    expect(data.habits).toHaveLength(1)
    // And the upgraded shape passes full validation on the next save.
    expect(() => saveData(data)).not.toThrow()
  })

  it('keeps a sky that is already chosen', () => {
    const chosen = ABODE_SKIES[ABODE_SKIES.length - 1]
    const data = { ...emptyData() }
    data.settings = { ...data.settings, abodeSky: chosen }
    saveData(data)
    expect(loadData().settings.abodeSky).toBe(chosen)
  })

  it('refuses a backup naming a sky the Abode does not have', () => {
    // The failure this prevents is a silent one: an unknown name falls
    // back to the first palette, so the abode would quietly change sky
    // on load and nothing would say why.
    const broken = { ...emptyData() }
    broken.settings = { ...broken.settings, abodeSky: 'chartreuse' }
    expect(() => saveData(broken)).toThrow(/sky/i)
  })
})

describe('the v10 → v11 upgrade (T6.13)', () => {
  it('a v10 save loads as English — the language it was written in', () => {
    // A hand-written v10 record, exactly as T6.6-era Habitat stored it:
    // no language field, because Habitat spoke only one.
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({
        schemaVersion: 10,
        habits: [habit('a', 'Read')],
        completions: [],
        settings: {
          dayCutoffHour: 3,
          fieldNotesShownOn: null,
          startupShownOn: null,
          lastExportedOn: '2026-08-10',
        },
        checkedInThrough: null,
        worldSeed: 'seed',
        floraDecisions: {},
        bookcaseLayout: {},
        abodeLayout: {},
        purchases: [],
      }),
    )

    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION)
    // Not a default standing in for an unknown: every save that predates
    // the switch really was written by an English-only Habitat.
    expect(data.settings.language).toBe('en')
    // Nothing else moved.
    expect(data.settings.lastExportedOn).toBe('2026-08-10')
    expect(data.habits).toHaveLength(1)
    // And the upgraded shape passes full validation on the next save.
    expect(() => saveData(data)).not.toThrow()
  })

  it('keeps a language that is already there', () => {
    const data = { ...emptyData() }
    data.settings = { ...data.settings, language: 'fa' }
    saveData(data)
    expect(loadData().settings.language).toBe('fa')
  })

  it('refuses a backup naming a language Habitat does not speak', () => {
    // The failure this prevents is an app with no words in it: an
    // unknown code would find no block to read from.
    const broken = { ...emptyData() }
    broken.settings = { ...broken.settings, language: 'de' }
    expect(() => saveData(broken)).toThrow(/language/i)
  })

  it('carries the language into a backup and back out again', () => {
    const data = { ...emptyData() }
    data.settings = { ...data.settings, language: 'fa' }
    saveData(data)
    const file = exportData(Date.parse('2026-08-16T12:00:00'))
    clearData()
    expect(importData(file).settings.language).toBe('fa')
  })
})

// The DEFAULT VIEW (T6.23e) — the one thing Habitat keeps outside the
// versioned envelope, because it describes a browser rather than a
// record. The rules it has to keep: it never rides in a backup, an
// import never restores it, and nothing it can be handed may crash a
// launch.
describe('the default view', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('reads as no default when nothing has been saved', () => {
    expect(loadDefaultView()).toEqual(emptyDefaultView())
    expect(emptyDefaultView()).toEqual({ charms: [], muted: [] })
  })

  it('remembers the charms and the mutings it was given', () => {
    saveDefaultView({ charms: [2, 5], muted: ['a', 'b'] })
    expect(loadDefaultView()).toEqual({ charms: [2, 5], muted: ['a', 'b'] })
  })

  it('is cleared outright, not emptied', () => {
    saveDefaultView({ charms: [1], muted: ['a'] })
    clearDefaultView()
    expect(loadDefaultView()).toEqual(emptyDefaultView())
  })

  // A missing or junk value reads as "no default", never as a crash:
  // nothing here is worth losing a launch over.
  it('reads junk as no default rather than throwing', () => {
    for (const junk of ['', 'not json', '[]', 'null', '7', '"a string"']) {
      localStorage.setItem('habitat-default-view', junk)
      expect(() => loadDefaultView()).not.toThrow()
    }
    localStorage.setItem('habitat-default-view', '{"charms":9,"muted":"a"}')
    expect(loadDefaultView()).toEqual(emptyDefaultView())
  })

  it('throws away charms that are not one of the six', () => {
    saveDefaultView({ charms: [0, 1, 6, 7, 2.5, '3', null], muted: [] })
    expect(loadDefaultView().charms).toEqual([1, 6])
  })

  it('throws away ids that are not strings, and duplicates of both', () => {
    saveDefaultView({ charms: [2, 2, 4], muted: ['a', 'a', '', 3, null, 'b'] })
    expect(loadDefaultView()).toEqual({ charms: [2, 4], muted: ['a', 'b'] })
  })

  // The whole point of the second key: the default view describes THIS
  // browser, so it must never leave it inside a backup file, and an
  // import must never overwrite the one the machine already has.
  it('never rides along in a backup file', () => {
    saveData({ ...emptyData(), habits: [habit('h1', 'read')] })
    saveDefaultView({ charms: [3], muted: ['h1'] })
    const backup = exportData()
    // The envelope has no room for either half of a default view, so
    // neither key is anywhere in the file — the habit's own id is, of
    // course, because the habit itself travels.
    expect(JSON.parse(backup).charms).toBeUndefined()
    expect(JSON.parse(backup).muted).toBeUndefined()
    expect(backup).not.toContain('default-view')
  })

  it('is untouched by an import', () => {
    saveData({ ...emptyData(), habits: [habit('h1', 'read')] })
    const backup = exportData()
    saveDefaultView({ charms: [3], muted: ['h1'] })
    importData(backup)
    expect(loadDefaultView()).toEqual({ charms: [3], muted: ['h1'] })
  })

  // clearData is the envelope's own door (the total refresh). The two
  // keys are separate on purpose, so clearing one must not touch the
  // other — App.jsx clears both, deliberately and visibly.
  it('is a separate key from the envelope', () => {
    saveData({ ...emptyData(), habits: [habit('h1', 'read')] })
    saveDefaultView({ charms: [3], muted: ['h1'] })
    clearData()
    expect(loadDefaultView()).toEqual({ charms: [3], muted: ['h1'] })
  })
})

describe('the v12 → v13 upgrade (T6.15)', () => {
  function v12Save(settings) {
    return JSON.stringify({
      schemaVersion: 12,
      habits: [habit('a', 'Read')],
      completions: [],
      settings: {
        dayCutoffHour: 3,
        fieldNotesShownOn: null,
        startupShownOn: null,
        lastExportedOn: null,
        language: 'en',
        abodeSky: 'ember',
        ...settings,
      },
      checkedInThrough: null,
      worldSeed: 'seed',
      floraDecisions: {},
      bookcaseLayout: {},
      abodeLayout: {},
      purchases: [],
    })
  }

  it('a v12 save keeps Monday weeks — the shape it was judged in', () => {
    localStorage.setItem('habitat-data', v12Save({}))
    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION)
    expect(data.settings.weekShape).toBe('mon')
    expect(data.habits).toHaveLength(1)
    expect(() => saveData(data)).not.toThrow()
  })

  it('a v9 save still climbs every rung to the current shape', () => {
    // Guards the old rung that jumped straight to the newest version and
    // skipped the settings added since.
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({
        ...JSON.parse(v12Save({})),
        schemaVersion: 9,
        settings: {
          dayCutoffHour: 3,
          fieldNotesShownOn: null,
          startupShownOn: null,
          lastExportedOn: null,
        },
      }),
    )
    const data = loadData()
    expect(data.settings.language).toBe('en')
    expect(data.settings.abodeSky).toBeTruthy()
    expect(data.settings.weekShape).toBe('mon')
  })

  it('keeps a week shape that is already there', () => {
    const data = { ...emptyData() }
    data.settings = { ...data.settings, weekShape: 'sat' }
    saveData(data)
    expect(loadData().settings.weekShape).toBe('sat')
  })

  it('refuses a backup naming a week shape Habitat does not have', () => {
    const broken = { ...emptyData() }
    broken.settings = { ...broken.settings, weekShape: 'fri' }
    expect(() => saveData(broken)).toThrow(/week/i)
  })
})

describe('v14 to v15: books already received go on the shelf', () => {
  it('gives every earlier book a place', () => {
    saveData(emptyData())
    const old = JSON.parse(localStorage.getItem('habitat-data'))
    old.schemaVersion = 14
    old.completions = [
      {
        id: 'c1',
        habitId: 'h1',
        recordedAt: 1,
        dayKey: '2026-07-16',
        drops: [{ kind: 'reading', readingType: 'novel' }],
      },
    ]
    localStorage.setItem('habitat-data', JSON.stringify(old))
    const data = loadData()
    expect(data.schemaVersion).toBe(SCHEMA_VERSION)
    expect(data.bookcaseLayout['c1:0'].facing).toBe('spine')
  })
})

describe('v15 to v16: places become rows, and empty rows close up', () => {
  it('keeps order top to bottom with no gap between', () => {
    saveData(emptyData())
    const old = JSON.parse(localStorage.getItem('habitat-data'))
    old.schemaVersion = 15
    old.bookcaseLayout = {
      'c1:0': { x: 0.2, y: 1 / 3, facing: 'spine' },
      'c1:1': { x: 0.4, y: 0.99, facing: 'front' },
    }
    localStorage.setItem('habitat-data', JSON.stringify(old))
    expect(loadData().bookcaseLayout).toEqual({
      'c1:0': { x: 0.2, row: 0, facing: 'spine' },
      'c1:1': { x: 0.4, row: 1, facing: 'front' },
    })
  })
})
