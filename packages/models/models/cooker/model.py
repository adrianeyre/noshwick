"""A cream cooker with a hob, two pans, a clock and a pie in its oven."""

import math

from mathutils import Matrix

from city import glass
from kit import paint, plain
from kitchen import burner, cast_iron, ceramic, chrome, crumb, enamel, feet, handle, knob, oven_door, pot, splashback, towel, upright


def build(kit):
    cream, red, steel, iron = enamel("cream"), enamel("barn red"), chrome(), cast_iron()
    front, hob = -1.2, 2.32
    feet(kit, 2.8, 2.3, high=0.16)
    kit.add(kit.box((3.0, 2.5, 2.08), 0.1, 5), cream, at=(0, 0.06, 1.2), tint=0.5)
    kit.add(kit.box((3.06, 2.6, 0.12), 0.05, 4), red, at=(0, 0.04, hob - 0.06), tint=0.55)
    kit.add(kit.box((2.76, 2.1, 0.04), 0.015, 2), iron, at=(0, 0.0, hob + 0.01), tint=0.4)
    spots = [(-0.7, -0.5), (0.7, -0.5), (-0.7, 0.55), (0.7, 0.55)]
    for x, y in spots:
        burner(kit, (x, y, hob + 0.02), 0.4)
    top = hob + 0.16
    pot(kit, (-0.7, 0.5, top), 0.48, 0.42, "sky")
    # A frying pan with a pancake.
    kit.add(kit.lathe([(0.0, 0.0), (0.38, 0.0), (0.5, 0.13), (0.485, 0.14), (0.37, 0.035), (0.0, 0.03)], 48, sharp=45), iron, at=(0.7, -0.45, top), tint=0.5)
    kit.add(kit.lathe([(0.0, 0.075), (0.27, 0.07), (0.3, 0.05), (0.29, 0.03)], 40, sharp=70), crumb("#f0c069", "#c9812f"), at=(0.7, -0.45, top), mask=0.45, tint=0.6)
    kit.add(kit.box((0.13, 0.12, 0.05), 0.02, 3), paint("sunshine", 0.3, edges=0), at=(0.72, -0.42, top + 0.095), turn=(0, 0, 25), tint=0.7, density=0.7)
    kit.add(kit.tube([(0.98, -0.1, top + 0.13), (1.12, 0.1, top + 0.18), (1.3, 0.36, top + 0.2)], [0.045, 0.06, 0.055], segments=16, along=12), red, tint=0.6)
    # The front: a panel with five knobs, then the oven and a drawer.
    kit.add(kit.box((2.9, 0.12, 0.36), 0.05, 4), red, at=(0, front, 2.02), tint=0.55)
    for i in range(5):
        if i != 2:
            knob(kit, upright((-1.12 + 0.56 * i, front - 0.055, 2.02)), 0.12, ceramic(), "barn red")
    kit.add(kit.lathe([(0.0, 0.04), (0.12, 0.04), (0.125, 0.06), (0.15, 0.05), (0.155, 0.0)], 32, sharp=50), steel, matrix=upright((0, front - 0.05, 2.02)), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.05), (0.12, 0.05)], 28), ceramic(), matrix=upright((0, front - 0.05, 2.02)), tint=0.7)
    for turn, long in ((-35, 0.09), (70, 0.07)):
        kit.add(kit.box((0.018, long, 0.012), 0.004, 1), iron, matrix=upright((0, front - 0.108, 2.02)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Translation((0, long / 2, 0)), density=0.6)
    oven_door(kit, Matrix.Translation((0, front - 0.02, 1.2)), 2.8, 1.18, cream, paint("#7a4226", 0.18, edges=0))
    # A pie in the oven's light.
    y = front - 0.1
    kit.add(kit.box((1.74, 0.03, 0.035), 0.01, 1), steel, at=(0, y, 0.96), density=0.7)
    dish = [(-0.52, 1.16), (0.52, 1.16), (0.42, 0.98), (-0.42, 0.98)]
    kit.add(kit.plate(dish, 0.05, 0.015, 2), ceramic("sky"), at=(0, y, 0), tint=0.6)
    steps = kit.pick(16, 10, 6)
    crust = [(0.56 * math.cos(math.pi * i / steps), 1.15 + 0.2 * math.sin(math.pi * i / steps)) for i in range(steps + 1)]
    kit.add(kit.plate(crust, 0.05, 0.018, 2), crumb("#eec076", "#c07a33"), at=(0, y - 0.004, 0), mask=0.45, tint=0.6)
    towel(kit, Matrix.Translation((0.72, front - 0.2, 1.64)), 0.5, 0.62, "cream", "sky")
    kit.add(kit.box((2.8, 0.1, 0.36), 0.04, 4), cream, at=(0, front - 0.02, 0.38), tint=0.6)
    handle(kit, Matrix.Translation((0, front - 0.07, 0.4)), 1.2, steel, 0.09, 0.03)
    # The splashback, with a shelf that carries spices.
    kit.add(kit.box((3.0, 0.16, 1.06), 0.06, 4), red, at=(0, 1.2, hob + 0.5), tint=0.5)
    splashback(kit, 0, 1.105, hob + 0.45, 2.72, 0.76, "cream", "sky", 0.38)
    kit.add(kit.box((3.02, 0.4, 0.09), 0.035, 3), red, at=(0, 1.1, 3.38), tint=0.6)
    for i, colour in enumerate(("leaf", "pumpkin", "sunshine")):
        x = -0.95 + 0.34 * i
        kit.add(kit.lathe([(0.0, 0.0), (0.1, 0.0), (0.11, 0.02), (0.11, 0.16), (0.08, 0.18), (0.085, 0.22), (0.0, 0.225)], 24, sharp=50), paint(colour, 0.2), at=(x, 1.08, 3.42), tint=0.6)
    kit.add(kit.box((2.4, 0.05, 1.7), 0.02, 1), plain("steel", 0.6), at=(0, 1.31, 1.2), tint=0.4, density=0.3)
