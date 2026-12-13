// The left icon rail (T4.5, spec §5b, design-notes §12d): icon buttons
// descending the left edge. Since 2026-07-21 (Kimia's call) it persists
// on EVERY screen but the check-in pop-up — whose done button stays the
// only exit — so the world pages are always one tap away.
// A rail, not a navbar — no background, no active state; faint at rest,
// each brightening to its own charm colour on hover (the CSS does that
// via the per-button classes; this file only names them).
//
// Since 2026-08-12 (Kimia's call) the rail carries EIGHT icons in two
// groups, and this file is the only place that knows the order:
//
//   the three doers, at the top — + (add a habit) · pencil (edit past
//     days) · graph (field notes). They used to sit in a row at the foot
//     of the habit list; they moved here whole, same order, same
//     conditions, and simply took the rail's own look: same 1.5rem
//     glyph, same 1.4 stroke, same dim-white rest, same brighten-and-
//     glow hover. Because the rail is on every screen but the check-in,
//     the two that only make sense at home carry themselves home first.
//   the five places, below — map · abode · community · library · market:
//     the two lived-in places under the planet, the two collections
//     below.
//
// Each button's hover label (its title, which is also its aria-label)
// is the page's display title, or the action's name. The three meters
// stay clickable alongside the rail (Kimia's call 2026-07-20): two doors
// to the same three pages.

// One rail button: its name on hover, and a small glyph in the charm
// style (design-notes §11a) — one or two simple strokes in currentColor,
// so the hover rule owns the colour. The button's aria-label names the
// destination, so the svg itself stays hidden from screen readers.

import { RAIL_GLYPHS } from './railGlyphs.jsx'
import { useText } from './language.jsx'

function RailButton({ className, title, onClick, children }) {
  return (
    <button
      type="button"
      className={`rail-icon ${className}`}
      title={title}
      aria-label={title}
      onClick={onClick}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {children}
      </svg>
    </button>
  )
}

function IconRail({ onOpen, onAddHabit, onEditPastDays, pastDaysEditable }) {
  const { t } = useText()
  const openPage = (page) => () => onOpen(page)
  return (
    <nav className="icon-rail" aria-label={t('rail.pages')}>
      <RailButton
        className="rail-add"
        title={t('rail.addHabit')}
        onClick={onAddHabit}
      >
        {RAIL_GLYPHS.add}
      </RailButton>
      {/* Only offered when there is a past day worth editing — exactly
          the condition it carried at the foot of the list. */}
      {pastDaysEditable && (
        <RailButton
          className="rail-past"
          title={t('rail.editPastDays')}
          onClick={onEditPastDays}
        >
          {RAIL_GLYPHS.past}
        </RailButton>
      )}
      <RailButton
        className="rail-notes"
        title={t('rail.fieldNotes')}
        onClick={openPage('fieldnotes')}
      >
        {RAIL_GLYPHS.notes}
      </RailButton>
      <RailButton
        className="rail-map"
        title={t('page.map')}
        onClick={openPage('map')}
      >
        {RAIL_GLYPHS.map}
      </RailButton>
      <RailButton
        className="rail-abode"
        title={t('page.abode')}
        onClick={openPage('abode')}
      >
        {RAIL_GLYPHS.abode}
      </RailButton>
      <RailButton
        className="rail-community"
        title={t('page.guestbook')}
        onClick={openPage('guestbook')}
      >
        {RAIL_GLYPHS.community}
      </RailButton>
      <RailButton
        className="rail-library"
        title={t('page.bookcase')}
        onClick={openPage('bookcase')}
      >
        {RAIL_GLYPHS.library}
      </RailButton>
      <RailButton
        className="rail-market"
        title={t('page.market')}
        onClick={openPage('market')}
      >
        {RAIL_GLYPHS.market}
      </RailButton>
    </nav>
  )
}

export default IconRail
