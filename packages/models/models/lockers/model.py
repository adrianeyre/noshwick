"""Four tall lockers in bright colours, with vents, handles, number plates and one door ajar."""

import math

from mathutils import Matrix

from kit import metal, paint, plain
from school import book, lettering

# The case stands at the back of its collision box, which leaves room in front for the open door.
BACK = 0.13


def build(kit):
    shell, dark, steel = paint("#6f8794", 0.4, edges=0.5), plain("charcoal", 0.75), metal("steel", 0.25)
    wide, colours = 0.485, ("sunshine", "sky", "pumpkin", "leaf")
    # The case is open at the front, so that the inside of the one that is ajar shows.
    kit.add(kit.box((2.0, 0.82, 0.1), 0.02, 2), dark, at=(0, BACK, 0.05), tint=0.4)
    kit.add(kit.box((2.0, 0.05, 2.2), 0.015, 2), shell, at=(0, BACK + 0.39, 1.2), tint=0.5)
    for i in range(5):
        kit.add(kit.box((0.04, 0.8, 2.2), 0.012, 2), shell, at=(-0.98 + 0.49 * i, BACK, 1.2), tint=0.5)
    for z in (0.12, 2.3):
        kit.add(kit.box((2.0, 0.82, 0.05), 0.016, 2), shell, at=(0, BACK, z), tint=0.55)
    # A sloping top keeps things from being left on it.
    kit.add(kit.plate([(-0.43, 2.3), (0.43, 2.3), (0.43, 2.44), (-0.43, 2.34)], 2.03, 0.02, 2), shell, at=(0, BACK, 0), turn=(0, 0, 90), tint=0.65, grain=1)
    for i, colour in enumerate(colours):
        look = paint(colour, 0.35, edges=0.5)
        ajar = 28 if i == 2 else 0
        hinge = Matrix.Translation((-0.98 + 0.49 * i + 0.49, BACK - 0.42, 0)) @ Matrix.Rotation(math.radians(ajar), 4, "Z")
        put = lambda x, y, z: hinge @ Matrix.Translation((x - wide / 2 - 0.002, y, z))
        kit.add(kit.box((wide - 0.03, 0.04, 2.12), 0.016, 3), look, matrix=put(0, 0, 1.21), tint=0.5)
        kit.add(kit.box((wide - 0.13, 0.02, 1.12), 0.009, 2), look, matrix=put(0, -0.018, 1.06), tint=0.62)
        for z in (1.98, 1.92, 1.86, 0.4, 0.34, 0.28):
            if kit.detail == "low" and z not in (1.92, 0.34):
                continue
            kit.add(kit.box((0.26, 0.026, 0.028), 0.01, 1), dark, matrix=put(0, -0.014, z), density=0.6)
        kit.add(kit.box((0.05, 0.05, 0.22), 0.02, 3), steel, matrix=put(-0.17, -0.035, 1.2), tint=0.6)
        kit.add(kit.rod(0.032, 0.03, 18, 0.008), steel, matrix=put(-0.17, -0.03, 1.02) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6)
        kit.add(kit.box((0.18, 0.02, 0.15), 0.009, 2), paint("cream", 0.4), matrix=put(0, -0.022, 1.74), tint=0.7)
        if kit.detail != "low":
            lettering(kit, str(i + 1), put(0, -0.034, 1.74), 0.1, plain("charcoal", 0.6), 0.22, 0.012)
    # What is inside the open one: a shelf with books, and a coat on a hook.
    kit.add(kit.box((0.45, 0.74, 0.03), 0.01, 1), shell, at=(0.245, BACK, 1.76), tint=0.5)
    kit.add(kit.box((0.44, 0.02, 2.1), 0.004, 1), dark, at=(0.245, BACK + 0.355, 1.21), density=0.3)
    book(kit, (0.25, BACK - 0.08, 1.775), (0.34, 0.4, 0.09), "barn red", 5)
    book(kit, (0.24, BACK - 0.08, 1.865), (0.32, 0.36, 0.08), "sky", -6)
    coat = [((0.245 + x * s, BACK + 0.02, z), (0.17, 0.2, 0.22)) for z, s in ((1.5, 0.05), (1.38, 0.09), (1.25, 0.1), (1.1, 0.1), (0.95, 0.11), (0.82, 0.12)) for x in (-1, -0.33, 0.33, 1)]
    kit.add(kit.blob(coat, 0.024, 4, kit.pick(1100, 380, 110)), plain("barn red", 0.85, 40.0, 0.002), tint=0.5, density=0.6)
    kit.add(kit.box((0.26, 0.3, 0.13), 0.05, 3), plain("leaf", 0.7), at=(0.245, BACK - 0.12, 0.21), tint=0.5)
