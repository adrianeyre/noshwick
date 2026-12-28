"""The Great Pyramid as it was when new: courses of stone under smooth white casing, a golden tip, and a doorway with statues."""

import math
import random

from egypt import BLUE, GOLD, RED, cavetto, frieze, gold, sand, sandstone, sign
from kit import paint, plain, wood
from shop import HERE, put, spot, stock


def build(kit):
    shuffle = random.Random(21)
    core, casing = sandstone("#e0b77a", "#c4965a"), sandstone("#f4e6c6", "#e3cda0", 2.6, 0.006)
    half, high = 2.86, 5.05
    put(kit, HERE, kit.box((5.86, 5.86, 0.24), 0.05, 2), core, (0, 0, 0.12), tint=0.4)
    base = 0.24
    courses = 15
    step = high / (courses + 1.6)
    reach = lambda z: half * 0.955 * (1 - (z - base) / high)
    # The courses, block by block. Each block is its own height and depth, so the edges catch the light.
    for i in range(courses):
        z = base + step * i
        r = reach(z)
        put(kit, HERE, kit.box((2 * r - 0.12, 2 * r - 0.12, step + 0.03), 0.02, 1), core, (0, 0, z + step / 2), tint=0.25)
        if kit.detail == "low":
            continue
        count = max(2, round(2 * r / kit.pick(0.52, 0.8, 1.0)))
        wide = 2 * r / count
        for side in range(4):
            for k in range(count):
                if side % 2 and k in (0, count - 1):
                    continue
                out = shuffle.uniform(0.0, 0.035)
                along = -r + wide * (k + 0.5) + (0 if k in (0, count - 1) else shuffle.uniform(-0.03, 0.03))
                put(kit, spot((0, 0, z), (0, 0, 90 * side)), kit.box((wide - 0.022, 0.34, step - 0.016), 0.022, kit.pick(2, 1, 1)), core, (along, -r + 0.17 - out, step / 2), tint=shuffle.uniform(0.25, 0.8), density=0.85)
    # Smooth casing still covers the top part. Its lower edge is broken where stones are missing.
    start = base + step * 9
    ring = []
    steps = kit.pick(7, 7, 4)
    for side in range(4):
        for k in range(steps):
            t = -1 + 2 * k / steps
            drop = 0.0 if k == 0 else shuffle.choice((0.0, step, step, step * 2, -step))
            z = start - drop
            r = half * (1 - (z - base) / high) + 0.16
            x, y = t * r, -r
            for _ in range(side):
                x, y = -y, x
            ring.append((x, y, z))
    tip = (0, 0, base + high * (1 + 0.16 / half))
    vertices = ring + [(x * 0.94, y * 0.94, z) for x, y, z in ring] + [tip]
    n = len(ring)
    faces = [(k, (k + 1) % n, 2 * n) for k in range(n)] + [((k + 1) % n, k, n + k, n + (k + 1) % n) for k in range(n)]
    data = kit.mesh(vertices, faces, smooth=False)
    put(kit, HERE, data, casing, tint=0.6, density=1.2)
    top = 0.34
    cap = kit.mesh([(-top, -top, 0), (top, -top, 0), (top, top, 0), (-top, top, 0), (0, 0, high * top / half + 0.04)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (3, 2, 1, 0)], smooth=False)
    put(kit, spot((0, 0, base + high * (1 - (top - 0.16) / half) + 0.03)), cap, gold(0.2), tint=0.6)
    # A doorway at the front, with a painted frame and a stair.
    y = -2.3
    put(kit, HERE, kit.box((1.5, 1.0, 1.5), 0.05, 2), casing, (0, y, base + 0.75), tint=0.5)
    cavetto(kit, spot((0, y, base + 1.5)), 1.46, 0.94, 0.26, 0.1)
    put(kit, HERE, kit.box((0.72, 0.06, 1.06), 0.02, 1), plain("#4a3540", 0.95), (0, y - 0.49, base + 0.56), tint=0.2)
    for side in (-1, 1):
        put(kit, HERE, kit.box((0.17, 0.12, 1.12), 0.02, 2), paint(BLUE, 0.55), (side * 0.44, y - 0.5, base + 0.56), tint=0.5)
        if kit.detail != "low":
            for i, kind in enumerate(("lotus", "sun", "papyrus")):
                sign(kit, spot((side * 0.63, y - 0.506, base + 0.3 + 0.36 * i)), kind, 0.2)
    put(kit, HERE, kit.box((1.06, 0.12, 0.2), 0.02, 2), paint(GOLD, 0.45), (0, y - 0.5, base + 1.22), tint=0.5)
    if kit.detail != "low":
        sign(kit, spot((0, y - 0.565, base + 1.22)), "eye", 0.17)
    for i in range(2):
        put(kit, HERE, kit.box((1.1 - 0.1 * i, 0.22, 0.12), 0.02, 2), casing, (0, y - 0.62 + 0.13 * i - 0.02, 0.06 + 0.12 * i), tint=0.5)
    # Sand has drifted against its foot.
    lumps = []
    for side in range(4):
        for k in range(9):
            along = -2.55 + 5.1 * k / 8
            if side == 0 and abs(along) < 0.9:
                continue
            x, yy = along, -2.72
            for _ in range(side):
                x, yy = -yy, x
            size = 0.55 + 0.25 * math.sin(k * 2.2 + side * 1.7)
            lumps.append(((x, yy, 0.02), (0.8, 0.8, max(0.3, size))))
    shape = [(tuple(max(-2.62, min(2.62, v)) if i < 2 else v for i, v in enumerate(c)), s) for c, s in lumps]
    sand(kit, HERE, shape, (4200, 1500, 420), 0.055)
