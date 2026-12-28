"""Scenery: a stretch of the terminal, with tall windows between cream piers and a gate below a yellow sign."""

import math

from airport import plane_sign
from city import glass, stone
from kit import metal, paint, plain
from school import lettering
from shop import put, spot


def build(kit):
    wall, blue, red, dark, chrome = plain("#f3e3c3", 0.75, 16.0, 0.002), paint("sky", 0.38, edges=0.4), paint("barn red", 0.36), plain("charcoal", 0.6), metal("steel", 0.28, 0.9)
    put(kit, spot((0, 0.4, 2.1)), kit.box((7.98, 0.4, 4.2), 0.03, 2), wall, tint=0.5)
    put(kit, spot((0, 0.26, 4.3)), kit.box((8.0, 0.76, 0.26), 0.06, 4), blue, tint=0.5)
    put(kit, spot((0, 0.05, 4.46)), kit.box((8.0, 1.1, 0.14), 0.05, 3), paint("cream", 0.4), tint=0.6)
    put(kit, spot((0, 0.14, 0.14)), kit.box((8.0, 0.2, 0.28), 0.04, 3), stone(), tint=0.5)
    for x in (-3.86, -1.3, 1.3, 3.86):
        put(kit, spot((x, 0.1, 2.1)), kit.box((0.28, 0.42, 4.1), 0.06, 4), paint("cream", 0.45), tint=0.6)
    # Two tall windows, each with a sky that a small aeroplane crosses.
    for side in (-1, 1):
        x = side * 2.58
        put(kit, spot((x, 0.19, 2.2)), kit.box((2.24, 0.06, 3.3), 0.02, 2), glass(), tint=0.6)
        for i in range(4):
            put(kit, spot((x - 1.14 + 0.76 * i, 0.13, 2.2)), kit.box((0.08, 0.14, 3.4), 0.022, 2), blue, tint=0.5)
        for z in (0.5, 1.5, 2.9, 3.9):
            put(kit, spot((x, 0.13, z)), kit.box((2.36, 0.13, 0.08), 0.022, 2), blue, tint=0.55)
        plane_sign(kit, spot((x + 0.02, 0.145, 2.2)), 0.72, paint("cream", 0.35), 0.02, 60 * side)
    # The gate: sliding doors, a mat and a sign.
    put(kit, spot((0, 0.12, 1.32)), kit.box((2.24, 0.24, 2.6), 0.05, 3), red, tint=0.5)
    for side in (-1, 1):
        put(kit, spot((side * 0.5, 0.0, 1.24)), kit.box((0.92, 0.06, 2.3), 0.03, 3), glass(), tint=0.6)
        put(kit, spot((side * 0.09, -0.05, 1.2)), kit.box((0.05, 0.07, 0.7), 0.02, 2), chrome, tint=0.6)
    put(kit, spot((0, -0.3, 0.03)), kit.box((1.9, 0.62, 0.06), 0.02, 2), plain("#6d6a78", 0.9, 60.0, 0.002), tint=0.5)
    put(kit, spot((0, -0.06, 3.26)), kit.box((2.1, 0.34, 0.86), 0.09, 5), paint("sunshine", 0.35), tint=0.6)
    plane_sign(kit, spot((-0.54, -0.245, 3.26)), 0.6, dark, 0.03, 45)
    lettering(kit, "1", spot((0.5, -0.245, 3.26)), 0.56, dark, 0.2, 0.03)
    for x in (-0.8, 0.8):
        put(kit, spot((x, 0.14, 3.26)), kit.rod(0.05, 0.4, 16, 0.01), chrome, turn=(90, 0, 0), tint=0.5)
