"""A large microchip on a green board with gold legs and tracks."""

import math

from kit import metal, paint
from robots import DARK, bolts, shell, steel
from shop import HERE, put, spot


def build(kit):
    board, gold = paint("#4f9a5a", 0.4, edges=0.3), metal("#e8b84a", 0.25, 0.8)
    put(kit, HERE, kit.box((1.1, 1.1, 0.08), 0.03, 3), board, (0, 0, 0.05), tint=0.5)
    put(kit, HERE, kit.box((0.6, 0.6, 0.17), 0.03, 3), shell(DARK, 0.4), (0, 0, 0.2), tint=0.5)
    put(kit, HERE, kit.box((0.4, 0.4, 0.03), 0.02, 2), steel(), (0, 0, 0.295), tint=0.6)
    put(kit, spot((-0.22, -0.22, 0.286)), kit.lathe([(0.0, 0.008), (0.03, 0.006), (0.035, 0.0), (0.0, 0.0)], 14), paint("cream", 0.5), density=0.7)
    legs = kit.pick(6, 6, 3)
    for side in range(4):
        b = spot(turn=(0, 0, 90 * side))
        for i in range(legs):
            x = -0.24 + 0.48 * i / (legs - 1)
            put(kit, b, kit.tube([(x, -0.29, 0.2), (x, -0.35, 0.2), (x, -0.37, 0.1), (x, -0.42, 0.098)], [0.024, 0.024], 6, 6), gold, tint=0.6, density=0.8)
            if kit.detail != "low":
                put(kit, b, kit.tube([(x, -0.42, 0.092), (x * 1.5, -0.5, 0.092), (x * 1.5, -0.535, 0.092)], [0.012, 0.012], 5, 4), gold, tint=0.5, density=0.6)
    for x, y, colour in ((-0.43, 0.43, "barn red"), (0.43, 0.43, "sunshine"), (0.43, -0.43, "#3f7fb8"), (-0.43, -0.43, "barn red")):
        put(kit, spot((x, y, 0.09)), kit.lathe([(0.0, 0.0), (0.065, 0.0), (0.065, 0.13), (0.05, 0.15), (0.0, 0.15)], 20, sharp=50), shell(colour), tint=0.5)
