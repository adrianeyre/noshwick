"""A brass ship's lantern with a warm light, a cage and a ring to carry it by."""

import math

from city import dome
from garden import brass
from harbour import torus
from kit import paint
from mathutils import Matrix


def build(kit):
    gold, red = brass(), paint("barn red", 0.3, edges=0.5)
    foot = [(0.0, 0.0), (0.32, 0.0), (0.345, 0.02), (0.345, 0.07), (0.31, 0.1), (0.25, 0.115), (0.24, 0.17), (0.0, 0.17)]
    kit.add(kit.lathe(foot, kit.pick(44, 44, 32), sharp=50), red, tint=0.5)
    kit.add(kit.lathe([(0.24, 0.165), (0.275, 0.17), (0.28, 0.19), (0.27, 0.215), (0.2, 0.22)], kit.pick(44, 44, 32), sharp=60), gold, tint=0.6)
    # The glass, pale at its top and bottom and amber in the middle.
    glass = [(0.0, 0.2), (0.17, 0.2), (0.215, 0.26), (0.236, 0.36), (0.236, 0.46), (0.215, 0.56), (0.17, 0.62), (0.0, 0.62)]
    kit.add(kit.lathe(glass, kit.pick(40, 40, 32), sharp=80), paint("#ffd977", 0.12, edges=0), tint=0.8)
    kit.add(kit.lathe([(0.21, 0.27), (0.24, 0.35), (0.242, 0.41), (0.24, 0.47), (0.21, 0.55)], kit.pick(40, 40, 32), sharp=80), paint("#fff0b8", 0.1, edges=0), tint=0.9)
    # The cage: six bars and two hoops.
    bars = kit.pick(6, 6, 5)
    for i in range(bars):
        a = 2 * math.pi * (i + 0.5) / bars
        points = [(r * math.cos(a), r * math.sin(a), z) for r, z in ((0.25, 0.19), (0.283, 0.3), (0.29, 0.41), (0.283, 0.52), (0.24, 0.64))]
        kit.add(kit.tube(points, [0.018, 0.018], 10, kit.pick(10, 8, 12)), gold, tint=0.6)
    for z in (0.33, 0.49) if kit.detail != "low" else (0.41,):
        torus(kit, Matrix.Translation((0, 0, z)), 0.284, 0.015, gold, 48, 9, tint=0.6)
    roof = [(0.0, 0.61), (0.3, 0.61), (0.315, 0.63), (0.31, 0.655), (0.25, 0.685), (0.235, 0.7), *dome(0.225, 0.71, 0.09, 0.85, kit.pick(7, 4, 2)), (0.088, 0.9), (0.115, 0.915), (0.115, 0.935), (0.07, 0.955), (0.0, 0.96)]
    kit.add(kit.lathe(roof, kit.pick(44, 44, 32), sharp=50), red, tint=0.55)
    if kit.detail != "low":
        kit.add(kit.lathe([(0.21, 0.685), (0.247, 0.69), (0.247, 0.71), (0.21, 0.716)], kit.pick(44, 44, 32), sharp=50), gold, tint=0.6)
    # The ring leans a little.
    torus(kit, Matrix.Translation((0, 0.012, 1.04)) @ Matrix.Rotation(math.radians(82), 4, "X"), 0.092, 0.02, gold, 30, 10, tint=0.6)
    if kit.detail != "low":
        for a in (0, 180):
            kit.add(kit.box((0.05, 0.05, 0.12), 0.014, 2), gold, at=(0.33 * math.cos(math.radians(a)), 0, 0.62), tint=0.5)
