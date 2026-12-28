"""A tall steel pedal bin with a domed lid, a red band and something sticking out."""

import math

from city import dome
from kit import paint, plain
from kitchen import chrome, enamel


def build(kit):
    red, steel, dark = enamel("barn red"), chrome(0.3), plain("charcoal", 0.6)
    kit.add(kit.lathe([(0.0, 0.0), (0.5, 0.0), (0.515, 0.02), (0.515, 0.12), (0.49, 0.14)], 56, sharp=50), dark, tint=0.5, density=0.6)
    kit.add(kit.lathe([(0.485, 0.12), (0.495, 0.14), (0.495, 1.26), (0.48, 1.29)], 60, sharp=50), enamel("cream"), tint=0.5)
    for z in (0.3, 1.1):
        kit.add(kit.lathe([(0.49, z - 0.035), (0.508, z - 0.025), (0.508, z + 0.025), (0.49, z + 0.035)], 60, sharp=60), red, tint=0.5, density=0.8)
    kit.add(kit.lathe([(0.49, 1.27), (0.525, 1.28), (0.53, 1.31), (0.52, 1.34), (0.49, 1.345)], 60, sharp=60), steel, tint=0.6, density=0.8)
    kit.add(kit.lathe([*dome(0.5, 1.335, 0.0, 1.6, kit.pick(12, 7, 4))], 60, sharp=60), red, tint=0.55)
    kit.add(kit.tube([(-0.14, 0, 1.575), (-0.11, 0, 1.65), (0.11, 0, 1.65), (0.14, 0, 1.575)], [0.026, 0.026], segments=14, along=18), steel, tint=0.6)
    # The pedal in front, and the hinge behind.
    kit.add(kit.box((0.24, 0.15, 0.04), 0.017, 3), steel, at=(0, -0.51, 0.075), turn=(-10, 0, 0), tint=0.6)
    kit.add(kit.box((0.3, 0.08, 0.1), 0.025, 3), steel, at=(0, 0.505, 1.3), tint=0.5)
    # A banana skin that didn't quite make it in.
    for y, x, tip in ((-0.46, 0.1, -0.52), (-0.45, 0.19, -0.515)):
        kit.add(kit.tube([(x, y, 1.33), (x + 0.02, tip - 0.005, 1.27), (x + 0.03, tip, 1.13)], [0.045, 0.045, 0.012], segments=10, along=12), paint("sunshine", 0.4), tint=0.6)
