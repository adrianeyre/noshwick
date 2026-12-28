"""A mobile scaffold tower: pale steel tubes, two decks, a ladder, a yellow guard rail and four wheels."""

import math

from building_site import beam, galvanised, iron, poles
from kit import metal, paint, plain, rubber, wood

X, Y = 1.05, 0.74
TOP = 4.45


def build(kit):
    zinc, yellow = galvanised(), paint("sunshine", 0.35, edges=0.45)
    corners = [(x, y) for x in (-X, X) for y in (-Y, Y)]
    poles(kit, [((x, y, 0.3), (x, y, TOP)) for x, y in corners], 0.045, zinc, (16, 9, 5), 0.55)
    # Rungs across both ends, close enough together to climb.
    rungs = kit.pick(12, 12, 6)
    poles(kit, [((x, -Y, 0.5 + 3.0 * i / (rungs - 1)), (x, Y, 0.5 + 3.0 * i / (rungs - 1))) for x in (-X, X) for i in range(rungs)], 0.026, zinc, (10, 6, 3), 0.5, capped=False)
    # Bars along the front and the back, and crossed braces.
    poles(kit, [((-X, y, z), (X, y, z)) for y in (-Y, Y) for z in (0.5, 1.95, 3.45)], 0.032, zinc, (12, 7, 4), 0.5)
    poles(kit, [((-X * way, y, z), (X * way, y, z + 1.4)) for y, way in ((-Y - 0.03, 1), (Y + 0.03, -1)) for z in (0.53, 1.98)], 0.028, paint("sky", 0.35), (12, 7, 4), 0.5)
    # Couplers where the tubes meet.
    if kit.detail != "low":
        first = None
        for x, y in corners:
            for z in (0.5, 1.95, 3.45):
                kit.add(kit.rod(0.066, 0.12, 14, 0.015), iron(), at=(x, y, z), tint=0.5, density=0.5)
    # Two decks of boards.
    for level, (z, start, count) in enumerate(((1.99, 0, 3), (3.49, 0, 5))):
        for i in range(count):
            y = -0.57 + 0.285 * i
            kit.add(kit.box((2.16, 0.27, 0.06), 0.014, 2, 0.002), wood(("oak", "#cf9a63")[(i + level) % 2]), at=(0, y, z), tint=0.35 + 0.1 * (i * 2 % 4))
            for side in (-1, 1):
                kit.add(kit.box((0.06, 0.276, 0.066), 0.014, 2), metal("steel", 0.34, 0.8), at=(side * 1.04, y, z), tint=0.5, density=0.7)
    # Yellow rails and toe boards round the top.
    for z in (3.95, 4.38):
        poles(kit, [((-X, y, z), (X, y, z)) for y in (-Y, Y)], 0.034, yellow, (12, 7, 4), 0.5)
        poles(kit, [((x, -Y, z), (x, Y, z)) for x in (-X, X)], 0.034, yellow, (12, 7, 4), 0.55)
    for y in (-Y, Y):
        kit.add(kit.box((2.1, 0.035, 0.17), 0.012, 2), yellow, at=(0, y * 0.985, 3.62), tint=0.6)
    for x in (-X, X):
        kit.add(kit.box((0.035, 1.46, 0.17), 0.012, 2), yellow, at=(x * 0.985, 0, 3.62), tint=0.6)
    # The ladder leans inside, up to the lower deck and on to the upper one.
    for (y1, z1), (y2, z2), x in (((0.4, 0.55), (0.52, 2.0), -0.45), ((0.45, 2.02), (0.62, 3.6), 0.5)):
        for side in (-0.2, 0.2):
            beam(kit, (x + side, y1, z1), (x + side, y2, z2), 0.04, 0.07, metal("steel", 0.3, 0.8), 0.012, 0.6)
        steps = kit.pick(6, 6, 3)
        poles(kit, [((x - 0.2, y1 + (y2 - y1) * (i + 0.5) / steps, z1 + (z2 - z1) * (i + 0.5) / steps), (x + 0.2, y1 + (y2 - y1) * (i + 0.5) / steps, z1 + (z2 - z1) * (i + 0.5) / steps)) for i in range(steps)], 0.02, metal("steel", 0.3, 0.8), (8, 5, 3), 0.5)
    # Castors with red brakes.
    for x, y in corners:
        kit.add(kit.rod(0.15, 0.09, 32, 0.03), rubber(), at=(x, y, 0.15), turn=(0, 90, 0), tint=0.5)
        kit.add(kit.rod(0.08, 0.1, 22, 0.015), paint("cream", 0.35), at=(x, y, 0.15), turn=(0, 90, 0), tint=0.6)
        kit.add(kit.box((0.16, 0.12, 0.05), 0.016, 2), iron(), at=(x, y, 0.33), tint=0.5)
        for side in (-0.066, 0.066):
            kit.add(kit.box((0.025, 0.09, 0.2), 0.008, 1), iron(), at=(x + side, y, 0.24), tint=0.5)
        kit.add(kit.box((0.09, 0.13, 0.03), 0.012, 2), paint("barn red", 0.3), at=(x, y - math.copysign(0.0, y) - 0.12, 0.3), turn=(18, 0, 0), tint=0.6)
    # A bucket on the top deck, and a tin of paint.
    kit.add(kit.lathe([(0.0, 0.0), (0.12, 0.0), (0.16, 0.28), (0.175, 0.285), (0.175, 0.3), (0.15, 0.3), (0.115, 0.04), (0.0, 0.04)], 32, sharp=50), paint("barn red", 0.35), at=(-0.62, -0.32, 3.52), tint=0.5)
    kit.add(kit.rod(0.12, 0.2, 28, 0.015), metal("steel", 0.3), at=(0.05, -0.42, 3.62), tint=0.5)
    kit.add(kit.rod(0.105, 0.21, 24, 0.004), plain("cream", 0.3), at=(0.05, -0.42, 3.62), tint=0.7)
