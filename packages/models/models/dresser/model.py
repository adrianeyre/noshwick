"""A blue painted dresser: plates and cups on its shelves, drawers and cupboards below."""

import math

from mathutils import Matrix

from kit import paint, wood
from kitchen import chrome, drawer, jar, panel_door, small_cup, standing_plate


def build(kit):
    blue, oak, steel = wood("sky", painted=True), wood("oak", roughness=0.5), chrome()
    top, front = 1.95, -0.82
    # The lower half.
    for x in (-1.72, 1.72):
        for y in (-0.62, 0.62):
            kit.add(kit.lathe([(0.0, 0.2), (0.13, 0.2), (0.15, 0.13), (0.1, 0.03), (0.08, 0.0), (0.0, 0.0)], 24, sharp=60), blue, at=(x, y, 0), tint=0.4)
    kit.add(kit.box((3.8, 1.56, 1.68), 0.04, 3), blue, at=(0, 0.02, 1.02), tint=0.45)
    kit.add(kit.box((4.0, 1.78, 0.12), 0.045, 4), oak, at=(0, 0, top - 0.06), tint=0.6)
    for i in range(3):
        x = -1.22 + 1.22 * i
        drawer(kit, Matrix.Translation((x, front + 0.03, 1.63)), 1.14, 0.36, blue, 0.44)
        panel_door(kit, Matrix.Translation((x, front + 0.03, 0.81)), 1.14, 1.16, blue, 0.15, "right" if i != 2 else "left", 0.34)
    # The upper half: two sides, a boarded back, two shelves and a cornice.
    back = 0.74
    boards = 9
    for i in range(boards):
        kit.add(kit.box((3.56 / boards - 0.012, 0.07, 2.4), 0.014, 1), wood("cream", painted=True), at=(-1.78 + 3.56 / boards * (i + 0.5), back, top + 1.2), tint=0.4 + 0.07 * (i % 3))
    for x in (-1, 1):
        side = [(-0.02, top), (0.8, top), (0.8, 4.42), (0.1, 4.42), (0.1, 3.4), (0.02, 3.2), (0.02, 2.7), (-0.12, 2.35)]
        kit.add(kit.plate(side, 0.11, 0.025, 2), blue, matrix=Matrix.Translation((x * 1.82, 0, 0)) @ Matrix.Rotation(math.pi / 2, 4, "Z"), tint=0.5)
    shelves = (2.78, 3.6)
    for z in shelves:
        kit.add(kit.box((3.56, 0.66, 0.075), 0.02, 2), blue, at=(0, 0.42, z), tint=0.6)
        kit.add(kit.box((3.54, 0.035, 0.05), 0.012, 1), oak, at=(0, 0.13, z + 0.06), tint=0.6, density=0.8)
    kit.add(kit.box((3.86, 0.84, 0.14), 0.05, 4), blue, at=(0, 0.4, 4.42), tint=0.55)
    kit.add(kit.box((3.98, 0.94, 0.1), 0.04, 4), blue, at=(0, 0.36, 4.54), tint=0.65)
    # Plates lean on the back, with cups between and jars below.
    for row, z in enumerate((2.82, 3.64)):
        for i in range(4):
            rim = ("barn red", "sky", "sunshine", "leaf")[(i + row) % 4]
            standing_plate(kit, (-1.32 + 0.88 * i, 0.5, z), 0.7 if row == 0 else 0.66, "cream", rim)
        for i in range(3 if kit.detail != "low" else 0):
            small_cup(kit, (-0.88 + 0.88 * i, 0.27, z), 0.11, 0.2, ("sunshine", "barn red", "sky")[(i + row) % 3], -20)
    for i, (colour, lid) in enumerate((("#e8b04a", "barn red"), ("#a4502c", "sky"), ("#f3dfb5", "leaf"))):
        jar(kit, (-1.4 + 0.52 * i, 0.36, top), 0.2, 0.62 - 0.07 * i, colour, lid)
    # A bread bin and a jug on the worktop.
    kit.add(kit.box((1.1, 0.6, 0.5), 0.17, 5), paint("barn red", 0.25), at=(0.85, 0.28, top + 0.26), tint=0.5)
    kit.add(kit.box((0.96, 0.05, 0.3), 0.05, 3), paint("cream", 0.3), at=(0.85, -0.03, top + 0.25), tint=0.6)
    kit.add(kit.lathe([(0.0, 0.08), (0.05, 0.07), (0.055, 0.03), (0.03, 0.0)], 18, sharp=70), steel, matrix=Matrix.Translation((0.85, -0.05, top + 0.25)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6)
