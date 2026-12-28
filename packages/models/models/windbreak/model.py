"""A striped windbreak on wooden poles, pushed into the sand, with a mallet."""

import math

from bedroom import bands
from kit import plain, wood
from shop import HERE, put, spot
from shore import CORAL, CREAM, SUN, sand


def build(kit):
    oak = wood("#c58d52")
    places = [(-1.42, -0.18), (-0.48, 0.16), (0.48, -0.16), (1.42, 0.18)]
    for x, y in places:
        put(kit, spot((x, y, 0), (0, 2 * x, 0)), kit.tube([(0, 0, 0), (0, 0, 1.36)], [0.034, 0.034], 12, 1), oak, tint=0.5)
        put(kit, spot((x + 1.36 * math.sin(math.radians(2 * x)), y, 1.36)), kit.ball((0.09, 0.09, 0.07), 14), oak, tint=0.6)
        put(kit, spot((x, y, 0)), kit.lathe([(0.0, 0.1), (0.07, 0.08), (0.15, 0.02), (0.18, 0.0), (0.0, 0.0)], 22, sharp=80), sand(), tint=0.5)
    n = kit.pick(40, 24, 12)
    vertices = []
    for i in range(n + 1):
        t = i / n
        k = min(2, int(t * 3))
        f = t * 3 - k
        (x0, y0), (x1, y1) = places[k], places[k + 1]
        belly = 0.1 * math.sin(math.pi * f)
        x, y = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + belly
        for z in (0.2, 0.72, 1.24):
            vertices.append((x * (1 + 0.026 * z), y + (0.02 if z == 0.72 else 0), z))
    faces = [(i * 3 + j, (i + 1) * 3 + j, (i + 1) * 3 + j + 1, i * 3 + j + 1) for i in range(n) for j in range(2)]
    put(kit, HERE, kit.modified(kit.mesh(vertices, faces), ("SOLIDIFY", {"thickness": 0.03, "offset": 0})), bands(CORAL, SUN, 0.62, 0.5), tint=0.55)
    b = spot((0.96, -0.13, 0.07), (0, 0, 14))
    put(kit, b, kit.tube([(-0.26, 0, 0), (0.2, 0, 0.02)], [0.026, 0.026], 10, 1), oak, tint=0.5)
    put(kit, b @ spot((0.22, 0, 0.02), (90, 0, 0)), kit.rod(0.075, 0.24, 20, 0.015), wood("dark oak"), tint=0.5)
