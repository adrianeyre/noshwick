"""A robot dog that sits up on four jointed legs, with floppy steel ears and a spring for a tail."""

import math

from harbour import rounded
from robots import BLUE, DARK, RED, WHITE, YELLOW, antenna, bellows, block, bolts, face, joint, shell, steel, vents
from shop import HERE, put, spot
from snow import nub


def build(kit):
    red, white, dark = shell(RED), shell(WHITE), shell(DARK)
    put(kit, HERE, block(kit, (0.62, 1.24, 0.56), 0.16, 5), red, (0, 0.2, 0.98), tint=0.5)
    put(kit, HERE, block(kit, (0.66, 0.3, 0.6), 0.1, 4), white, (0, 0.2, 0.98), tint=0.55)
    vents(kit, spot((0, 0.825, 1.0), (0, 0, 180)), 0.3, 0.2, 3)
    for x in (-1, 1):
        put(kit, spot((x * 0.335, 0.2, 1.0), (0, 0, 90 * x)), kit.lathe([(0.0, 0.0)] + [(0.09, 0.0), (0.09, 0.02), (0.0, 0.02)], 22, sharp=50), shell(YELLOW), (0, 0, 0), (90, 0, 0), tint=0.6)
        for y, bend in ((-0.26, 0.12), (0.64, 0.16)):
            joint(kit, (x * 0.36, y, 0.88), 0.15, 0.14, white)
            put(kit, HERE, kit.tube([(x * 0.38, y, 0.88), (x * 0.38, y + bend, 0.5)], [0.085, 0.07], 14, 1), red, tint=0.5)
            joint(kit, (x * 0.38, y + bend, 0.5), 0.1, 0.17, dark)
            put(kit, HERE, kit.tube([(x * 0.38, y + bend, 0.5), (x * 0.38, y, 0.12)], [0.065, 0.055], 14, 1), steel(), tint=0.5)
            put(kit, HERE, kit.box((0.22, 0.32, 0.13), 0.05, 4), dark, (x * 0.38, y - 0.05, 0.065), tint=0.5)
    # A ribbed neck, a head with a long nose, and ears.
    bellows(kit, [(0, -0.32, 1.12), (0, -0.52, 1.3), (0, -0.62, 1.42)], 0.16, folds=5)
    put(kit, HERE, block(kit, (0.62, 0.52, 0.5), 0.14, 5), red, (0, -0.68, 1.62), tint=0.55)
    face(kit, spot((0, -0.935, 1.7)), 0.46, 0.2, 0.1, smiling=False)
    put(kit, HERE, block(kit, (0.36, 0.42, 0.24), 0.1, 5), white, (0, -1.02, 1.46), tint=0.55)
    put(kit, HERE, nub(kit, (0.15, 0.12, 0.1), 18), dark, (0, -1.24, 1.54), tint=0.4)
    # The line of its mouth goes round the nose, only just proud of it.
    lips = rounded([(-0.183, -0.213), (0.183, -0.213), (0.183, 0.213), (-0.183, 0.213)], 0.1, kit.pick(5, 1, 1))
    put(kit, spot((0, -1.02, 1.452), (90, 0, 0)), kit.plate(lips, 0.016, 0.002, 1), dark, tint=0.3)
    for x in (-1, 1):
        joint(kit, (x * 0.32, -0.62, 1.76), 0.07, 0.07, steel())
        put(kit, spot((x * 0.385, -0.6, 1.6), (4, x * -9, 0)), kit.box((0.06, 0.24, 0.44), 0.028, 4), white, tint=0.5)
    # Its tail is a spring with a ball on it.
    n, turns = kit.pick(44, 30, 14), 5
    points = []
    for i in range(n + 1):
        t = i / n
        a = 2 * math.pi * turns * t
        points.append((0.05 * math.cos(a), 0.82 + 0.26 * t + 0.03 * math.sin(a), 1.14 + 0.36 * t + 0.05 * math.sin(a)))
    put(kit, HERE, kit.tube(points, [0.02, 0.02], 6, n), steel(), tint=0.5)
    put(kit, HERE, nub(kit, (0.14, 0.14, 0.14), 16), shell(YELLOW), (0, 1.1, 1.54), tint=0.6)
