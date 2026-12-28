"""A seesaw: a red plank on a yellow stand, with a seat and a handle at each end and a tyre below them."""

import math

from mathutils import Matrix

from kit import metal, paint, plain, rubber, wood
from school import bar, base_plate, bolt


def build(kit):
    red, yellow, blue, steel = wood("barn red", painted=True, roughness=0.5), paint("sunshine", 0.32), paint("sky", 0.32), metal("steel", 0.25)
    pivot = 0.62
    tilt = Matrix.Translation((0, 0, pivot)) @ Matrix.Rotation(math.radians(11), 4, "X")
    put = lambda x, y, z: tilt @ Matrix.Translation((x, y, z))
    kit.add(kit.box((0.34, 3.14, 0.1), 0.035, 4), red, matrix=put(0, 0, 0.05), tint=0.5, grain=1)
    for side in (-1, 1):
        kit.add(kit.box((0.36, 0.3, 0.03), 0.013, 2), yellow, matrix=put(0, side * 0.82, 0.1), tint=0.6)
        # A seat with a low back, and a hoop to hold on to.
        seat = [((x, side * y, 0.14), (0.24, 0.24, 0.1)) for x in (-0.13, -0.04, 0.04, 0.13) for y in (1.2, 1.29, 1.38)]
        kit.add(kit.blob(seat, 0.018, 4, kit.pick(900, 320, 100)), blue, matrix=tilt, tint=0.55)
        kit.add(kit.box((0.42, 0.07, 0.24), 0.032, 4), blue, matrix=put(0, side * 1.52, 0.25) @ Matrix.Rotation(math.radians(-side * 8), 4, "X"), tint=0.6)
        bar(kit, [(-0.2, side * 0.94, 0.08), (-0.21, side * 0.94, 0.38), (-0.12, side * 0.94, 0.48), (0.12, side * 0.94, 0.48), (0.21, side * 0.94, 0.38), (0.2, side * 0.94, 0.08)], 0.026, steel, along=26, matrix=tilt)
        for x in (-0.2, 0.2):
            bar(kit, [(x * 1.07, side * 0.94, 0.27), (x * 1.04, side * 0.94, 0.385)], 0.036, plain("charcoal", 0.8), matrix=tilt, density=0.7)
        bolt(kit, [put(x, side * y, 0.103) for x in (-0.1, 0.1) for y in (0.72, 0.9)], 0.028)
        # Half a tyre in the ground catches the end.
        half = [(0, side * 1.36 + 0.2 * math.cos(math.pi * i / 12), 0.03 + 0.2 * math.sin(math.pi * i / 12)) for i in range(13)]
        kit.add(kit.tube([(0, half[0][1], 0.0), *half, (0, half[-1][1], 0.0)], [0.075, 0.075], segments=14, along=22), rubber(), tint=0.5, density=0.8)
        # The stand has two legs on each side.
        for y in (-0.42, 0.42):
            bar(kit, [(side * 0.42, y, 0.02), (side * 0.27, 0, pivot)], 0.046, yellow, segments=20)
            base_plate(kit, side * 0.42, y, 0.1)
        kit.add(kit.rod(0.085, 0.07, 26, 0.02), blue, at=(side * 0.29, 0, pivot), turn=(0, 90, 0), tint=0.6)
        bar(kit, [(side * 0.345, -0.21, 0.31), (side * 0.345, 0.21, 0.31)], 0.03, yellow)
    kit.add(kit.rod(0.05, 0.72, 24, 0.012), steel, at=(0, 0, pivot), turn=(0, 90, 0), tint=0.5)
