// The home-screen cameo visit (T4.6). The game rules — which wins fire,
// when, and which friend turns up — live in src/game/cameos.test.js;
// these tests cover the visit itself: it shows the celebrating friend,
// reads its message from Kimia's slot (blank renders nothing), and
// settles back to the calm list by itself after the linger — once per
// visit, nothing stored.

import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CAMEO_LINGER_MS, CAMEO_OPENABLE_LINGER_MS } from '../game/constants.js'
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
import { friendBox } from './tracedFriends.js'

// A fixture name, never Kimia's real one (src/test/nameFixture.js).
const zala = 'test species name'

// A record-streak win celebrated by the second zala.
const WIN = {
  type: 'streakRecord',
  habitId: 'h1',
  habitName: 'test habit name',
  n: 7,
  unit: 'day',
  previous: 6,
  friend: { category: 3, individual: 2 },
}

beforeEach(() => {
  vi.useFakeTimers()
  // Wipe first — an individual name outranks a species name, and this
  // win is celebrated by zala 2, who now has one (2026-08-11).
  blankAllNames()
  setSpeciesName('zala', zala)
})

afterEach(() => {
  cleanup()
  restoreNames()
  restoreNarration()
  vi.useRealTimers()
})

describe('the cameo visit (T4.6)', () => {
  it('shows the celebrating friend, sitting in a blob', () => {
    render(<Cameo win={WIN} worldSeed="seed" onExpire={() => {}} />)
    const visit = screen.getByRole('status')
    expect(visit.querySelector('.friend-art')).not.toBeNull()
    // The blob is the drop shelf's own shape language, shared through
    // blob.jsx (Kimia's call 2026-08-16) rather than redrawn here.
    expect(visit.querySelector('.cameo-blob path')).not.toBeNull()
  })

  it('never names the friend', () => {
    // Kimia's call 2026-08-16: the friend and the caption, nothing else.
    // A visit is a moment, not a record card — the Guest Book is where
    // names live. Named here even when a name EXISTS, which is the only
    // way this test can fail if the name line ever comes back.
    render(<Cameo win={WIN} worldSeed="seed" onExpire={() => {}} />)
    const visit = screen.getByRole('status')
    expect(visit.querySelector('.cameo-name')).toBeNull()
    expect(visit.textContent).not.toContain(zala)
  })

  // T5.3h, 2026-08-29 — the last slice: the visit gets the real drawing,
  // at Kimia's chosen size. These pin her call and the rule under it.
  describe('the real drawing (T5.3h)', () => {
    const widthOf = (art) => parseFloat(art.style.width)

    const visitBy = (category, individual = 1) => {
      render(
        <Cameo
          win={{ ...WIN, friend: { category, individual } }}
          worldSeed="seed"
          onExpire={() => {}}
        />,
      )
      return screen.getByRole('status').querySelector('.friend-art')
    }

    it('shows the real drawing and not the placeholder line-art', () => {
      visitBy(3, 2)
      const visit = screen.getByRole('status')
      expect(visit.querySelector('.friend-art')).not.toBeNull()
      expect(visit.querySelector('.friend-glyph')).toBeNull()
    })

    it('stands the smallest friend at 1.5rem, the shelf and list figure', () => {
      // The plip is the base's anchor (friendCanon.js): say how big IT
      // must be here and the other nine follow from the character sheet.
      expect(widthOf(visitBy(0))).toBeCloseTo(1.5, 5)
    })

    it('keeps the character sheet\u2019s proportions between two visitors', () => {
      // Kimia's "everywhere and always" rule: a tiny friend can never
      // out-size a large one, on this screen or any other.
      const plip = widthOf(visitBy(0))
      cleanup()
      const chitu = widthOf(visitBy(8))
      expect(chitu / plip).toBeCloseTo(
        friendBox('chitu', 1).width / friendBox('plip', 1).width,
        5,
      )
    })

    it('adds no CSS halo, and no size, over the drawing\u2019s own', () => {
      // The aura lives inside the artwork (design-bible \u00a73, \u00a77), and the
      // size comes from the canon \u2014 the placeholder class carried a flat
      // 2.75rem square that would flatten all ten back to one size.
      const art = visitBy(8)
      expect(art.classList.contains('cameo-glyph')).toBe(false)
    })
  })

  it("reads its message from Kimia's slot", () => {
    setNarrationSlot('cameos.streakRecord', 'a fixture sentence')
    render(<Cameo win={WIN} worldSeed="seed" onExpire={() => {}} />)
    expect(document.querySelector('.cameo-message').textContent).toBe(
      'a fixture sentence',
    )
  })

  it('renders nothing at all for a blank slot', () => {
    // The T3.4 rule: an unwritten slot shows nothing rather than
    // inventing copy. Set through the fixture, never read from her file.
    blankNarrationSlot('cameos.streakRecord')
    render(<Cameo win={WIN} worldSeed="seed" onExpire={() => {}} />)
    expect(document.querySelector('.cameo-message')).toBeNull()
  })

  // The bug that started this (Kimia 2026-08-20): the slots held her
  // draft sentences with their example numbers typed in, so every visit
  // announced a 15-day streak whatever the streak really was. The
  // numbers now come from the win.
  describe("the numbers are the win's own", () => {
    it('fills a streak slot from the win', () => {
      setNarrationSlot(
        'cameos.streakRecord',
        '{n}-{unit} {habit}, was {previous}',
      )
      render(<Cameo win={WIN} worldSeed="seed" onExpire={() => {}} />)
      expect(document.querySelector('.cameo-message').textContent).toBe(
        '7-day test habit name, was 6',
      )
    })

    it('uses the first-record slot when there is no old best to name', () => {
      setNarrationSlot('cameos.streakRecord', 'beat a best')
      setNarrationSlot('cameos.streakRecordFirst', 'first ever: {n}')
      render(
        <Cameo
          win={{ ...WIN, n: 5, previous: 0 }}
          worldSeed="seed"
          onExpire={() => {}}
        />,
      )
      expect(document.querySelector('.cameo-message').textContent).toBe(
        'first ever: 5',
      )
    })

    it('fills a big day and a lived-day milestone too', () => {
      setNarrationSlot('cameos.bigDay', '{n} steps')
      render(
        <Cameo
          win={{ ...WIN, type: 'bigDay', n: 11 }}
          worldSeed="seed"
          onExpire={() => {}}
        />,
      )
      expect(document.querySelector('.cameo-message').textContent).toBe(
        '11 steps',
      )
    })
  })

  // Pressing the visit is the way back to what it meant (Kimia's call
  // 2026-08-20): a momentary notice claiming "15 day streak" with no
  // way to ask which habit was the whole complaint.
  describe('pressing the visit', () => {
    it('hands the win back so the field notes can spotlight it', () => {
      const onOpen = vi.fn()
      render(
        <Cameo
          win={WIN}
          worldSeed="seed"
          onExpire={() => {}}
          onOpen={onOpen}
        />,
      )
      fireEvent.click(screen.getByRole('button'))
      expect(onOpen).toHaveBeenCalledWith(WIN)
    })

    it('adds no words of its own to the visit', () => {
      // The visit shows a friend and a caption and nothing else (Kimia
      // 2026-08-16) — so the press says what it is for in its label.
      render(
        <Cameo
          win={WIN}
          worldSeed="seed"
          onExpire={() => {}}
          onOpen={vi.fn()}
        />,
      )
      expect(screen.getByRole('button').textContent).toBe('')
    })

    it('is not offered for a big day or a milestone', () => {
      // Those two wins are about the day, which the notes have no
      // separate view of — and a control that sometimes does nothing is
      // worse than one that is not there.
      for (const type of ['bigDay', 'livedDays']) {
        cleanup()
        render(
          <Cameo
            win={{ ...WIN, type }}
            worldSeed="seed"
            onExpire={() => {}}
            onOpen={vi.fn()}
          />,
        )
        expect(screen.queryByRole('button')).toBeNull()
      }
    })

    it('is not offered at all where nothing is listening', () => {
      render(<Cameo win={WIN} worldSeed="seed" onExpire={() => {}} />)
      expect(screen.queryByRole('button')).toBeNull()
    })

    // The press was invisible until 2026-08-20 — a bare hit area whose
    // only sign was the cursor. The blob now breathes, which the
    // stylesheet drives off this class; without it there is nothing on
    // screen saying the visit can be opened at all.
    it('marks the visit as pressable', () => {
      render(
        <Cameo
          win={WIN}
          worldSeed="seed"
          onExpire={() => {}}
          onOpen={vi.fn()}
        />,
      )
      expect(screen.getByRole('status').className).toContain('cameo-openable')
    })

    it('leaves a watch-only visit unmarked', () => {
      render(
        <Cameo
          win={{ ...WIN, type: 'bigDay' }}
          worldSeed="seed"
          onExpire={() => {}}
          onOpen={vi.fn()}
        />,
      )
      expect(screen.getByRole('status').className).not.toContain(
        'cameo-openable',
      )
    })

    // Nine seconds is a whole performance and a beat to read — enough to
    // WATCH, not enough to notice a thing is pressable, read it, and
    // reach for it (Kimia 2026-08-20).
    it('waits longer than a watch-only visit before settling away', () => {
      const onExpire = vi.fn()
      render(
        <Cameo
          win={WIN}
          worldSeed="seed"
          onExpire={onExpire}
          onOpen={vi.fn()}
        />,
      )
      act(() => {
        vi.advanceTimersByTime(CAMEO_LINGER_MS)
      })
      expect(onExpire).not.toHaveBeenCalled()
      act(() => {
        vi.advanceTimersByTime(CAMEO_OPENABLE_LINGER_MS - CAMEO_LINGER_MS)
      })
      expect(onExpire).toHaveBeenCalledTimes(1)
    })
  })

  it('settles back by itself after the linger', () => {
    const onExpire = vi.fn()
    render(<Cameo win={WIN} worldSeed="seed" onExpire={onExpire} />)
    expect(onExpire).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(CAMEO_LINGER_MS)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  // The firework (T5.2e, Kimia's call 2026-08-16). It left the reveals
  // for this moment, and only the two RAREST wins get it — a big day can
  // happen again next week, and a celebration you can see any time is
  // wallpaper (design-notes §8's scarcity rule). These tests are the
  // whole of that decision.
  describe('the firework (§5)', () => {
    const withType = (type) => ({ ...WIN, type })

    it('bursts for a record streak', () => {
      render(
        <Cameo
          win={withType('streakRecord')}
          worldSeed="seed"
          onExpire={() => {}}
        />,
      )
      expect(document.querySelectorAll('.firework')).toHaveLength(1)
    })

    it('bursts for a lived-day milestone', () => {
      render(
        <Cameo
          win={withType('livedDays')}
          worldSeed="seed"
          onExpire={() => {}}
        />,
      )
      expect(document.querySelectorAll('.firework')).toHaveLength(1)
    })

    it('leaves a big day to its quiet visit', () => {
      render(
        <Cameo win={withType('bigDay')} worldSeed="seed" onExpire={() => {}} />,
      )
      expect(document.querySelectorAll('.firework')).toHaveLength(0)
      // The visit itself is untouched — the friend still came.
      expect(screen.getByRole('status').querySelector('svg')).not.toBeNull()
    })

    it('carries no words, so a reader hears the message and nothing else', () => {
      render(
        <Cameo
          win={withType('livedDays')}
          worldSeed="seed"
          onExpire={() => {}}
        />,
      )
      const burst = document.querySelector('.firework')
      expect(burst.getAttribute('aria-hidden')).toBe('true')
      expect(burst.textContent).toBe('')
    })
  })
})
