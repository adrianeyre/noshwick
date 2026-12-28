"""The Shipwreck: an old wooden ship that lies on its side in the sand, with a hole in its hull, a torn sail and coral all over it."""

import math

from mathutils import Matrix

from harbour import Hull, decking, pane, planks, rope
from kit import metal, plain, wood
from reef import ORANGE, PINK, SUN, TEAL, VIOLET, branches, coral
from shop import HERE, put, spot
from shore import sand, starfish
from snow import nub


def build(kit):
    oak, dark, gold = wood("#8d5c38"), wood("dark oak"), metal("#e0a63e", 0.3, 0.75)
    hull = Hull(kit, 6.9, 2.6, 3.0, nose=0.5, blunt=0.56, taper=0.2, belly=0.5, rake=0.14, lift=0.42, stern=0.5, back=0.06)
    strakes = hull.strakes(11)
    hull.skin([(0.5, planks("#7d5236")), (0.62, planks("#c2603f", True)), (0.72, planks("#d9a24a", True)), (1.0, planks("#8d5c38"))], 18, strakes)
    deck = 1.42
    hull.well(deck, planks("#a5744a"), decking("#b98a5a", 0.2, 0), 0.1, rows=3, mask=strakes)
    hull.cap(dark, 0.14, 0.09, 1.0, 0.05)
    # The holes: the dark inside shows between broken planks.
    for side, share, level, wide, high in ((1, 0.34, 0.5, 1.3, 0.95), (1, 0.66, 0.46, 0.9, 0.7), (-1, 0.5, 0.5, 1.2, 0.95)):
        b = hull.on(side, share, level, 0.012)
        ragged = [(-0.5, -0.1), (-0.34, 0.24), (-0.42, 0.42), (-0.1, 0.36), (0.02, 0.52), (0.2, 0.34), (0.5, 0.3), (0.36, 0.04), (0.5, -0.24), (0.16, -0.32), (0.04, -0.52), (-0.18, -0.34), (-0.44, -0.4)]
        put(kit, b @ spot(turn=(-90, 0, 0)), kit.plate([(x * wide, z * high) for x, z in ragged], 0.05, 0.01, 1), plain("#2f2330", 0.95), tint=0.1)
        for k, (x, z, long, turn) in enumerate(((-0.42, 0.1, 0.5, 14), (0.3, 0.26, 0.6, -10), (0.1, -0.3, 0.55, 8), (-0.24, -0.26, 0.4, -20), (0.42, -0.06, 0.36, 24))):
            put(kit, b @ spot((x * wide, z * high, 0.05), (0, 0, turn)), kit.box((long, 0.13, 0.06), 0.012, 1), oak, tint=0.35 + 0.12 * (k % 3))
    # The cabin at the stern has windows across it, and a gallery with gold trim.
    y = 2.45
    put(kit, HERE, kit.box((1.8, 1.5, 1.3), 0.06, 3), wood("#a5633f"), (0, y, 2.35), tint=0.5)
    put(kit, HERE, kit.box((2.06, 1.74, 0.13), 0.04, 3), dark, (0, y, 3.02), tint=0.5)
    for x in (-0.56, 0, 0.56):
        pane(kit, spot((x, y - 0.755, 2.5)), 0.4, 0.46, "#e0a63e", 0.07, 0.2)
        pane(kit, spot((x, y + 0.755, 2.5), (0, 0, 180)), 0.4, 0.46, "#e0a63e", 0.07, 0.2)
    for s in (-1, 1):
        pane(kit, spot((s * 0.905, y, 2.5), (0, 0, 90 * s)), 0.4, 0.46, "#e0a63e", 0.07, 0.2)
        for k in range(4):
            put(kit, HERE, kit.lathe([(0.0, 0.0), (0.045, 0.0), (0.03, 0.1), (0.05, 0.22), (0.03, 0.34), (0.045, 0.38), (0.0, 0.38)], 14, sharp=60), dark, (s * 0.92, y - 0.7 + 0.46 * k, 3.08), tint=0.6)
        put(kit, HERE, kit.box((0.08, 1.6, 0.08), 0.02, 2), dark, (s * 0.92, y, 3.48), tint=0.6)
    for x in (-0.6, 0.0, 0.6):
        put(kit, HERE, kit.tube([(x, y + 0.84, 3.02), (x, y + 0.84, 3.46)], [0.04, 0.04], 10, 1), dark, tint=0.6)
    put(kit, HERE, kit.box((1.92, 0.08, 0.08), 0.02, 2), dark, (0, y + 0.84, 3.48), tint=0.6)
    # The bowsprit, and a carved star at the bow.
    put(kit, HERE, kit.tube([(0, -2.6, 2.5), (0, -3.5, 3.0)], [0.11, 0.07], 14, 2), oak, tint=0.5)
    # One mast stands, with a yard, a torn sail and a crow's nest. The other is broken off.
    put(kit, HERE, kit.tube([(0, -0.35, 1.3), (0, -0.32, 6.0)], [0.15, 0.09], kit.pick(20, 14, 8), 4), oak, tint=0.5)
    put(kit, spot((0, -0.42, 4.55), (0, 6, 0)), kit.tube([(-1.75, 0, 0), (0, 0, 0.02), (1.75, 0, 0)], [0.06, 0.09, 0.06], 12, 6), oak, tint=0.6)
    put(kit, spot((0, -0.32, 5.2)), kit.lathe([(0.0, 0.0), (0.3, 0.0), (0.42, 0.42), (0.46, 0.44), (0.46, 0.5), (0.38, 0.5), (0.27, 0.06), (0.0, 0.06)], 28, sharp=50), oak, tint=0.45)
    n, m = kit.pick(26, 16, 9), kit.pick(18, 11, 6)
    vertices = []
    for j in range(m + 1):
        t = j / m
        for i in range(n + 1):
            u = -1 + 2 * i / n
            hem = 2.45 + 0.3 * math.sin(u * 7) + 0.32 * abs(math.sin(u * 3.1 + 0.6)) + 0.1 * math.sin(u * 17)
            z = 4.5 + (hem - 4.5) * t
            vertices.append((1.6 * u * (1 - 0.1 * t), -0.5 - 0.46 * math.sin(math.pi * min(1, t * 0.9)) * (1 - 0.5 * u * u), z))
    faces = [(j * (n + 1) + i, (j + 1) * (n + 1) + i, (j + 1) * (n + 1) + i + 1, j * (n + 1) + i + 1) for j in range(m) for i in range(n) if not (((i / n - 0.3) / 0.09) ** 2 + ((j / m - 0.45) / 0.14) ** 2 < 1 or ((i / n - 0.74) / 0.06) ** 2 + ((j / m - 0.68) / 0.1) ** 2 < 1)]
    sail = kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.035, "offset": 0}))
    put(kit, HERE, sail, plain("#ece0c4", 0.85, 26.0, 0.004), tint=0.55)
    put(kit, HERE, kit.tube([(0, 1.2, 1.3), (0.02, 1.22, 2.5)], [0.14, 0.12], 14, 1), oak, tint=0.5)
    for k in range(5):
        a = 1.257 * k
        put(kit, spot((0.02 + 0.07 * math.cos(a), 1.22 + 0.07 * math.sin(a), 2.46), (0, 0, 72 * k)), kit.plate([(-0.05, 0), (0.05, 0), (0.0, 0.22 + 0.06 * (k % 2))], 0.03, 0.006, 1), oak, tint=0.7)
    for s in (-1, 1):
        for y0 in (-1.1, 0.4):
            rope(kit, [(0, -0.33, 5.1), (s * 1.12, y0, 2.0)], 0.022, "#c9a873", 6, around=5)
        for z in (2.5, 3.0, 3.5, 4.0) if kit.detail != "low" else ():
            t = (5.1 - z) / 3.1
            rope(kit, [(s * 1.12 * t, -0.33 + (-1.1 + 0.33) * t, z), (s * 1.12 * t, -0.33 + (0.4 + 0.33) * t, z)], 0.014, "#c9a873", 3, around=5)
    # It lies along x, heeled over and with its bow up.
    tilt = Matrix.Translation((0.12, 0.1, -0.42)) @ Matrix.Rotation(math.radians(-90), 4, "Z") @ Matrix.Rotation(math.radians(-5), 4, "X") @ Matrix.Rotation(math.radians(9), 4, "Y")
    for part in kit.masters:
        part.data.transform(tilt)
        for v in part.data.vertices:
            v.co.z = max(v.co.z, 0.0)
    bank = [((x, y_, 0.0), (w, d, h)) for x, y_, w, d, h in ((-2.2, -0.9, 2.4, 1.5, 0.9), (0.0, -1.1, 3.0, 1.6, 0.8), (2.1, -0.9, 2.6, 1.5, 1.0), (-1.4, 1.0, 3.0, 1.7, 0.9), (1.5, 1.05, 3.2, 1.6, 0.9), (0, 0, 6.6, 2.6, 0.7))]
    drift = kit.blob(bank, 0.08, 9, kit.pick(3000, 1100, 260))
    for v in drift.vertices:
        v.co.z = max(0.0, v.co.z)
    put(kit, HERE, drift, sand("#efd9a4", "#d9b87e"), tint=0.5)
    look = [coral(c, bump=0.02) for c in (ORANGE, PINK, SUN, VIOLET, TEAL)]
    for i, (x, y_, z, s) in enumerate(((-2.7, -1.25, 0.2, 0.6), (-1.9, -1.55, 0.14, 0.42), (-0.4, -1.6, 0.2, 0.56), (0.9, -1.55, 0.18, 0.44), (2.5, -1.3, 0.2, 0.62), (3.0, -0.8, 0.2, 0.4), (-2.8, 1.2, 0.2, 0.6), (0.4, 1.5, 0.2, 0.6), (2.4, 1.3, 0.2, 0.5), (1.6, -1.6, 0.1, 0.3))):
        put(kit, HERE, nub(kit, (s, s, s * 0.95), kit.pick(22, 16, 9)), look[i % 5], (x, y_, z), tint=0.6)
    tips = coral("#fff0dc", "#ffffff", 0.005, 12.0)
    for x, y_, c, s, seed in ((-3.0, -0.7, 1, 1.3, 4), (3.1, -1.2, 3, 1.1, 8), (0.3, -1.62, 0, 0.8, 11), (-1.2, 1.5, 4, 1.2, 15)):
        branches(kit, spot((x, y_, 0.05)), look[c], s, 0.5, seed, 0.085 * s, 4, 1, tips)
    starfish(kit, spot((-1.2, -1.72, 0.13), (12, 0, 20)), 0.24, "#ee7f4b", False)
    put(kit, spot((1.9, -1.72, 0.16), (64, 0, 24)), kit.ring(0.24, 0.05, 26, 8), gold, tint=0.6)
