"""A huge golden key, whose bow is Nosh's crimped crust."""

import math

from held import TEXTURES, Holder, gold  # noqa: F401
from kit import paint
from wardrobe import crimped

SETTINGS = {}


def build(kit):
    hold = Holder(kit)
    hold.rod(-0.085, 0.2, 0.0125, gold(), segments=16)
    crust = crimped(kit, 0.056, 0.0135, kit.pick(11, 9, 7))
    hold.add(crust, gold(), at=(0, 0, 0.262), turn=(90, 0, 0), density=1.2)
    hold.ball((0.046, 0.026, 0.046), paint("#c2402f", 0.14, edges=0), at=(0, 0, 0.262), segments=18, density=1.3)
    if kit.detail != "low":
        for k in range(3):
            a = math.radians(90 + 120 * k)
            hold.tube([(math.cos(a) * 0.018, 0, 0.262 + math.sin(a) * 0.018), (math.cos(a) * 0.052, 0, 0.262 + math.sin(a) * 0.052)], [0.0065, 0.0065], gold(), segments=8, along=2)
    for z, r in ((0.19, 0.0185), (0.17, 0.0165), (0.07, 0.017)):
        hold.rod(z - 0.0065, z + 0.0065, r, gold(), segments=18)
    # Its teeth are below the fist.
    hold.plate([(0.0, -0.07), (0.05, -0.07), (0.05, -0.092), (0.036, -0.092), (0.036, -0.104), (0.05, -0.104), (0.05, -0.128), (0.0, -0.128)], 0.015, gold(), radius=0.003, density=1.2)
    hold.rod(-0.14, -0.08, 0.0125, gold(), segments=16)
