"""A golden ankh, the sign for life, on a small stand. It opens a sealed door."""

import math

from egypt import BLUE, RED, glaze, gold, sandstone
from shop import HERE, put, spot


def build(kit):
    bright = gold(0.2)
    put(kit, HERE, kit.box((0.82, 0.52, 0.14), 0.03, 3), sandstone(), (0, 0, 0.07), tint=0.5)
    put(kit, HERE, kit.box((0.6, 0.38, 0.1), 0.025, 3), glaze(BLUE), (0, 0, 0.18), tint=0.5)

    def bar(points, radii, flat=0.62):
        shape = kit.tube(points, radii, 16, 10)
        for v in shape.vertices:
            v.co.y *= flat
        put(kit, HERE, shape, bright, tint=0.55, density=1.3)

    bar([(0, 0, 0.2), (0, 0, 0.45), (0, 0, 0.74)], [0.135, 0.09, 0.085])
    for side in (-1, 1):
        bar([(0, 0, 0.72), (side * 0.2, 0, 0.72), (side * 0.41, 0, 0.72)], [0.08, 0.09, 0.13])
    # The loop is a drop, wider at its top.
    loop = [(0, 0, 0.74), (-0.17, 0, 0.9), (-0.25, 0, 1.08), (-0.17, 0, 1.25), (0, 0, 1.31), (0.17, 0, 1.25), (0.25, 0, 1.08), (0.17, 0, 0.9), (0, 0, 0.74)]
    shape = kit.tube(loop, [0.075, 0.075], 16, 40)
    for v in shape.vertices:
        v.co.y *= 0.75
    put(kit, HERE, shape, bright, tint=0.55, density=1.3)
    for y in (-1, 1):
        put(kit, spot((0, y * 0.075, 0.72), (90, 0, 0)), kit.lathe([(0.0, 0.03), (0.05, 0.022), (0.075, 0.0), (0.075, -0.02), (0.0, -0.02)], 22), glaze(RED), tint=0.6)
        for x, z in ((-0.26, 0.72), (0.26, 0.72), (0, 0.5)) if kit.detail != "low" else ():
            put(kit, spot((x, y * 0.062, z), (90, 0, 0)), kit.ball((0.075, 0.075, 0.04), 14), glaze(), tint=0.6)
