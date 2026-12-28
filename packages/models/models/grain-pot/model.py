"""A round pot, shaped by hand and marked with cord, full of grain, with a wooden spoon."""

import math

from garden import terracotta
from kit import paint, plain
from plants import straw
from shop import HERE, put, spot
from snow import nub


def build(kit):
    clay = terracotta("#b9693f", "#d39263")
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.2, 0.0), (0.36, 0.14), (0.44, 0.36), (0.42, 0.56), (0.33, 0.7), (0.31, 0.76), (0.37, 0.84), (0.33, 0.85), (0.27, 0.76), (0.28, 0.68), (0.0, 0.68)], 56, sharp=60, radius=0.01), clay, tint=0.55)
    marks = plain("#7d4329", 0.9)
    n = kit.pick(22, 16, 0)
    for i in range(n):
        a = 360 / n * i
        for z, r, lean in ((0.5, 0.437, 30), (0.4, 0.447, -30)):
            put(kit, spot((0, 0, z), (0, 0, a)) @ spot((0, -r, 0), (6 if z < 0.45 else -14, lean, 0)), kit.box((0.02, 0.016, 0.12), 0.006, 1), marks, density=0.6)
    for x in (-1, 1):
        put(kit, spot((x * 0.43, 0, 0.55), (90, 0, 0)), kit.ring(0.065, 0.045, 18, 8), clay, tint=0.5)
    grain = kit.ball((0.6, 0.6, 0.34), 26)
    put(kit, HERE, grain, plain("#e3b44f", 0.8, 60.0, 0.02), (0, 0, 0.76), tint=0.6)
    wood = plain("#8d5c38", 0.7, 30.0, 0.004)
    put(kit, HERE, kit.tube([(0.02, 0, 0.8), (0.2, -0.04, 0.96), (0.3, -0.06, 1.05)], [0.022, 0.028], 10, 8), wood, tint=0.6)
