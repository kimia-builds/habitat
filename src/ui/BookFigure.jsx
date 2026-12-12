// One publication drawn on its own (2026-10-11): the book standing face-out
// in a little picture of its own, for the places a book appears away from
// the Bookcase — the arrival shelf and the first-time reveal.
//
// It is the same book the Bookcase will hold: the look comes from the
// publication's id, and an arrival carries the very id its Bookcase entry
// has, so a drop arrives already wearing the colour and artwork it will keep.

import { Book, bookLook, bookSize } from './bookArt.jsx'

// Room round the book for its edge.
const PAD = 2

// `remPerUnit` sets the size: how many rem one drawing unit becomes.
function BookFigure({ type, id, remPerUnit, className }) {
  const { width, height } = bookSize(type, 'front', bookLook(id).height)
  const boxWidth = width + PAD * 2
  const boxHeight = height + PAD * 2
  return (
    <svg
      className={className}
      viewBox={`${-boxWidth / 2} ${-height - PAD} ${boxWidth} ${boxHeight}`}
      style={{
        width: `${boxWidth * remPerUnit}rem`,
        height: `${boxHeight * remPerUnit}rem`,
      }}
      aria-hidden="true"
    >
      <Book type={type} facing="front" id={id} />
    </svg>
  )
}

export default BookFigure
