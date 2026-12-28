"""Senet, a board game that Egyptians played for three thousand years: a box with thirty squares on its lid, and its pieces."""

import math

from egypt import BLUE, GOLD, RED, disc, glaze, gold, sign
from kit import paint, plain, wood
from shop import HERE, put, spot, stock


def build(kit):
    dark, light = wood("dark oak"), plain("#f3e4c0", 0.5)
    # Four legs shaped like a lion's.
    for x in (-0.74, 0.74):
        for y in (-0.26, 0.26):
            put(kit, HERE, kit.tube([(x, y, 0.5), (x * 1.03, y, 0.26), (x * 0.98, y, 0.06)], [0.06, 0.042, 0.05], 12, 6), dark, tint=0.5)
            put(kit, HERE, kit.box((0.1, 0.16, 0.08), 0.03, 2), gold(), (x * 0.98, y - 0.02, 0.04), tint=0.5)
    put(kit, HERE, kit.box((1.76, 0.72, 0.26), 0.03, 3), dark, (0, 0, 0.56), tint=0.5)
    for y in (-1, 1):
        put(kit, HERE, kit.box((1.6, 0.02, 0.12), 0.006, 1), glaze("#5fae8a", 0.4), (0, y * 0.36, 0.56), tint=0.5)
    put(kit, spot((0.885, 0, 0.56), (0, 0, 90)), kit.box((0.4, 0.03, 0.14), 0.01, 1), light, tint=0.6)
    put(kit, spot((0.915, 0, 0.56), (0, 90, 0)), kit.rod(0.035, 0.05, 14, 0.012), gold(), tint=0.6)
    # Three rows of ten squares. The last ones carry pictures.
    wide, deep = 0.162, 0.2
    count, rows = kit.pick(10, 10, 5), 3
    step = 1.62 / count
    for i in range(count):
        for j in range(rows):
            put(kit, HERE, kit.box((step - 0.018, deep - 0.018, 0.026), 0.006, 1), light, (-0.81 + step * (i + 0.5), (j - 1) * deep, 0.7), tint=0.35 + 0.3 * ((i * 3 + j) % 4) / 4, density=1.1)
    if kit.detail != "low":
        for i, kind in ((5, "water"), (6, "bird"), (8, "sun"), (9, "eye")):
            sign(kit, spot((-0.81 + step * (i + 0.5), -deep, 0.714), (-90, 0, 0)), kind, 0.11)

    def cone(b):
        put(kit, b, kit.lathe([(0.0, 0.0), (0.056, 0.0), (0.058, 0.02), (0.03, 0.13), (0.034, 0.16), (0.02, 0.185), (0.0, 0.19)], 18, sharp=60), glaze(BLUE), tint=0.5)

    def reel(b):
        put(kit, b, kit.lathe([(0.0, 0.0), (0.058, 0.0), (0.06, 0.02), (0.036, 0.05), (0.036, 0.075), (0.056, 0.105), (0.05, 0.12), (0.0, 0.12)], 18, sharp=60), paint(RED, 0.3), tint=0.5)

    at = lambda i, j: spot((-0.81 + 0.162 * (i + 0.5), (j - 1) * deep, 0.714))
    stock(kit, cone, [at(i, j) for i, j in ((0, 2), (2, 2), (4, 1), (6, 2), (8, 1))[: kit.pick(5, 5, 3)]])
    stock(kit, reel, [at(i, j) for i, j in ((1, 2), (3, 1), (5, 2), (7, 1), (2, 0))[: kit.pick(5, 5, 3)]])
    # Throwing sticks lie beside the game.
    for i in range(3):
        put(kit, spot((-0.5 + 0.09 * i, -0.2 + 0.02 * i, 0.735), (0, 0, 70 + 14 * i)), kit.box((0.3, 0.036, 0.016), 0.007, 2), plain("#fbf0d8" if i % 2 else GOLD, 0.5), tint=0.5)
