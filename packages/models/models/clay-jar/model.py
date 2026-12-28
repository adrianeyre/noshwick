"""A tall clay storage jar with two handles, painted with blue lotus petals, in a ring of clay that holds it up."""

import math

from egypt import BLUE, RED
from garden import terracotta
from kit import paint
from shop import HERE, put


def build(kit):
    clay = terracotta("#c97a4c", "#e0a67c")
    put(kit, HERE, kit.lathe([(0.2, 0.0), (0.33, 0.0), (0.34, 0.05), (0.27, 0.17), (0.22, 0.17), (0.2, 0.0)], 40, sharp=60), clay, tint=0.35)
    line = [(0.0, 0.05), (0.13, 0.07), (0.25, 0.22), (0.345, 0.5), (0.36, 0.68), (0.31, 0.86), (0.19, 0.98), (0.155, 1.05), (0.165, 1.14), (0.205, 1.19), (0.19, 1.2), (0.14, 1.14), (0.13, 1.0), (0.0, 0.98)]
    put(kit, HERE, kit.lathe(line, 44, sharp=70), clay, tint=0.55)
    reach = lambda z: 0.25 + (z - 0.22) / 0.28 * 0.095 if z < 0.5 else (0.345 + (z - 0.5) / 0.18 * 0.015 if z < 0.68 else 0.36 - (z - 0.68) / 0.18 * 0.05)
    for z, colour in ((0.44, BLUE), (0.82, BLUE), (0.485, RED)):
        r = reach(z)
        put(kit, HERE, kit.lathe([(r - 0.01, z - 0.016), (r + 0.006, z - 0.014), (reach(z + 0.03) + 0.006, z + 0.016), (r - 0.01, z + 0.018)], 44, sharp=70), paint(colour, 0.6, edges=0), tint=0.5, density=0.7)
    # Petals hang all the way round.
    count = 14 if kit.detail != "low" else 7
    # The flat sides of a simpler jar would swallow petals that lie as close as on a round one.
    lift = kit.pick(0.005, 0.005, 0.022)
    for i in range(count):
        a, spread = 2 * math.pi * i / count, math.pi / count * 0.82
        rows = kit.pick(6, 4, 2)
        vertices, faces = [], []
        for k in range(rows + 1):
            t = k / rows
            z = 0.79 - 0.25 * t
            w = spread * math.cos(t * math.pi / 2) ** 0.7
            r = reach(z) + lift
            vertices += [(r * math.cos(a - w), r * math.sin(a - w), z), (r * math.cos(a), r * math.sin(a), z), (r * math.cos(a + w), r * math.sin(a + w), z)]
        faces = [(3 * k + j, 3 * k + 3 + j, 3 * k + 4 + j, 3 * k + 1 + j) for k in range(rows) for j in range(2)]
        put(kit, HERE, kit.mesh(vertices, faces), paint(BLUE if i % 2 else "#5fae8a", 0.6, edges=0), tint=0.5, density=0.7)
    for side in (-1, 1):
        put(kit, HERE, kit.tube([(side * 0.17, 0, 1.08), (side * 0.32, 0, 1.08), (side * 0.36, 0, 0.94), (side * 0.3, 0, 0.84)], [0.034, 0.03], 12, 12), clay, tint=0.6)
