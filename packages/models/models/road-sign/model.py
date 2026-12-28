"""Two road signs on a pole: a round one for no parking, and a blue arrow below it."""

import math

from city import dome, stone
from kit import metal, paint


def build(kit):
    kit.add(kit.lathe([(0.0, 0.0), (0.46, 0.0), (0.475, 0.02), (0.475, 0.09), (0.45, 0.12), *dome(0.44, 0.125, 0.14, 0.19, kit.pick(7, 4, 2)), (0.0, 0.19)], 64, sharp=40), stone("#dccfb8"), tint=0.5)
    pole = metal("steel", 0.32)
    kit.add(kit.rod(0.052, 2.36, 28, 0.02), pole, at=(0, 0, 1.33), tint=0.5)
    kit.add(kit.lathe([(0.1, 0.17), (0.1, 0.23), (0.085, 0.25), (0.052, 0.26)], 32, sharp=40), pole, tint=0.6)
    kit.add(kit.ball((0.13, 0.13, 0.1), 24), paint("sunshine"), at=(0, 0, 2.53), tint=0.6)

    red, cream, blue = paint("barn red", 0.3), paint("cream", 0.3), paint("sky", 0.3)
    face = (90, 0, 0)
    y = -0.09
    kit.add(kit.lathe([(0.0, 0.02), (0.44, 0.02), (0.455, 0.01), (0.455, -0.012), (0.44, -0.022), (0.0, -0.022)], 72, sharp=40), metal("steel", 0.4), at=(0, y, 2.02), turn=face, tint=0.4)
    kit.add(kit.lathe([(0.0, 0.0), (0.43, 0.0), (0.425, 0.008), (0.345, 0.008), (0.34, 0.0)], 72, sharp=40), red, at=(0, y - 0.022, 2.02), turn=face, tint=0.5)
    kit.add(kit.rod(0.342, 0.012, 72, 0.003), blue, at=(0, y - 0.023, 2.02), turn=face, tint=0.5)
    kit.add(kit.box((0.085, 0.014, 0.7), 0.004, 1), red, at=(0, y - 0.027, 2.02), turn=(0, -45, 0), tint=0.5)

    kit.add(kit.box((0.62, 0.035, 0.42), 0.03, 3), metal("steel", 0.4), at=(0, y, 1.26), tint=0.4)
    kit.add(kit.box((0.58, 0.012, 0.38), 0.005, 1), cream, at=(0, y - 0.019, 1.26), tint=0.7)
    arrow = [(-0.21, 0.045), (0.02, 0.045), (0.02, 0.13), (0.23, 0.0), (0.02, -0.13), (0.02, -0.045), (-0.21, -0.045)]
    kit.add(kit.plate(arrow, 0.012, 0.004, 1), blue, at=(0, y - 0.028, 1.26), tint=0.5)

    # Bands clamp each sign to the pole.
    for z in (1.84, 2.2, 1.16, 1.36):
        kit.add(kit.box((0.17, 0.17, 0.05), 0.014, 2), pole, at=(0, -0.01, z), tint=0.7)
        for x in (-0.065, 0.065):
            kit.add(kit.rod(0.016, 0.03, 8, 0.004), pole, at=(x, 0.085, z), turn=face, tint=0.6)
