// The story and names follow the language (2026-12-12). Until then every
// screen read the English half of the deck whatever language was on, so
// Farsi mode showed English names and story lines.
//
// No test here quotes Kimia's words: each sets its own fixture text in
// the Farsi slot and looks for that.

import { cleanup, render, screen } from '@testing-library/react'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseSync, Visitor } from 'rolldown/utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { NARRATION_BY_LANGUAGE, narrationSlot } from '../content/narration.js'
import { friendDisplayName } from '../content/names.js'
import { UI, translate } from '../content/ui.js'
import {
  blankAllNames,
  restoreNames,
  setSpeciesName,
} from '../test/nameFixture.js'
import {
  blankNarrationSlot,
  restoreNarration,
  setNarrationSlot,
} from '../test/narrationFixture.js'
import Cameo from './Cameo.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import FriendReveal from './FriendReveal.jsx'
import GuestBookPage from './GuestBookPage.jsx'
import ViewportGate, { MIN_APP_WIDTH } from './ViewportGate.jsx'
import { arrivalNote, keepsakeLine } from './arrivalText.js'
import { KEEPSAKE_SHAPES } from './keepsakeShapes.js'
import { LanguageProvider } from './language.jsx'

const inFarsi = (screenUnderTest) =>
  render(<LanguageProvider language="fa">{screenUnderTest}</LanguageProvider>)

beforeEach(() => {
  blankAllNames()
  setSpeciesName('plip', 'english name')
  setSpeciesName('plip', 'farsi name', 'fa')
})
afterEach(() => {
  cleanup()
  restoreNames()
  restoreNarration()
  localStorage.clear()
  vi.restoreAllMocks()
  document.documentElement.lang = 'en'
})

describe('the readers, by language', () => {
  it('reads the slot of the language asked for', () => {
    setNarrationSlot('friendCards.plip', 'english card')
    setNarrationSlot('friendCards.plip', 'farsi card', 'fa')
    expect(narrationSlot('friendCards.plip', undefined, 'fa')).toBe(
      'farsi card',
    )
    expect(narrationSlot('friendCards.plip')).toBe('english card')
    expect(friendDisplayName('plip', 1, 'fa')).toBe('farsi name')
    expect(friendDisplayName('plip', 1, 'en')).toBe('english name')
  })

  it('a Farsi line opening on "N-Z-D" still runs right to left', () => {
    const lines = [
      ...Object.values(UI.fa),
      ...Object.values(NARRATION_BY_LANGUAGE.fa.firstReveals).map(
        (r) => r.line,
      ),
    ]
    for (const line of lines) expect(line.startsWith('N-Z-D')).toBe(false)
  })

  it('a blank Farsi slot shows nothing — never the English', () => {
    setNarrationSlot('friendCards.plip', 'english card')
    blankNarrationSlot('friendCards.plip', 'fa')
    setSpeciesName('plip', '', 'fa')
    expect(narrationSlot('friendCards.plip', undefined, 'fa')).toBeNull()
    expect(friendDisplayName('plip', 1, 'fa')).toBeNull()
  })
})

