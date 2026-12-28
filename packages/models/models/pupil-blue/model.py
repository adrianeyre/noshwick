"""A pupil with freckles, messy ginger hair and round glasses, in a blue jumper and grey shorts."""

import math

from kit import metal, plain
from pupils import hair_cap, pupil


def hair(kit):
    ginger = plain("#cf6a26", 0.8, 34.0, 0.006)
    hair_cap(kit, ginger, low=1.02, front=1.16, puff=0.9, count=130)
    tufts = [((0.02, 0.01, 1.24), (0.05, 0.02, 1.285)), ((-0.05, 0.04, 1.235), (-0.08, 0.075, 1.275)), ((0.06, 0.09, 1.2), (0.09, 0.13, 1.235)), ((-0.02, -0.06, 1.235), (-0.045, -0.095, 1.27))]
    for (x, y, z), (u, v, w) in tufts:
        kit.add(kit.tube([(x, y, z), ((x + u) / 2, (y + v) / 2, (z + w) / 2 + 0.008), (u, v, w)], [0.042, 0.006], segments=10, along=6), ginger, tint=0.6)
    # Glasses.
    look = metal("#31588f", 0.3)
    for side in (-1, 1):
        kit.add(kit.ring(0.044, 0.007, 26, 6), look, at=(side * 0.067, -0.192, 1.066), turn=(90, 0, side * 12), tint=0.6)
        kit.add(kit.tube([(side * 0.112, -0.182, 1.075), (side * 0.165, -0.06, 1.078), (side * 0.178, 0.02, 1.07)], [0.006, 0.006], segments=6, along=6), look, tint=0.6)
    kit.add(kit.tube([(-0.024, -0.2, 1.07), (0, -0.205, 1.078), (0.024, -0.2, 1.07)], [0.006, 0.006], segments=6, along=4), look, tint=0.6)


def build(kit):
    pupil(kit, "#f2c3a0", "#3d7fc4", wears="shorts", stripe="cream", bag="pumpkin", hair=hair)
