// The eighteen reading-material artworks Kimia locked in on 2026-12-12,
// copied from design/reading-material-artwork.svg without the frame, folds,
// staples and double lines (bookArt.jsx draws those for each book's own
// height). Drawn at that sheet's 100-unit height; magazines take M designs,
// novels N, dictionaries D.

const MAGAZINE_COVERS = [
  <>
    <rect x="14" y="8" width="46" height="14" fill="currentColor" />
    <rect x="14" y="28" width="22" height="28" fill="currentColor" />
    <rect x="38" y="28" width="22" height="28" fill="currentColor" />
    <rect x="14" y="66" width="46" height="3" fill="currentColor" />
    <rect x="14" y="73" width="34" height="3" fill="currentColor" />
    <rect x="14" y="80" width="46" height="3" fill="currentColor" />
  </>,
  <>
    <rect x="14" y="8" width="46" height="36" fill="currentColor" />
    <rect x="14" y="50" width="14" height="42" fill="currentColor" />
    <rect x="30" y="50" width="14" height="42" fill="currentColor" />
    <rect x="46" y="50" width="14" height="42" fill="currentColor" />
  </>,
  <>
    <path d="M36 10v22h-22Z" fill="currentColor" />
    <path d="M38 10h22l-22 22Z" fill="currentColor" />
    <path d="M14 34h22l-22 22Z" fill="currentColor" />
    <path d="M60 34v22h-22Z" fill="currentColor" />
    <path d="M36 58v22h-22Z" fill="currentColor" />
    <path d="M38 58h22l-22 22Z" fill="currentColor" />
    <rect x="14" y="84" width="46" height="3" fill="currentColor" />
    <rect x="14" y="91" width="34" height="3" fill="currentColor" />
  </>,
  <>
    <rect x="14" y="8" width="46" height="56" fill="currentColor" />
    <path d="M14 48C28 24 40 60 60 32V64H14Z" fill="var(--bg)" />
    <rect x="14" y="74" width="46" height="3" fill="currentColor" />
    <rect x="14" y="81" width="34" height="3" fill="currentColor" />
    <rect x="14" y="88" width="46" height="3" fill="currentColor" />
  </>,
  <>
    <path d="M36 37H14A22 22 0 0 1 36 15Z" fill="currentColor" />
    <path d="M38 15H60A22 22 0 0 1 38 37Z" fill="currentColor" />
    <path d="M36 39V61A22 22 0 0 1 14 39Z" fill="currentColor" />
    <path d="M38 61V39A22 22 0 0 1 60 61Z" fill="currentColor" />
    <path d="M36 85H14A22 22 0 0 1 36 63Z" fill="currentColor" />
    <path d="M38 63H60A22 22 0 0 1 38 85Z" fill="currentColor" />
  </>,
  <>
    <path d="M14 46a23 23 0 0 1 46 0Z" fill="currentColor" />
    <path d="M14 56h14l-7 18Z" fill="currentColor" />
    <path d="M30 56h14l-7 18Z" fill="currentColor" />
    <path d="M46 56h14l-7 18Z" fill="currentColor" />
  </>,
]
const NOVEL_COVERS = [
  <>
    <circle cx="48" cy="24" r="9" fill="currentColor" />
    <path d="M8 73C24 42 38 50 46 66S60 76 66 56V101H8Z" fill="currentColor" />
    <path
      d="M24 17Q24 22 29 22Q24 22 24 27Q24 22 19 22Q24 22 24 17Z"
      fill="currentColor"
    />
  </>,
  <>
    <circle cx="37" cy="42" r="15" fill="currentColor" />
    <path d="M14 54L60 30" fill="none" stroke="currentColor" strokeWidth="3" />
    <path
      d="M20 14Q20 20 26 20Q20 20 20 26Q20 20 14 20Q20 20 20 14Z"
      fill="currentColor"
    />
    <path
      d="M52 68Q52 72 56 72Q52 72 52 76Q52 72 48 72Q52 72 52 68Z"
      fill="currentColor"
    />
    <circle cx="22" cy="76" r="2.5" fill="currentColor" />
  </>,
  <>
    <path d="M19 80V42a18 18 0 0 1 36 0v38Z" fill="currentColor" />
    <circle cx="37" cy="42" r="8" fill="var(--bg)" />
    <path
      d="M54 9Q54 14 59 14Q54 14 54 19Q54 14 49 14Q54 14 54 9Z"
      fill="currentColor"
    />
  </>,
  <>
    <circle cx="37" cy="28" r="11" fill="currentColor" />
    <path d="M8 100l20 -49l20 49Z" fill="currentColor" />
    <path d="M32 100l17 -35l17 35Z" fill="currentColor" />
    <path
      d="M18 14Q18 18 22 18Q18 18 18 22Q18 18 14 18Q18 18 18 14Z"
      fill="currentColor"
    />
    <path
      d="M56 37Q56 40 59 40Q56 40 56 43Q56 40 53 40Q56 40 56 37Z"
      fill="currentColor"
    />
  </>,
  <>
    <path
      d="M58 -6C6 24 70 66 20 106"
      fill="none"
      stroke="currentColor"
      strokeWidth="9"
    />
  </>,
  <>
    <path
      d="M13 82a24 24 0 0 1 48 0"
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
    />
    <path
      d="M23 82a14 14 0 0 1 28 0"
      fill="none"
      stroke="currentColor"
      strokeWidth="6"
    />
    <path d="M30 82l7 -13l7 13Z" fill="currentColor" />
    <path
      d="M20 19Q20 24 25 24Q20 24 20 29Q20 24 15 24Q20 24 20 19Z"
      fill="currentColor"
    />
    <circle cx="52" cy="30" r="5" fill="currentColor" />
  </>,
]
const DICTIONARY_COVERS = [
  <>
    <path
      d="M39.5 33a11 11 0 1 0 .1 0"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
    />
    <circle cx="31.5" cy="66" r="2.5" fill="currentColor" />
    <circle cx="39.5" cy="66" r="2.5" fill="currentColor" />
    <circle cx="47.5" cy="66" r="2.5" fill="currentColor" />
  </>,
  <>
    <path
      d="M39.5 30L56 58H23Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
    />
    <circle cx="39.5" cy="49" r="3.5" fill="currentColor" />
    <circle cx="31.5" cy="69" r="2.5" fill="currentColor" />
    <circle cx="47.5" cy="69" r="2.5" fill="currentColor" />
  </>,
  <>
    <path
      d="M22 66V46a17.5 17.5 0 0 1 35 0v20"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      d="M31 66V48a8.5 8.5 0 0 1 17 0v18"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
    />
  </>,
  <>
    <path
      d="M13 36H66M13 41H66M13 59H66M13 64H66"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    />
  </>,
  <>
    <path
      d="M9 58C16 34 31 28 39.5 50S63 66 70 42"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
    />
    <circle cx="26" cy="50" r="4" fill="currentColor" />
    <circle cx="53" cy="50" r="4" fill="currentColor" />
  </>,
  <>
    <path d="M29 47l10.5 -19l10.5 19Z" fill="currentColor" />
    <path d="M29 53h21l-10.5 19Z" fill="currentColor" />
  </>,
]
const MAGAZINE_SPINES = [
  <>
    <rect x="2" y="34" width="4" height="10" fill="currentColor" />
    <rect x="2" y="52" width="4" height="10" fill="currentColor" />
  </>,
  <>
    <rect x="2" y="32" width="4" height="36" fill="currentColor" />
  </>,
  <>
    <path d="M2 30h4l-4 12Z" fill="currentColor" />
    <path d="M6 46v12h-4Z" fill="currentColor" />
    <path d="M2 62h4l-4 12Z" fill="currentColor" />
  </>,
  <>
    <path
      d="M-2 32C6 36 -1 62 10 68"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    />
  </>,
  <>
    <path d="M1.5 36h5v5a5 5 0 0 1-5-5Z" fill="currentColor" />
    <path d="M1.5 59v-5h5a5 5 0 0 1-5 5Z" fill="currentColor" />
    <path d="M1.5 46h5v5h-5Z" fill="currentColor" />
  </>,
  <>
    <path d="M1.5 40a2.5 6 0 0 1 5 0Z" fill="currentColor" />
    <path d="M1.5 50h5L4 60Z" fill="currentColor" />
  </>,
]
const NOVEL_SPINES = [
  <>
    <circle cx="7.5" cy="20" r="4" fill="currentColor" />
    <path d="M0 70C6 54 9 74 15 60V100H0Z" fill="currentColor" />
  </>,
  <>
    <circle cx="7.5" cy="24" r="4" fill="currentColor" />
    <path
      d="M-2 29.5L17 18.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    />
    <path
      d="M7.5 44.5Q7.5 48 11 48Q7.5 48 7.5 51.5Q7.5 48 4 48Q7.5 48 7.5 44.5Z"
      fill="currentColor"
    />
  </>,
  <>
    <path d="M3 36V22a4.5 4.5 0 0 1 9 0v14Z" fill="currentColor" />
  </>,
  <>
    <circle cx="7.5" cy="20" r="3.5" fill="currentColor" />
    <path d="M2 46l5.5 -16l5.5 16Z" fill="currentColor" />
    <path d="M2 62l5.5 -11l5.5 11Z" fill="currentColor" />
  </>,
  <>
    <path
      d="M11 -4C-4 24 19 62 5 94"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
    />
  </>,
  <>
    <path
      d="M2 38a5.5 5.5 0 0 1 11 0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <path
      d="M5.5 38a2 2 0 0 1 4 0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    />
  </>,
]
const DICTIONARY_SPINES = [
  <>
    <path
      d="M13.5 43a7 7 0 1 0 .1 0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    />
  </>,
  <>
    <path
      d="M13.5 42L21 56H6Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    />
  </>,
  <>
    <path
      d="M7 58V48a6.5 6.5 0 0 1 13 0v10"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    />
  </>,
  <>
    <path
      d="M0 47.5H27M0 52.5H27"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    />
  </>,
  <>
    <path
      d="M-2 55C1.5 40 9 37 13.5 50S25.5 60 29 45"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
    />
    <circle cx="7" cy="50" r="2" fill="currentColor" />
    <circle cx="20" cy="50" r="2" fill="currentColor" />
  </>,
  <>
    <path d="M8 47l5.5 -11l5.5 11Z" fill="currentColor" />
    <path d="M8 53h11l-5.5 11Z" fill="currentColor" />
  </>,
]

export const COVER_ART = {
  magazine: MAGAZINE_COVERS,
  novel: NOVEL_COVERS,
  dictionary: DICTIONARY_COVERS,
}
export const SPINE_ART = {
  magazine: MAGAZINE_SPINES,
  novel: NOVEL_SPINES,
  dictionary: DICTIONARY_SPINES,
}
