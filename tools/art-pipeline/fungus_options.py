"""Make src/ui/fungusOptions.js: the candidate fungus symbols on the workbench.
    python fungus_options.py
Each shape is a string of overlapping balls (so the joins come out gooey), and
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


def dome(cx, cy, w, h):
    a = np.linspace(np.pi, 2 * np.pi, 80)
    top = [(cx + w * np.cos(t), cy + h * np.sin(t)) for t in a]
    under = [(cx + w * x, cy + 0.16 * h * (1 - x * x)) for x in np.linspace(1, -1, 40)]
    return Polygon(top + under).buffer(4).buffer(-1)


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


def shapes():
    # A — a sagging cap melting into long drips
    a = [dome(50, 42, 33, 30), ball(38, 30, 13), ball(62, 33, 12),
         tube([(21, 44), (13, 56), (17, 72)], [5.5, 1.7, 4.8]),
         tube([(33, 46), (33, 56), (31, 64)], [5, 1.8, 3.6]),
         tube([(68, 46), (74, 62), (69, 82)], [5.5, 1.7, 4.6]),
         tube([(81, 43), (90, 50), (87, 60)], [4.5, 1.6, 3.4]),
         tube([(50, 42), (42, 64), (57, 70), (48, 88)], [12, 5, 8]),
         tube([(30, 90), (48, 85), (61, 92)], [2.6, 6, 3.4])]
    # B — a jelly frill, edge curling up in knobbed tips
    b = [tube([(20, 36), (34, 54), (66, 54), (82, 32)], [6, 15, 16, 6]),
         tube([(24, 42), (8, 40), (10, 24)], [8, 2.2, 5.2]),
         tube([(34, 46), (24, 22), (34, 14)], [8, 2.4, 6]),
         tube([(52, 48), (60, 24), (50, 12)], [9, 2.6, 6.8]),
         tube([(68, 46), (78, 22), (70, 16)], [7, 2, 4.6]),
         tube([(78, 38), (96, 38), (91, 52)], [7, 2, 4.4]),
         tube([(32, 58), (27, 70), (31, 74)], [4, 1.6, 3.2]),
         tube([(50, 54), (58, 68), (40, 74), (47, 88)], [12, 5, 8]),
         tube([(30, 92), (48, 85), (70, 89)], [2.6, 6.5, 2.6])]
    # C — three swollen heads on writhing necks
    c = [tube([(47, 84), (30, 62), (62, 52), (48, 26)], [9, 3.2, 4.5]), ball(48, 23, 17), ball(59, 30, 8),
         tube([(44, 84), (20, 84), (30, 62), (17, 50)], [8, 2.8, 4]), ball(18, 46, 11.5),
         tube([(52, 84), (82, 86), (66, 64), (82, 54)], [8, 2.8, 4]), ball(82, 52, 10.5),
         tube([(24, 92), (49, 80), (76, 91)], [3, 11, 3])]
    # D — a heavy bulb on a crooked stalk, waving feelers
    d = [ball(54, 40, 20), ball(40, 47, 13), ball(68, 47, 11),
         tube([(40, 34), (14, 34), (16, 14)], [7, 1.8, 5]),
         tube([(52, 26), (40, 6), (56, 8)], [6, 1.8, 4.4]),
         tube([(66, 30), (70, 8), (84, 12)], [7, 1.8, 5]),
         tube([(70, 44), (94, 38), (90, 56)], [6, 1.8, 4.2]),
         tube([(52, 52), (34, 70), (62, 72), (48, 88)], [11, 4.6, 7.5]),
         tube([(26, 84), (48, 84), (62, 96), (78, 84)], [3, 7.5, 3, 3.2])]
    # E — one soft egg, bulging and budding, barely a stalk
    e = [tube([(50, 60), (46, 40), (58, 20)], [25, 21, 9]),
         ball(27, 50, 10), ball(75, 54, 12), ball(31, 29, 8.5), ball(73, 30, 6.5),
         tube([(62, 18), (74, 4), (82, 14)], [4.5, 1.5, 4]),
         tube([(32, 68), (16, 70), (16, 84)], [6, 1.8, 4.4]),
         tube([(46, 76), (44, 86), (48, 90)], [13, 9, 9]),
         tube([(28, 92), (50, 86), (76, 91)], [2.8, 8, 2.8])]
    # F — a wide low slump, mostly melt
    f = [dome(50, 50, 38, 25), ball(36, 34, 14), ball(60, 30, 16), ball(75, 41, 9),
         tube([(16, 50), (3, 56), (8, 74)], [6, 2, 5]),
         tube([(32, 54), (24, 74), (31, 86)], [6.5, 2.2, 5.2]),
         tube([(52, 54), (60, 70), (46, 90)], [11, 4.5, 8]),
         tube([(70, 54), (78, 66), (74, 74)], [6, 2, 4.6]),
         tube([(85, 49), (97, 58), (91, 82)], [5.5, 1.8, 4.4])]
    return dict(a=finish(a, 2, 3, .8), b=finish(b, 1.6, 8, .7), c=finish(c, 1.5, 5, .7),
                d=finish(d, 1.5, 11, .7), e=finish(e, 2, 2, 1.0), f=finish(f, 2, 7, .8))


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
    V = 0.62 * thick + 0.12 * lumps + membrane * (0.22 + 0.34 * thick) - 0.5 * hollow
    V = ndi.gaussian_filter(V, 0.6 * SCALE)
    V -= 0.5 * np.clip(1 - D / (1.3 * SCALE), 0, 1)    # the very edge stays dark
    vals = V[M]
    layers = []
    for share in SHARE:
        B = (V > np.quantile(vals, 1 - share)) & M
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
    cells = dict(a=18, b=17, c=15, d=17, e=19, f=20)
    out = {}
    for i, (key, g) in enumerate(shapes().items()):
        out[key] = dict(d=path(g), layers=[path(l) for l in paint(g, 40 + i, cells[key])])
        print(key, round(g.area), len(out[key]['d']) + sum(map(len, out[key]['layers'])))
    head = """/*
 * fungusOptions.js — candidate fungus symbols (2026-12-12), workbench only.
 * MADE BY tools/art-pipeline/fungus_options.py. Do not edit by hand.
 */

export const FUNGUS_OPTIONS = """
    open(H + 'fungusOptions.js', 'w').write(head + json.dumps(out, indent=1).replace('"', "'") + '\n')
