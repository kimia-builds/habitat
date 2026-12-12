// A FIND is a flora or a keepsake: gathered, composted and arranged alike.
// These draw and measure whichever one it is, so the screens need not ask.

import Flora, { floraBox, floraColour } from './Flora.jsx'
import Keepsake, { keepsakeBox, keepsakeColour } from './Keepsake.jsx'

function Find({ find, findId, ...rest }) {
  return find.keepsakeRegion !== undefined ? (
    <Keepsake findId={findId} region={find.keepsakeRegion} {...rest} />
  ) : (
    <Flora completionId={findId} shape={find.shape} {...rest} />
  )
}

export function findBox(find, findId, worldSeed, base) {
  return find.keepsakeRegion !== undefined
    ? keepsakeBox(find.keepsakeRegion, base)
    : floraBox(findId, worldSeed, find.shape, base)
}

export function findColour(find, findId, worldSeed) {
  return find.keepsakeRegion !== undefined
    ? keepsakeColour(findId, worldSeed)
    : floraColour(findId, worldSeed, find.shape)
}

export default Find
