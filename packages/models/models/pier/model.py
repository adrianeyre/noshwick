"""A stretch of a seaside pier: a deck on iron legs, with a white railing, lamps and a bench."""

import math

from harbour import decking, railing
from kit import paint, plain
from shop import HERE, put, spot
from shore import CORAL, CREAM, SEA, SUN


def build(kit):
    iron, white = paint("#4d7a94", 0.45), paint(CREAM, 0.45)
    put(kit, HERE, kit.box((9.0, 2.4, 0.2), 0.03, 2), decking("#d9a868", 0.24, 0), (0, 0, 1.9), tint=0.5)
    put(kit, HERE, kit.box((9.0, 0.12, 0.34), 0.02, 2), white, (0, -1.22, 1.78), tint=0.5)
    for x in (-3.6, 0, 3.6):
        for y in (-0.95, 0.95):
            put(kit, HERE, kit.lathe([(0.0, 0.0), (0.24, 0.0), (0.2, 0.2), (0.14, 0.26), (0.13, 1.6), (0.22, 1.76), (0.0, 1.8)], 24, sharp=50), iron, (x, y, 0), tint=0.5)
        for s in (-1, 1):
            put(kit, HERE, kit.tube([(x, 0.95 * s, 0.4), (x, -0.95 * s, 1.6)], [0.045, 0.045], 10, 1), iron, tint=0.5)
    # Arches of iron between the legs.
    for a in (-3.6, 0.0):
        arc = [(a + 0.14 + 3.32 * i / 14, -1.0, 0.95 + 0.76 * math.sin(math.pi * i / 14)) for i in range(15)]
        put(kit, HERE, kit.tube(arc, [0.05, 0.05], 10, kit.pick(20, 14, 7)), iron, tint=0.6)
        for i in (3, 5, 9, 11) if kit.detail != "low" else ():
            put(kit, HERE, kit.tube([arc[i], (arc[i][0], -1.0, 1.78)], [0.03, 0.03], 8, 1), iron, tint=0.6)
    for x0, x1 in ((-4.5, 4.5),):
        n = kit.pick(12, 12, 6)
        line = [(x0 + (x1 - x0) * i / n, -1.12, 2.0) for i in range(n + 1)]
        railing(kit, line, white, 0.72, kit.pick(3, 3, 2), 0.035)
        railing(kit, [(p[0], 1.12, 2.0) for p in line[:: kit.pick(1, 2, 2)]], white, 0.72, 2, 0.035)
    for x in (-2.7, 2.7):
        b = spot((x, 0.0, 2.0))
        put(kit, b, kit.lathe([(0.0, 0.0), (0.18, 0.0), (0.16, 0.14), (0.08, 0.24), (0.06, 0.6), (0.05, 2.0), (0.0, 2.0)], 22, sharp=50), white, tint=0.5)
        put(kit, b, kit.lathe([(0.0, 1.98), (0.1, 2.0), (0.19, 2.24), (0.17, 2.4), (0.08, 2.5), (0.0, 2.52)], 24, sharp=60), paint("#fff0bd", 0.15, edges=0), tint=0.8)
        put(kit, b, kit.lathe([(0.0, 2.46), (0.2, 2.44), (0.12, 2.56), (0.03, 2.66), (0.0, 2.72)], 24, sharp=60), paint(CORAL, 0.4), tint=0.5)
    n = kit.pick(11, 11, 7)
    for i in range(n):
        t = (i + 0.5) / n
        x, z = -2.7 + 5.4 * t, 4.0 - 0.6 * math.sin(math.pi * t)
        put(kit, spot((x, 0, z)), kit.plate([(-0.18, 0), (0.0, -0.38), (0.18, 0)], 0.02, 0.006, 1), paint((CORAL, SUN, SEA)[i % 3], 0.7), tint=0.6)
    put(kit, HERE, kit.tube([(-2.7 + 5.4 * i / 12, 0, 4.0 - 0.6 * math.sin(math.pi * i / 12)) for i in range(13)], [0.018, 0.018], 6, 16), plain(CREAM, 0.8), density=0.6)
