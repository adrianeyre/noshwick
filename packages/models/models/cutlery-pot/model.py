"""A stoneware pot full of forks, wooden spoons, a whisk and a spatula."""

import math

from mathutils import Matrix

from kit import paint, plain, wood
from kitchen import ceramic, chrome, turned


def build(kit):
    pot, band, steel, oak = ceramic("cream", 0.3), ceramic("sky"), chrome(), wood("oak")
    profile = [(0.26, 0.0), (0.31, 0.08), (0.325, 0.3), (0.335, 0.58), (0.29, 0.57), (0.0, 0.4)] if kit.detail == "low" else [(0.0, 0.03), (0.24, 0.03), (0.26, 0.0), (0.29, 0.02), (0.31, 0.08), (0.325, 0.3), (0.31, 0.5), (0.335, 0.56), (0.34, 0.585), (0.32, 0.6), (0.29, 0.57), (0.28, 0.42), (0.0, 0.4)]
    kit.add(kit.lathe(profile, 52, sharp=50), pot, tint=0.6)
    for z, thick in ((0.14, 0.03), (0.42, 0.045)):
        kit.add(kit.lathe([(0.3, z - thick / 2), (0.329, z - thick / 2 + 0.006), (0.329, z + thick / 2 - 0.006), (0.3, z + thick / 2)], 52, sharp=60), band, tint=0.5, density=0.8)

    def lean(angle, out, tilt):
        """Stands something in the pot, leaning outwards."""
        return turned((0, 0, 0.3), angle) @ Matrix.Translation((out, 0, 0)) @ Matrix.Rotation(math.radians(tilt), 4, "Y")

    # Two wooden spoons.
    for angle, tilt, tint in ((200, 9, 0.4), (75, 8, 0.65)):
        way = lean(angle, 0.1, tilt)
        kit.add(kit.tube([(0, 0, 0), (0, 0, 0.7)], [0.026, 0.022], segments=12, along=2), oak, matrix=way, tint=tint)
        kit.add(kit.ball((0.17, 0.055, 0.24), 22), oak, matrix=way @ Matrix.Translation((0, 0, 0.78)) @ Matrix.Rotation(math.radians(30), 4, "Z"), tint=tint, grain=2)
    # Forks.
    for angle, tilt in ((-20, 8), (-75, 9)):
        way = lean(angle, 0.12, tilt) @ Matrix.Rotation(math.radians(70), 4, "Z")
        kit.add(kit.box((0.045, 0.02, 0.66), 0.009, 2), steel, matrix=way @ Matrix.Translation((0, 0, 0.32)), tint=0.6)
        kit.add(kit.plate([(-0.02, 0.62), (0.02, 0.62), (0.075, 0.7), (0.08, 0.76), (-0.08, 0.76), (-0.075, 0.7)], 0.022, 0.008, 2), steel, matrix=way, tint=0.6)
        for x in (-0.066, -0.022, 0.022, 0.066):
            kit.add(kit.box((0.024, 0.022, 0.18), 0.008, 2), steel, matrix=way @ Matrix.Translation((x, 0, 0.84)), tint=0.6, density=0.8)
    # A red spatula with three slots.
    way = lean(140, 0.13, 7) @ Matrix.Rotation(math.radians(60), 4, "Z")
    kit.add(kit.tube([(0, 0, 0), (0, 0, 0.66)], [0.022, 0.02], segments=10, along=2), steel, matrix=way)
    kit.add(kit.plate([(-0.07, 0.62), (0.07, 0.62), (0.105, 0.72), (0.105, 0.93), (-0.105, 0.95), (-0.105, 0.72)], 0.03, 0.011, 2), paint("barn red", 0.3), matrix=way, tint=0.5)
    if kit.detail != "low":
        for x in (-0.05, 0, 0.05):
            kit.add(kit.box((0.018, 0.034, 0.15), 0.006, 1), plain("#7a1f18", 0.7), matrix=way @ Matrix.Translation((x, 0, 0.8)), tint=0.4, density=0.6)
    # A whisk, whose wires cross at the top.
    way = lean(20, 0.02, 3)
    kit.add(kit.tube([(0, 0, 0), (0, 0, 0.6)], [0.03, 0.034], segments=12, along=2), paint("sunshine", 0.35), matrix=way, tint=0.5)
    for i in range(kit.pick(4, 4, 2)):
        loop = [(0.02, 0, 0.58), (0.085, 0, 0.72), (0.09, 0, 0.86), (0.0, 0, 0.965), (-0.09, 0, 0.86), (-0.085, 0, 0.72), (-0.02, 0, 0.58)]
        kit.add(kit.tube(loop, [0.0085, 0.0085], segments=6, along=kit.pick(24, 28, 24)), steel, matrix=way @ Matrix.Rotation(math.pi / 4 * i, 4, "Z"), tint=0.7, density=0.7)
