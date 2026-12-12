"""THE MEUHY, cleaned (2026-12-12). A light trace (src/ui/friend06.jsx): four
loose flecks and four pinholes in its outline, little else. Its bands are
already STACKED (the darkest, #333333, is the whole figure), so no restacking.

  1. SPECKS: loose flecks and pinholes smaller than SPECK leave the outline.
  2. HIGHLIGHTS KEPT: the two lightest bands are mostly small strokes (the
     glints on the bulbs), so they use a much smaller threshold.

    python meuhy.py         # writes meuhy_before.png and meuhy_after.png
"""
from shapely.geometry import Polygon
from load import strings, evenodd, polys
from clean import H
from hamdi import despeckle, _paint, count

# The trace's own seven greys (the friend file's GREY_ORDER): the darkest is
# #333333, one step below the hamdi bulo's.
GREYS = ['#333333', '#494949', '#606060', '#767676', '#8c8c8c', '#a3a3a3', '#b9b9b9']
NUM = '06'
VB = (174.0, 343.49)
# The dials, in the drawing's own units (the drawing is about 174 x 343).
SPECK = 60                       # the outline
BAND_SPECK = [20, 20, 20, 8, 8, 8, 8]
SMOOTH = 0.4


def raw():
    src = open(H + f'friend{NUM}.jsx').read()
    return [evenodd(d)[0].buffer(0) for d in strings(src, f'FRIEND{NUM}_LAYERS')]   # darkest first


def clean_meuhy():
    bands = raw()
    outline = despeckle(bands[0], SPECK, SMOOTH)
    sil = max(polys(outline), key=lambda p: p.area)
    sil = Polygon(sil.exterior, [r for r in sil.interiors if Polygon(r).area >= SPECK])
    layers = [despeckle(b.intersection(sil), speck, SMOOTH) for b, speck in zip(bands, BAND_SPECK)]
    layers[0] = sil
    return dict(sil=sil, layers=layers, bands=bands)


def preview(layers, name, k=3.0):
    from PIL import Image
    im = Image.new('RGB', (int(VB[0] * k), int(VB[1] * k)), '#080910')
    for g, c in zip(layers, GREYS):
        _paint(im, g, c, k)
    im.save(name)


if __name__ == '__main__':
    r = clean_meuhy()
    preview(r['bands'], 'meuhy_before.png')
    preview(r['layers'], 'meuhy_after.png')
    print('pieces and holes: before', count(r['bands']), 'after', count(r['layers']))
    print('outline: before', count(r['bands'][:1]), 'after', count(r['layers'][:1]))
