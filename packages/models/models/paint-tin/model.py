"""An open tin of orange paint with drips down its side and a brush across the top."""

import math
import random

from mathutils import Matrix

from kit import metal, paint, plain, wood
from shop import put, spot


def build(kit):
    steel, colour = metal("steel", 0.3, 0.8), paint("pumpkin", 0.14, edges=0)
    body = [(0.0, 0.0), (0.3, 0.0), (0.33, 0.012), (0.335, 0.035), (0.318, 0.055), (0.318, 0.6), (0.335, 0.62), (0.338, 0.65), (0.318, 0.668), (0.29, 0.66), (0.285, 0.6), (0.285, 0.5)]
    kit.add(kit.lathe(body if kit.detail != "low" else [(0.0, 0.0), (0.335, 0.0), (0.318, 0.055), (0.318, 0.6), (0.338, 0.65), (0.288, 0.66), (0.285, 0.55)], 48, sharp=70), steel, tint=0.55)
    kit.add(kit.lathe([(0.32, 0.1), (0.326, 0.106), (0.326, 0.5), (0.32, 0.506)], 56, sharp=70), paint("cream", 0.5), tint=0.6)
    kit.add(kit.lathe([(0.326, 0.17), (0.331, 0.174), (0.331, 0.29), (0.326, 0.294)], 56, sharp=70), paint("sky", 0.45), tint=0.5)
    # A round picture of the colour on the front and the back.
    for turn in (0, 180):
        base = Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((0, -0.314, 0.3))
        put(kit, base, kit.rod(0.12, 0.05, 36, 0.012), paint("cream", 0.45), turn=(90, 0, 0), tint=0.65)
        put(kit, base, kit.rod(0.09, 0.066, 32, 0.012), colour, turn=(90, 0, 0), tint=0.5)
    # The paint inside, and what has run over the rim.
    kit.add(kit.lathe([(0.0, 0.605), (0.2, 0.606), (0.284, 0.612), (0.288, 0.62)], 48), colour, tint=0.5)
    shuffle = random.Random(4)
    for i, (angle, long) in enumerate(((-120, 0.3), (-104, 0.17), (-88, 0.38), (-73, 0.12), (-60, 0.22), (20, 0.2), (36, 0.33), (150, 0.16))):
        if kit.detail == "low" and i % 2:
            continue
        a, thick = math.radians(angle), 0.026 + 0.012 * shuffle.random()
        at = lambda r, z: (r * math.cos(a), r * math.sin(a), z)
        kit.add(kit.tube([at(0.27, 0.64), at(0.318, 0.682), at(0.343, 0.64), at(0.338, 0.6 - long * 0.5), at(0.336, 0.6 - long)], [thick * 1.1, thick * 1.2, thick, thick * 0.8, thick * 1.05], segments=10, along=12), colour, tint=0.5)
        if kit.detail == "low":
            continue
        kit.add(kit.ball((thick * 2.5, thick * 2.5, thick * 3.2), 12), colour, at=at(0.335, 0.6 - long), tint=0.5)
    # A wire handle that hangs down at the back.
    handle = [(0.345 * math.cos(math.pi * i / 8), 0.09 + 0.3 * math.sin(math.pi * i / 8) * 0.9, 0.56 - 0.2 * math.sin(math.pi * i / 8)) for i in range(9)]
    kit.add(kit.tube(handle, [0.012, 0.012], segments=7, along=18), steel, tint=0.6)
    for side in (-1, 1):
        kit.add(kit.rod(0.032, 0.04, 14, 0.01), steel, at=(side * 0.332, 0.09, 0.56), turn=(0, 90, 0), tint=0.6)
    # The brush lies across the rim, with wet bristles.
    brush = spot((0.02, -0.01, 0.72), (0, 0, 33))
    put(kit, brush, kit.tube([(-0.31, 0, 0.0), (-0.2, 0, 0.012), (-0.06, 0, 0.0), (0.05, 0, 0.0)], [0.022, 0.034, 0.024, 0.04], segments=12, along=10), wood("oak"), tint=0.6)
    put(kit, brush, kit.box((0.1, 0.17, 0.075), 0.014, 2), steel, (0.085, 0, 0), tint=0.6)
    put(kit, brush, kit.box((0.13, 0.155, 0.06), 0.022, 3), plain("#6b4a34", 0.8), (0.18, 0, 0), tint=0.5)
    put(kit, brush, kit.box((0.09, 0.166, 0.07), 0.03, 4), colour, (0.265, 0, -0.002), tint=0.5)
