/*
 * cleanedArt.jsx — how a cleaned friend's body is painted (into the game
 * 2026-12-12, design-bible §9d). cleanedFriends.js holds the cleaned shapes;
 * this turns one of them into a Body with the same job as the ones in
 * friendNN.jsx, so no screen has to know which drawings were cleaned.
 *
 * Bottom to top: the aura (the silhouette, blurred, in the friend's colour),
 * the silhouette in the darkest shade, any generated `shades`, then the
 * layers. The blur filter is the original drawing's own (its BodyDefs).
 */
export function cleanedBody(num, clean) {
  return function CleanedBody({ palette, prefix = '' }) {
    return (
      <g>
        <path
          d={clean.silhouette}
          fill={palette.glow}
          opacity="0.8"
          filter={`url(#${prefix}friend${num}-glow)`}
        />
        <path d={clean.silhouette} fill={palette.base} />
        {clean.shades.map((d, i) => (
          <path key={`s${i}`} d={d} fill={palette.shades[i]} />
        ))}
        {clean.layers.map((d, i) => (
          <path key={i} d={d} fillRule="evenodd" fill={palette.ramp[i]} />
        ))}
      </g>
    )
  }
}

// A cleaned drawing that carries its own eyes (the chitu, the woigolp).
export function cleanedEyes(Eye, eyes) {
  return function CleanedEyes({ prefix = '' }) {
    return (
      <g>
        {eyes.map((eye, i) => (
          <g key={i} className="friend-eye-blink">
            <Eye cx={eye.cx} cy={eye.cy} r={eye.r} prefix={prefix} />
          </g>
        ))}
      </g>
    )
  }
}
