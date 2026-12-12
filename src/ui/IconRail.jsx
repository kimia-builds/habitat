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
        {/* a plus: two crossed strokes, drawn like every other glyph */}
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </RailButton>
      {/* Only offered when there is a past day worth editing — exactly
          the condition it carried at the foot of the list. */}
      {pastDaysEditable && (
        <RailButton
          className="rail-past"
          title={t('rail.editPastDays')}
          onClick={onEditPastDays}
        >
          {/* a pencil */}
          <path d="M4 20l1-4L16.5 4.5a2.12 2.12 0 0 1 3 3L8 19l-4 1z" />
        </RailButton>
      )}
      <RailButton
        className="rail-notes"
        title={t('rail.fieldNotes')}
        onClick={openPage('fieldnotes')}
      >
        {/* a graph: an axis with a line climbing across it */}
        <path d="M4 4v16h16" />
        <path d="M7 15l4-5 3 3 4-6" />
      </RailButton>
      <RailButton
        className="rail-map"
        title={t('page.map')}
        onClick={openPage('map')}
      >
        {/* a folded map: three panels and their two creases */}
        <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" />
        <path d="M9 4v14M15 6v14" />
      </RailButton>
      <RailButton
        className="rail-abode"
        title={t('page.abode')}
        onClick={openPage('abode')}
      >
        {/* a leaning cottage: a curled, off-centre roof over walls and a door */}
        <path d="M3 11.5C7 10 9 6 12.5 3c1 4 4.5 7 8.5 8.5" />
        <path d="M5.5 11v9h13v-9" />
        <path d="M10 20v-5h4v5" />
      </RailButton>
      <RailButton
        className="rail-community"
        title={t('page.guestbook')}
        onClick={openPage('guestbook')}
      >
        {/* a plip: its round body, two little tails and two eyes */}
        <path d="M12 3.5c5 0 8.5 3.5 8.5 8.5 0 2-.5 3.5-1.5 4.5l.5 4-4-3.5-2 .5-.5 3.5-2.5-3.5C6 16.5 3.5 14 3.5 11c0-4.5 3.5-7.5 8.5-7.5z" />
        <circle cx="8.8" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="14.5" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
      </RailButton>
      <RailButton
        className="rail-library"
        title={t('page.bookcase')}
        onClick={openPage('bookcase')}
      >
        {/* an open book: two spread pages and the spine between them */}
        <path d="M12 7c-2-2-5-2.5-9-2v13c4-.5 7 0 9 2 2-2 5-2.5 9-2V5c-4-.5-7 0-9 2z" />
        <path d="M12 7v13" />
      </RailButton>
      <RailButton
        className="rail-market"
        title={t('page.market')}
        onClick={openPage('market')}
      >
        {/* a basket: its bowl and the handle over it */}
        <path d="M3 11h18l-2.5 9h-13z" />
        <path d="M7 11c0-9 10-9 10 0" />
      </RailButton>
    </nav>
  )
}

export default IconRail
