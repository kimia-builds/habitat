/*
 * bentLog.js — the shape of the curved bark log (Kimia, 2026-12-12: curve "C")
 * =============================================================================
 * The straight log, bent. It is cut into thin slices and each slice is turned a
 * little further along the curve, so the grain bends WITH the log. (Bending
 * only the outline would leave the grain running straight across it.) This file
 * is the arithmetic; Curiosity.jsx draws it and objectCanon.js sizes it.
 * =========================================================================== */

export const BENT_SLICES = 48
const BEND_DEGREES = 110 // how far the log turns from one end to the other

/**
 * Where each slice of a w × h log sits once bent, and the box that holds the
 * result: `left` / `top` / `width` / `height`, in the same units as w and h.
 */
export function bentLogLayout(w, h) {
  const step = h / BENT_SLICES
  let x = 0
  let y = 0
  const corners = []
  const slices = Array.from({ length: BENT_SLICES }, (_, i) => {
    const angle = ((i + 0.5) / BENT_SLICES - 0.5) * BEND_DEGREES
    const rad = (angle * Math.PI) / 180
    const dx = -Math.sin(rad) * step
    const dy = Math.cos(rad) * step
    for (const end of [0, 1]) {
      for (const side of [-w / 2, w / 2]) {
        corners.push({
          x: x + end * dx + side * Math.cos(rad),
          y: y + end * dy + side * Math.sin(rad),
        })
      }
    }
    const middle = { x: x + dx / 2, y: y + dy / 2, angle }
    x += dx
    y += dy
    return middle
  })
  const xs = corners.map((c) => c.x)
  const ys = corners.map((c) => c.y)
  const left = Math.min(...xs)
  const top = Math.min(...ys)
  return {
    slices,
    step,
    left,
    top,
    width: Math.max(...xs) - left,
    height: Math.max(...ys) - top,
  }
}
