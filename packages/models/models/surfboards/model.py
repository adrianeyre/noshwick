"""Three painted surfboards that stand in a wooden rack."""

import math

from harbour import rounded
from kit import paint, plain, wood
from shop import HERE, put, spot
from shore import CORAL, CREAM, SEA, SUN
from snow import nub
from stoneage import outline


def build(kit):
    oak = wood("#c58d52")
    for y in (-0.34, 0.34):
        put(kit, HERE, kit.box((2.2, 0.1, 0.12), 0.02, 2), oak, (0, y, 0.12), tint=0.5)
        put(kit, HERE, kit.box((2.2, 0.08, 0.1), 0.02, 2), oak, (0, y * 0.42, 1.02), tint=0.5)
    for x in (-1.04, 1.04):
        put(kit, HERE, kit.box((0.12, 0.86, 0.1), 0.02, 2), oak, (x, 0, 0.06), tint=0.4)
        for y in (-1, 1):
            put(kit, spot((x, y * 0.25, 0.55), (y * 10.5, 0, 0)), kit.box((0.1, 0.1, 1.02), 0.02, 2), oak, tint=0.5)
    put(kit, HERE, kit.box((1.94, 0.6, 0.06), 0.02, 2), oak, (0, 0, 0.15), tint=0.5)
    shape = [(0, 0.0), (0.16, 0.05), (0.27, 0.5), (0.29, 1.1), (0.2, 1.75), (0, 2.18), (-0.2, 1.75), (-0.29, 1.1), (-0.27, 0.5), (-0.16, 0.05)]
    for i, (x, colour, mark, lean) in enumerate(((-0.68, SEA, SUN, -2), (0.0, CREAM, CORAL, 0), (0.68, SUN, SEA, 2))):
        b = spot((x, 0, 0.18), (0, lean, 0))
        put(kit, b, kit.plate(outline(shape, kit.pick(5, 3, 1)), 0.09, 0.04, 3), paint(colour, 0.22, edges=0), tint=0.55)
        put(kit, b, kit.box((0.035, 0.1, 1.96), 0.01, 1), paint("#c58d52", 0.4), (0, 0, 1.04), tint=0.5)
        look = paint(mark, 0.25, edges=0)
        for side in (-1, 1):
            if i == 0:
                put(kit, b @ spot((0, side * 0.047, 1.5), (90, 0, 0)), kit.rod(0.15, 0.012, 26, 0.004), look, tint=0.6)
            elif i == 1:
                for z in (0.62, 0.84, 1.5):
                    put(kit, b @ spot((0, side * 0.047, z)), kit.box((0.5 if z > 1 else 0.54, 0.012, 0.11), 0.005, 1), look, tint=0.6)
            else:
                for z in (0.7, 0.95, 1.2):
                    put(kit, b @ spot((0, side * 0.047, z)), kit.plate([(-0.22, 0), (0, 0.17), (0.22, 0), (0.22, 0.09), (0, 0.26), (-0.22, 0.09)], 0.012, 0.004, 1), look, tint=0.6)
        fin = [(0, 0), (0.16, -0.04), (0.15, 0.1), (0.0, 0.2)]
        put(kit, b @ spot((0, 0.05, 0.16), (0, 0, 90)), kit.plate(fin, 0.022, 0.008, 1), paint("charcoal", 0.3), tint=0.5)