describe('the screens, in Farsi', () => {
  it('the Guest Book shows the Farsi name and card', () => {
    setNarrationSlot('friendCards.plip', 'farsi card', 'fa')
    inFarsi(
      <GuestBookPage
        friends={[
          { completionId: 'c1', category: 0, individual: 1, dayKey: 'd' },
        ]}
        worldSeed="seed"
        onBack={() => {}}
      />,
    )
    expect(screen.getByText('farsi name')).toBeTruthy()
    expect(screen.getByText('farsi card')).toBeTruthy()
  })

  it('a friend arriving shows the Farsi introduction', () => {
    setNarrationSlot('friendIntros.plip.title', 'farsi title', 'fa')
    setNarrationSlot('friendIntros.plip.line', 'farsi line', 'fa')
    inFarsi(
      <FriendReveal
        arrival={{ key: 'friend', friend: { category: 0, individual: 1 } }}
        worldSeed="seed"
        firstOfCategory
        onDismiss={() => {}}
      />,
    )
    for (const text of ['farsi name', 'farsi title', 'farsi line']) {
      expect(screen.getByText(text)).toBeTruthy()
    }
  })

  it('a visit fills its sentence with a Farsi unit', () => {
    setNarrationSlot('cameos.streakRecord', '{unit}', 'fa')
    inFarsi(
      <Cameo
        win={{
          type: 'streakRecord',
          habitId: 'h1',
          habitName: 'habit',
          unit: 'week',
          n: 7,
          previous: 6,
          friend: { category: 0, individual: 1 },
        }}
        worldSeed="seed"
        onExpire={() => {}}
      />,
    )
    expect(document.querySelector('.cameo-message').textContent).toBe(
      UI.fa['fieldNotes.unitWeek'],
    )
  })

  it('a keepsake and the arrival note use Farsi words', () => {
    setNarrationSlot('keepsakes.foundLine', '{thing}!', 'fa')
    for (const { flora } of Object.values(KEEPSAKE_SHAPES)) {
      setNarrationSlot(`keepsakes.things.${flora}`, 'farsi thing', 'fa')
    }
    expect(keepsakeLine(1, false, 'fa')).toBe('farsi thing!')
    const note = arrivalNote(
      [{ key: 'friend', friend: { category: 0, individual: 1 } }],
      (key, vars) => translate('fa', key, vars),
      'fa',
    )
    expect(note).toContain('farsi name')
  })
})

describe('the two safety screens, outside the app', () => {
  const saveFarsi = () =>
    localStorage.setItem(
      'habitat-data',
      JSON.stringify({ settings: { language: 'fa' } }),
    )

  it('the width gate speaks the saved language', () => {
    saveFarsi()
    window.innerWidth = MIN_APP_WIDTH - 1
    render(<ViewportGate>the app</ViewportGate>)
    expect(document.querySelector('.viewport-block').textContent).toBe(
      UI.fa['blocked.message'],
    )
    expect(document.documentElement.lang).toBe('fa')
    window.innerWidth = MIN_APP_WIDTH
  })

  it('so does the error message', () => {
    saveFarsi()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const Exploding = () => {
      throw new Error('deliberate test failure')
    }
    render(
      <ErrorBoundary>
        <Exploding />
      </ErrorBoundary>,
    )
    expect(document.querySelector('.mishap').textContent).toBe(
      UI.fa['mishap.message'],
    )
    expect(document.documentElement.lang).toBe('fa')
  })
})

// The guard: a screen that forgets to say which language it is in reads
// English and looks perfect to an English eye. So every call to these
// readers, outside the content files, must pass its full set of
// arguments — the language being the last of them.
const READERS = {
  narrationSlot: 3,
  speciesName: 2,
  floraName: 2,
  pluralName: 2,
  individualName: 3,
  friendDisplayName: 3,
  regionSpecies: 2,
  keepsakeThing: 2,
  keepsakeLine: 3,
  arrivalLabel: 3,
  arrivalNote: 3,
}

it('no screen calls a story or name reader without the language', () => {
  const files = ['src/App.jsx'].concat(
    readdirSync('src/ui')
      .filter((f) => /\.jsx?$/.test(f) && !f.includes('.test.'))
      .map((f) => join('src/ui', f)),
  )
  const forgotten = []
  let checked = 0
  for (const file of files) {
    const source = readFileSync(file, 'utf8')
    const { program } = parseSync(file, source, { lang: 'jsx' })
    new Visitor({
      CallExpression(node) {
        const wanted = READERS[node.callee.name]
        if (wanted === undefined) return
        checked += 1
        if (node.arguments.length !== wanted) {
          const line = source.slice(0, node.start).split('\n').length
          forgotten.push(`${file}:${line} ${node.callee.name}`)
        }
      },
    }).visit(program)
  }
  expect(forgotten).toEqual([])
  expect(checked).toBeGreaterThan(20)
})
