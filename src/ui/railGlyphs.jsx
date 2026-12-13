// railGlyphs.jsx — the eight side-rail symbols, each drawn on a 24-unit grid.
// One copy, worn by the rail (IconRail.jsx) and by the reading pictures
// (readingPictures.jsx), so a new symbol reaches the books too.
// The order here is the rail's order: 'rail symbol 1' is the first.

export const RAIL_GLYPHS = {
  add: (
    <>
      {/* a plus: two crossed strokes, drawn like every other glyph */}
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </>
  ),
  past: (
    <>
      {/* a pencil */}
      <path d="M4 20l1-4L16.5 4.5a2.12 2.12 0 0 1 3 3L8 19l-4 1z" />
    </>
  ),
  notes: (
    <>
      {/* a graph: an axis with a line climbing across it */}
      <path d="M4 4v16h16" />
      <path d="M7 15l4-5 3 3 4-6" />
    </>
  ),
  map: (
    <>
      {/* a folded map: three panels and their two creases */}
      <path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" />
      <path d="M9 4v14M15 6v14" />
    </>
  ),
  abode: (
    <>
      {/* a leaning cottage: a curled, off-centre roof over walls and a door */}
      <path d="M3 11.5C7 10 9 6 12.5 3c1 4 4.5 7 8.5 8.5" />
      <path d="M5.5 11v9h13v-9" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  community: (
    <>
      {/* a plip: its round body, two little tails and two eyes */}
      <path d="M12 3.5c5 0 8.5 3.5 8.5 8.5 0 2-.5 3.5-1.5 4.5l.5 4-4-3.5-2 .5-.5 3.5-2.5-3.5C6 16.5 3.5 14 3.5 11c0-4.5 3.5-7.5 8.5-7.5z" />
      <circle cx="8.8" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  library: (
    <>
      {/* an open book: two spread pages and the spine between them */}
      <path d="M12 7c-2-2-5-2.5-9-2v13c4-.5 7 0 9 2 2-2 5-2.5 9-2V5c-4-.5-7 0-9 2z" />
      <path d="M12 7v13" />
    </>
  ),
  market: (
    <>
      {/* a basket: its bowl and the handle over it */}
      <path d="M3 11h18l-2.5 9h-13z" />
      <path d="M7 11c0-9 10-9 10 0" />
    </>
  ),
}
