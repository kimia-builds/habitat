"""THE PLIP, cleaned (2026-12-12). The coarsest trace of the ten
(src/ui/friend01.jsx, a 64-unit canvas): almost no specks, but its lower body
is one big ragged hole with smaller ones round it. Its bands are already
STACKED (the darkest, #333333, is the whole figure).

  1. HOLES FILLED: every hole inside the outline is closed in the darkest
     shade, as on the hamdi bulo, woigolp and rassatt.
  2. SPECKS: loose flecks and pinholes go.
  3. The open notches round its bottom edge are its outline, and stay.

    python plip.py          # writes plip_before.png and plip_after.png
"""
from shapely.geometry import Polygon
from load import strings, evenodd, polys
from clean import H
from hamdi import despeckle, _paint, count

# The trace's own seven greys (the friend file's GREY_ORDER): the darkest is
# #333333, one step below the hamdi bulo's.
GREYS = ['#333333', '#494949', '#606060', '#767676', '#8c8c8c', '#a3a3a3', '#b9b9b9']
NUM = '01'
VB = (64.464, 68.255)
# The dials, in the drawing's own units (the drawing is only about 64 x 68).
SPECK = 8
BAND_SPECK = [8, 8, 6, 5, 4, 2, 2]
SMOOTH = 0.25


def raw():
    src = open(H + f'friend{NUM}.jsx').read()
    return [evenodd(d)[0].buffer(0) for d in strings(src, f'FRIEND{NUM}_LAYERS')]   # darkest first


def clean_plip():
    bands = raw()
    main = max(polys(bands[0]), key=lambda p: p.area)
    sil = Polygon(main.exterior)
    sil = sil.buffer(-SMOOTH).buffer(2 * SMOOTH).buffer(-SMOOTH)
    sil = Polygon(max(polys(sil), key=lambda p: p.area).exterior).simplify(0.05)
    layers = [despeckle(b.intersection(sil), speck, SMOOTH) for b, speck in zip(bands, BAND_SPECK)]
    layers[0] = sil
    return dict(sil=sil, layers=layers, bands=bands)


def preview(layers, name, k=9.0):
    from PIL import Image
    im = Image.new('RGB', (int(VB[0] * k), int(VB[1] * k)), '#080910')
    for g, c in zip(layers, GREYS):
        _paint(im, g, c, k)
    im.save(name)


if __name__ == '__main__':
    r = clean_plip()
    preview(r['bands'], 'plip_before.png')
    preview(r['layers'], 'plip_after.png')
    print('pieces and holes: before', count(r['bands']), 'after', count(r['layers']))
