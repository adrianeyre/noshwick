"""A house of plastered mud brick with a flat roof, a stair up its side, a reed awning, jars and sleeping mats."""

import math

from bedroom import wicker
from egypt import BLUE, RED, battered, frieze, mudbrick
from garden import terracotta
from kit import paint, plain, wood
from shop import HERE, put, spot, stock


def build(kit):
    wall, oak, dark = mudbrick(), wood("oak"), wood("dark oak")
    battered(kit, spot((-0.22, 0.12, 0)), 2.66, 2.6, 2.1, 0.035, wall, 0.09)
    # The parapet round the roof.
    w, d = 2.52, 2.46
    for x, y, a, b in ((0, -1, w, 0.17), (0, 1, w, 0.17), (-1, 0, 0.17, d - 0.3), (1, 0, 0.17, d - 0.3)):
        put(kit, HERE, kit.box((a, b, 0.32), 0.05, 3), wall, (-0.22 + x * (w / 2 - 0.085), 0.12 + y * (d / 2 - 0.085), 2.24), tint=0.55)
    front = 0.12 - 1.3
    for x in (-1.2, -0.7, -0.2, 0.3, 0.76):
        put(kit, spot((x, front + 0.02, 1.92), (90, 0, 0)), kit.rod(0.065, 0.22, 12, 0.015), dark, tint=0.5)
    # A door with a painted frame.
    put(kit, spot((-0.62, front + 0.02, 0.66)), kit.box((0.86, 0.1, 1.36), 0.03, 2), paint(BLUE, 0.6), tint=0.5)
    put(kit, spot((-0.62, front - 0.02, 0.62)), kit.box((0.64, 0.08, 1.24), 0.02, 2), oak, tint=0.5)
    for z in (0.28, 0.66, 1.04) if kit.detail != "low" else ():
        put(kit, spot((-0.62, front - 0.065, z)), kit.box((0.6, 0.03, 0.08), 0.01, 1), dark, tint=0.5)
    frieze(kit, spot((-0.62, front + 0.0, 1.48), (-2, 0, 0)), 0.94, 0.18, (BLUE, RED))
    # High small windows with bars.
    for base in (spot((0.42, front + 0.045, 1.36), (-2, 0, 0)), spot((-1.52, 0.3, 1.4), (0, 0, -90)), spot((-0.5, 1.385, 1.4), (0, 0, 180)), spot((0.4, 1.385, 1.4), (0, 0, 180))):
        put(kit, base, kit.box((0.5, 0.08, 0.4), 0.03, 2), mudbrick("#b47f4c", "#c8945c"), tint=0.5)
        put(kit, base, kit.box((0.38, 0.1, 0.28), 0.01, 1), plain("#4a3540", 0.9), tint=0.3)
        for x in (-0.1, 0.0, 0.1) if kit.detail != "low" else ():
            put(kit, base, kit.box((0.035, 0.12, 0.28), 0.01, 1), oak, (x, 0, 0), tint=0.5)
    # The stair climbs along the right side to the roof.
    steps = 9
    for i in range(steps):
        high = 2.08 * (i + 1) / steps
        put(kit, HERE, kit.box((0.52, 0.29, high), 0.03, 2), wall, (1.38, -1.12 + 0.27 * i, high / 2), tint=0.4 + 0.06 * (i % 3))
    # On the roof: an awning of reeds, a mat, and jars.
    for x, y in ((-1.2, 0.2), (0.7, 0.2), (-1.2, 1.1), (0.7, 1.1)):
        put(kit, HERE, kit.tube([(x, y, 2.1), (x, y, 2.76 + 0.1 * (y > 0.5))], [0.04, 0.036], 8, 1), oak, tint=0.5)
    put(kit, spot((-0.25, 0.65, 2.84), (6, 0, 0)), kit.box((2.2, 1.16, 0.06), 0.02, 2), wicker("#c9a254"), tint=0.5)
    put(kit, spot((-0.1, -0.5, 2.12), (0, 0, 8)), kit.box((1.1, 0.56, 0.05), 0.02, 2), plain(RED, 0.9, 50.0, 0.002), tint=0.5)
    clay = terracotta("#c97a4c", "#e0a67c")

    def jar(b):
        put(kit, b, kit.lathe([(0.0, 0.0), (0.09, 0.0), (0.17, 0.2), (0.16, 0.34), (0.08, 0.44), (0.1, 0.5), (0.07, 0.5), (0.05, 0.42), (0.0, 0.4)], 26, sharp=60), clay, tint=0.5)

    stock(kit, jar, [spot((-1.2, -0.75, 2.09)), spot((0.55, -0.85, 2.09), size=0.8), spot((0.26, front - 0.24, 0), size=1.12), spot((0.62, front - 0.2, 0), size=0.86)])
    put(kit, spot((0.42, front - 0.05, 0.03)), kit.box((0.9, 0.62, 0.06), 0.02, 2), wall, tint=0.3)
