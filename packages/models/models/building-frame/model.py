"""The steel frame of a tall building that is going up: red columns and beams, concrete floors, and green netting."""

import math

from building_site import beam, concrete, netting, poles
from kit import paint, wood

XS, YS = (-5.6, -1.9, 1.9, 5.6), (-4.1, 0, 4.1)
STOREY = 3.1


def column(kit, look, x, y, low, high, tint=0.5):
    """An H column."""
    for side in (-1, 1):
        kit.add(kit.box((0.42, 0.07, high - low), 0.012, 1), look, at=(x, y + side * 0.18, (low + high) / 2), tint=tint)
    kit.add(kit.box((0.08, 0.32, high - low), 0.01, 1), look, at=(x, y, (low + high) / 2), tint=tint)


def build(kit):
    red, floor, yellow = paint("#c4483a", 0.48, edges=0.6), concrete(), paint("sunshine", 0.4)
    kit.add(kit.box((11.9, 8.9, 0.3), 0.05, 2), floor, at=(0, 0, 0.15), tint=0.45)
    for i, x in enumerate(XS):
        for k, y in enumerate(YS):
            # The right-hand end hasn't reached the top yet.
            high = 4 * STOREY + 0.55 if i < 2 else 3 * STOREY + (1.3 if (i + k) % 2 else 0.6)
            column(kit, red, x, y, 0.3, high, 0.4 + 0.05 * ((i + k * 2) % 5))
            kit.add(kit.box((0.8, 0.8, 0.1), 0.02, 1), red, at=(x, y, 0.34), tint=0.5)
    for level in (1, 2, 3, 4):
        z = 0.3 + STOREY * level
        ends = XS if level < 4 else XS[:2]
        for y in YS:
            for a, b in zip(ends, ends[1:]):
                beam(kit, (a, y, z - 0.18), (b, y, z - 0.18), 0.3, 0.4, red, 0.015, 0.5)
        for x in ends:
            for a, b in zip(YS, YS[1:]):
                beam(kit, (x, a, z - 0.18), (x, b, z - 0.18), 0.3, 0.4, red, 0.015, 0.55)
        if level < 4:
            wide = 11.7 if level < 3 else 7.8
            kit.add(kit.box((wide, 8.7, 0.24), 0.04, 2), floor, at=(-(11.7 - wide) / 2, 0, z + 0.12), tint=0.5)
        if level < 3:
            # Rails along every open edge.
            for high in (0.75, 1.2):
                poles(kit, [((-5.75, y, z + high), (5.75, y, z + high)) for y in (-4.25, 4.25)], 0.05, yellow, (8, 5, 3), 0.5)
                poles(kit, [((x, -4.25, z + high), (x, 4.25, z + high)) for x in (-5.75, 5.75)], 0.05, yellow, (8, 5, 3), 0.5)
    # Cross braces, and netting over part of the front and the left side.
    poles(kit, [((-1.9, 4.1, 0.4), (1.9, 4.1, 3.0)), ((1.9, 4.1, 0.4), (-1.9, 4.1, 3.0)), ((1.9, -4.1, 3.6), (5.6, -4.1, 6.2)), ((5.6, -4.1, 3.6), (1.9, -4.1, 6.2))], 0.07, red, (9, 6, 4), 0.5)
    look = netting(gap=0.2)
    kit.add(kit.box((3.6, 0.05, 6.0), 0.02, 1), look, at=(-3.75, -4.38, 3.5 + 2.9), tint=0.5)
    kit.add(kit.box((0.05, 8.3, 6.0), 0.02, 1), look, at=(-5.92, 0, 3.5 + 2.9), tint=0.55)
    # Things on the floors: bricks, planks and a wall that has been started.
    for i, (x, y, level, size, colour) in enumerate(((3.6, -2.8, 1, (1.3, 0.9, 0.9), "#c4644a"), (0.0, -3.2, 2, (1.1, 0.9, 0.7), "#c4644a"), (3.8, 1.5, 2, (1.2, 1.0, 1.0), "#cfc7b8"))):
        kit.add(kit.box(size, 0.04, 2), paint(colour, 0.85, edges=0.5), at=(x, y, 0.54 + STOREY * level + size[2] / 2), tint=0.5)
    kit.add(kit.box((3.3, 0.26, 1.7), 0.02, 1), paint("#c4644a", 0.85, edges=0.5), at=(0, -4.1, 1.15), tint=0.45)
    kit.add(kit.box((2.2, 0.26, 0.7), 0.02, 1), paint("#c4644a", 0.85, edges=0.5), at=(-0.55, -4.1, 2.35), tint=0.5)
    for i in range(4):
        kit.add(kit.box((3.0, 0.3, 0.09), 0.015, 1), wood("oak"), at=(2.4 + 0.05 * i, 3.0 - 0.02 * i, 0.6 + STOREY + 0.1 * i), turn=(0, 0, 3 * (-1) ** i), tint=0.4 + 0.08 * i)
