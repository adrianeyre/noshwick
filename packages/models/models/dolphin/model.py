"""A blue dolphin that leaps from a splash of bubbles."""

import math

from kit import paint, plain
from reef import big_eyes, fin
from shop import HERE, put, spot
from snow import along, nub


def build(kit):
    blue = plain("#4f86b8", 0.32)
    # Its back arches, so the pale belly is painted by a second, lower skin.
    line = [((0, 1.5, 0.75), (0.24, 0.5, 0.26)), ((0, 1.1, 1.2), (0.5, 0.7, 0.52)), ((0, 0.45, 1.58), (0.8, 1.0, 0.82)), ((0, -0.35, 1.66), (0.86, 1.0, 0.86)), ((0, -0.98, 1.44), (0.72, 0.72, 0.7)), ((0, -1.32, 1.22), (0.52, 0.46, 0.46))]
    put(kit, HERE, kit.blob(along(line, 4), 0.03, 14, kit.pick(4200, 1500, 360)), blue, tint=0.55, grain=1)
    belly = [((0, y - 0.03, z - 0.1), (w * 0.86, d, h * 0.9)) for (_, y, z), (w, d, h) in line[1:-1]]
    put(kit, HERE, kit.blob(along(belly, 4), 0.03, 14, kit.pick(2400, 900, 220)), plain("#eef1ea", 0.35), tint=0.6, grain=1)
    put(kit, HERE, kit.blob(along([((0, -1.42, 1.08), (0.32, 0.34, 0.26)), ((0, -1.68, 0.92), (0.22, 0.28, 0.17))], 3), 0.016, 7, kit.pick(700, 260, 80)), blue, tint=0.6)
    big_eyes(kit, 0.265, -1.2, 1.38, 0.14, 26)
    for s in (-1, 1):
        put(kit, HERE, kit.tube([(s * 0.1, -1.74, 0.92), (s * 0.155, -1.5, 1.02), (s * 0.21, -1.32, 1.14)], [0.011, 0.011], 6, 8), plain("#34608a", 0.6), density=0.6)
        side = [(0.0, 0.16), (0.3, 0.06), (0.56, -0.24), (0.5, -0.32), (0.2, -0.2), (0.0, -0.14)]
        points = side if s > 0 else [(-x, y) for x, y in reversed(side)]
        put(kit, spot((s * 0.32, -0.62, 1.36), (-70, s * -30, 0)), kit.plate(points, 0.1, 0.04, 2), blue, tint=0.55)
        fluke = [(0.0, 0.1), (0.3, 0.02), (0.56, -0.26), (0.5, -0.33), (0.2, -0.24), (0.0, -0.14)]
        points = fluke if s > 0 else [(-x, y) for x, y in reversed(fluke)]
        put(kit, spot((0, 1.62, 0.6), (-140, 0, 0)), kit.plate(points, 0.1, 0.04, 2), blue, tint=0.55)
    fin(kit, spot((0, -0.02, 1.98), (-6, 0, 90)), [(-0.26, 0.0), (0.0, 0.26), (0.28, 0.5), (0.36, 0.46), (0.22, 0.2), (0.24, -0.06)], blue, 0.1)
    bubble = paint("#d3eef2", 0.06, edges=0.4)
    n = kit.pick(16, 13, 9)
    for i in range(n):
        a, q = i * 2.39996, 0.3 + 0.55 * math.sqrt(i / n)
        s = 0.42 - 0.24 * (i / n) + 0.06 * (i % 3)
        put(kit, HERE, nub(kit, (s, s, s), kit.pick(18, 12, 7)), bubble, (q * math.cos(a), 0.1 + 1.25 * q * math.sin(a), max(s * 0.46, 0.24 + 0.62 * (1 - i / n) - 0.1 * (i % 2))), tint=0.6, density=0.7)
