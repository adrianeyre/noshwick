"""A painted farmhouse chair with a slatted back and a checked cushion."""

import math

from mathutils import Matrix

from kit import plain, wood
from kitchen import checked


def build(kit):
    blue, oak = wood("sky", painted=True), wood("oak", roughness=0.5)
    seat = 1.02
    kit.add(kit.box((1.3, 1.26, 0.13), 0.045, 4), oak, at=(0, -0.03, seat), tint=0.5)
    for x in (-1, 1):
        # Front legs taper; back legs run on up into the back, leaning.
        kit.add(kit.tube([(x * 0.57, -0.56, 0.0), (x * 0.52, -0.5, seat - 0.03)], [0.058, 0.088], segments=20, along=2), blue, tint=0.5)
        kit.add(kit.tube([(x * 0.57, 0.63, 0.0), (x * 0.54, 0.51, 0.55), (x * 0.54, 0.5, seat), (x * 0.55, 0.56, 1.7), (x * 0.56, 0.64, 2.2)], [0.06, 0.08, 0.085, 0.075, 0.065], segments=20, along=20), blue, tint=0.55)
        kit.add(kit.ball((0.17, 0.17, 0.17), 22), blue, at=(x * 0.56, 0.64, 2.215), tint=0.6)
        kit.add(kit.tube([(x * 0.555, -0.54, 0.4), (x * 0.555, 0.54, 0.4)], [0.042, 0.042], segments=14, along=2), blue, tint=0.45)
    for y, z in ((-0.53, 0.52), (0.53, 0.52)):
        kit.add(kit.tube([(-0.55, y, z), (0.55, y, z)], [0.042, 0.042], segments=14, along=2), blue, tint=0.45)
    # The back: a curved top rail, a lower rail and four slats.
    steps = kit.pick(14, 8, 4)
    for z, high, bend, y in ((2.0, 0.34, 0.09, 0.61), (1.32, 0.13, 0.04, 0.515)):
        top = [(-0.56 + 1.12 * i / steps, high / 2 + bend * math.sin(math.pi * i / steps)) for i in range(steps + 1)]
        low = [(0.56 - 1.12 * i / steps, -high / 2 + bend * 0.5 * math.sin(math.pi * i / steps)) for i in range(steps + 1)]
        kit.add(kit.plate([*top, *low], 0.085, 0.026, 3), blue, at=(0, y, z), turn=(-8, 0, 0), tint=0.6)
    for i in range(4):
        kit.add(kit.box((0.13, 0.05, 0.62), 0.018, 3), blue, at=(-0.33 + 0.22 * i, 0.555, 1.63), turn=(-8, 0, 0), tint=0.4 + 0.08 * i)
    if kit.detail != "low":
        heart = [(0.1 * math.sin(t) ** 3 * 1.05, 0.085 * math.cos(t) - 0.032 * math.cos(2 * t) - 0.013 * math.cos(3 * t)) for t in [2 * math.pi * i / 28 for i in range(28)]]
        kit.add(kit.plate(heart, 0.03, 0.01, 2), wood("barn red", painted=True), at=(0, 0.558, 2.03), turn=(-8, 0, 0), tint=0.6)
    # The cushion, tied to the back.
    kit.add(kit.box((1.08, 1.0, 0.17), 0.08, 5), checked(), at=(0, -0.07, seat + 0.125), tint=0.6)
    for x in (-0.52, 0.52):
        kit.add(kit.ball((0.12, 0.09, 0.09), 14), plain("barn red", 0.8), at=(x, 0.4, seat + 0.13), tint=0.5, density=0.8)
