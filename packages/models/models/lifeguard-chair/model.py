"""A lifeguard's high chair with a ladder, a sunshade, a lifebelt and a red and yellow flag."""

import math

from city import awning
from harbour import life_ring
from kit import paint, plain, wood
from shop import HERE, put, spot
from shore import CORAL, CREAM, SUN


def build(kit):
    white, red = paint(CREAM, 0.5), paint(CORAL, 0.4)
    for sx in (-1, 1):
        for sy in (-1, 1):
            put(kit, HERE, kit.tube([(sx * 0.92, sy * 0.9 + 0.06, 0), (sx * 0.58, sy * 0.5 + 0.06, 1.95)], [0.07, 0.07], 8, 1), white, tint=0.5)
        put(kit, spot((sx * 0.76, 0.06, 0.98)), kit.box((0.08, 1.36, 0.1), 0.02, 2), white, tint=0.5)
        put(kit, HERE, kit.box((0.08, 1.0, 0.08), 0.02, 2), red, (sx * 0.58, 0.0, 2.5), tint=0.5)
        put(kit, HERE, kit.box((0.08, 0.08, 0.6), 0.02, 2), white, (sx * 0.58, -0.44, 2.2), tint=0.5)
        put(kit, HERE, kit.tube([(sx * 0.58, 0.52, 1.95), (sx * 0.58, 0.56, 3.5)], [0.05, 0.05], 8, 1), white, tint=0.5)
        put(kit, HERE, kit.tube([(sx * 0.58, 0.55, 3.0), (sx * 0.58, -0.55, 3.2)], [0.03, 0.03], 8, 1), white, tint=0.5)
    put(kit, HERE, kit.box((1.36, 1.24, 0.12), 0.03, 2), white, (0, 0.04, 1.98), tint=0.6)
    put(kit, HERE, kit.box((1.1, 0.9, 0.12), 0.04, 3), red, (0, -0.0, 2.1), tint=0.6)
    for z in (2.36, 2.62, 2.88):
        put(kit, HERE, kit.box((1.1, 0.06, 0.2), 0.02, 2), red, (0, 0.52, z), tint=0.6)
    for i in range(6):
        z = 0.24 + 0.3 * i
        put(kit, HERE, kit.box((0.7, 0.09, 0.07), 0.02, 2), white, (0, -0.86 + 0.2 * z, z), tint=0.6)
    for sx in (-0.36, 0.36):
        put(kit, HERE, kit.tube([(sx, -0.9, 0), (sx, -0.48, 1.98)], [0.04, 0.04], 8, 1), white, tint=0.5)
    awning(kit, 1.5, 1.35, 0.32, (0, 0.62, 3.56), SUN, CREAM, 0.25)
    life_ring(kit, spot((-0.795, -0.06, 1.42), (90, 0, -80)), 0.34, 0.11, 40)
    put(kit, HERE, kit.tube([(0.84, 0.72, 0), (0.84, 0.72, 3.3)], [0.028, 0.024], 8, 1), white, tint=0.5)
    for z, colour in ((3.12, CORAL), (2.86, SUN)):
        put(kit, spot((0.84, 0.74, z), (0, 0, 176)), kit.box((0.62, 0.025, 0.26), 0.008, 1), paint(colour, 0.6), (0.31, 0, 0), tint=0.6)
