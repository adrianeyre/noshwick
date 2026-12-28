"""A golden cup with two curling handles and a star, on a dark wooden base."""

import math

from city import bowl
from kit import metal, paint, wood


def build(kit):
    gold = metal("#f2b632", 0.22, 0.85)
    base = wood("dark oak", roughness=0.4)
    kit.add(kit.box((0.6, 0.6, 0.13), 0.025, 3), base, at=(0, 0, 0.065), tint=0.5)
    kit.add(kit.box((0.48, 0.48, 0.13), 0.025, 3), base, at=(0, 0, 0.185), tint=0.6)
    kit.add(kit.box((0.3, 0.02, 0.08), 0.008, 2), gold, at=(0, -0.246, 0.185), tint=0.7)
    stem = [(0.0, 0.25), (0.19, 0.25), (0.195, 0.275), (0.15, 0.3), (0.07, 0.35), (0.05, 0.4), (0.085, 0.435), (0.09, 0.455), (0.06, 0.485)]
    cup = [(r, z) for r, z in bowl(0.05, 0.5, 0.335, 0.95, kit.pick(12, 7, 4))]
    lip = [(0.345, 1.09), (0.365, 1.13), (0.375, 1.155), (0.36, 1.17), (0.335, 1.15), (0.315, 1.09), (0.3, 0.95), (0.24, 0.76), (0.1, 0.62), (0.0, 0.6)]
    profile = [*stem, *cup, *lip]
    if kit.detail == "low":
        profile = [*stem[::2], *cup[::2], cup[-1], *lip[::2], lip[-1]]
    kit.add(kit.lathe(profile, kit.pick(64, 64, 56), sharp=60), gold, tint=0.6)
    if kit.detail != "low":
        kit.add(kit.ring(0.345, 0.014, 56, 8), gold, at=(0, 0, 1.0), tint=0.8)
    for side in (-1, 1):
        handle = [(0.31, 1.03), (0.4, 1.08), (0.47, 1.04), (0.475, 0.92), (0.42, 0.79), (0.31, 0.7), (0.2, 0.66)]
        kit.add(kit.tube([(side * x, 0, z) for x, z in handle], [0.034, 0.036, 0.03, 0.026], segments=16, along=28), gold, tint=0.55)
        kit.add(kit.ball((0.085, 0.085, 0.085), 18), gold, at=(side * 0.315, 0, 1.04), tint=0.6)
    # The star, a little proud of the cup's round front.
    star = [(r * math.sin(math.pi / 5 * i), r * math.cos(math.pi / 5 * i)) for i in range(10) for r in [0.135 if i % 2 == 0 else 0.062]]
    kit.add(kit.plate(star, 0.07, 0.014, 2), paint("barn red", 0.25), at=(0, -0.318, 0.88), turn=(9, 0, 0), tint=0.6)
