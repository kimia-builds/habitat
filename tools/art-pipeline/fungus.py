"""Make src/ui/fungusArt.js: the fungus symbol (Kimia's pick, 2026-12-12).
    python fungus.py
The shape is a string of overlapping balls (so the joins come out gooey), and
the inside is painted here in code: thin bright membranes around dark pockets,
the look of the painted flora, then sliced into the same seven tones.
"""
import json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union
from skimage import measure
from clean import path, H
from load import polys
from paint import SHARE, noise

SCALE = 7          # working pixels per drawing unit (the drawing is 100 wide)
PAD = 6


def tube(pts, radii):
    """A soft limb: balls strung along a smooth curve, their size easing."""
    pts = np.array(pts, float)
    n = len(pts) - 1
    out = []
    for t in np.linspace(0, 1, 90):
        # one Bezier curve through the control points
        q = pts.copy()
        while len(q) > 1:
            q = q[:-1] * (1 - t) + q[1:] * t
        r = np.interp(t, np.linspace(0, 1, len(radii)), radii)
        out.append(Point(q[0]).buffer(r, 32))
    return unary_union(out)


def ball(x, y, r):
    return Point(x, y).buffer(r, 32)


def wobble(g, amount, seed):
    """Ripple the outline so no edge is a perfect curve."""
    g = max(polys(g), key=lambda p: p.area)
    ring = g.exterior
    n = 500
    pts = np.array([ring.interpolate(i / n, normalized=True).coords[0] for i in range(n)])
    tan = np.roll(pts, -1, 0) - np.roll(pts, 1, 0)
    nor = np.stack([tan[:, 1], -tan[:, 0]], 1) / (np.linalg.norm(tan, axis=1)[:, None] + 1e-9)
    rng = np.random.default_rng(seed)
    w = ndi.gaussian_filter1d(rng.standard_normal(n), 6, mode='wrap')
    w = w / w.std()
    new = Polygon(pts + nor * (w * amount)[:, None]).buffer(0)
    return max(polys(new), key=lambda p: p.area)


def finish(parts, web, seed, amount=0.7):
    g = unary_union(parts).buffer(web, 24).buffer(-web, 24)   # web the joins
    g = wobble(g, amount, seed)
    g = g.buffer(-0.5).buffer(0.5)
    g = max(polys(g), key=lambda p: p.area)
    return Polygon(g.exterior).simplify(0.12)


def shape():
    """Three swollen heads on writhing necks."""
    parts = [tube([(47, 84), (30, 62), (62, 52), (48, 26)], [9, 3.2, 4.5]), ball(48, 23, 17), ball(59, 30, 8),
             tube([(44, 84), (20, 84), (30, 62), (17, 50)], [8, 2.8, 4]), ball(18, 46, 11.5),
             tube([(52, 84), (82, 86), (66, 64), (82, 54)], [8, 2.8, 4]), ball(82, 52, 10.5),
             tube([(24, 92), (49, 80), (76, 91)], [3, 11, 3])]
    return finish(parts, 1.5, 5, .7)


def paint(g, seed, cell):
    """Membranes and pockets inside the outline, sliced into the seven tones."""
    side = (100 + 2 * PAD) * SCALE
    img = Image.new('L', (side, side), 0)
    ImageDraw.Draw(img).polygon([((x + PAD) * SCALE, (y + PAD) * SCALE) for x, y in g.exterior.coords], fill=255)
    M = np.array(img) > 127
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:side, 0:side].astype(float)
    # pockets: jittered points; a membrane is where two pockets meet
    step = cell * SCALE
    seeds = np.array([(y + rng.uniform(-.45, .45) * step, x + rng.uniform(-.45, .45) * step)
                      for y in np.arange(0, side + step, step) for x in np.arange(0, side + step, step)])
    wy = yy + noise((side, side), 4.5 * SCALE, rng) * 3.4 * SCALE
    wx = xx + noise((side, side), 4.5 * SCALE, rng) * 3.4 * SCALE
    d, _ = cKDTree(seeds).query(np.stack([wy.ravel(), wx.ravel()], 1), k=2)
    edge = (d[:, 1] - d[:, 0]).reshape(side, side)
    membrane = np.exp(-(edge / (1.5 * SCALE)) ** 2)
    hollow = np.clip(edge / step, 0, 1)
    D = ndi.distance_transform_edt(M)
    thick = ndi.gaussian_filter(np.clip(D / (17 * SCALE), 0, 1), 3 * SCALE)
    lumps = noise((side, side), 7 * SCALE, rng)
    # thickness counts only a little, so the veins run on out to the edge
    V = 0.3 * thick + 0.12 * lumps + membrane * 0.45 - 0.5 * hollow
    V = ndi.gaussian_filter(V, 0.6 * SCALE)
    # paint a little past the outline (the drawing trims it): no rim is left
    over = ndi.binary_dilation(M, iterations=2 * SCALE)
    vals = V[M]
    layers = []
    for share in SHARE:
        B = (V > np.quantile(vals, 1 - share)) & over
        acc = None
        ps = []
        for c in measure.find_contours(np.pad(B.astype(float), 1), 0.5):
            if len(c) < 8:
                continue
            p = Polygon([((x - 1) / SCALE - PAD, (y - 1) / SCALE - PAD) for y, x in c]).buffer(0)
            if p.area > 0:
                ps.append(p)
        for p in sorted(ps, key=lambda p: -p.area):
            acc = p if acc is None else acc.symmetric_difference(p)
        keep = [Polygon(q.exterior, [r for r in q.interiors if Polygon(r).area >= 1.5])
                for q in polys(acc) if q.area >= 1.5] if acc is not None else []
        layers.append(unary_union(keep).simplify(0.2) if keep else Polygon())
    return layers


if __name__ == '__main__':
    g = shape()
    art = dict(d=path(g), layers=[path(l) for l in paint(g, 42, 15)])
    head = """/*
 * fungusArt.js — the fungus symbol: three swollen heads on writhing necks.
 * MADE BY tools/art-pipeline/fungus.py. Do not edit by hand.
 */

export const FUNGUS_ART = """
    open(H + 'fungusArt.js', 'w').write(head + json.dumps(art, indent=1).replace('"', "'") + '\n')
