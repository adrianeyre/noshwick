"""A sandcastle with four towers, a gate, a flag, and shells pressed into its walls."""

import math

from harbour import rounded
from kit import paint, plain
from shop import HERE, put, spot
from shore import CORAL, CREAM, SEA, SUN, sand, scallop, starfish
from snow import nub


def tower(kit, base, r, high, look, teeth=8):
    put(kit, base, kit.lathe([(0.0, 0.0), (r * 1.14, 0.0), (r, high * 0.92), (r * 1.1, high * 0.95), (r * 1.1, high), (0.0, high)], 40, sharp=45, radius=0.012), look, tint=0.5)
    n = kit.pick(teeth, teeth, 6)
    for i in range(n):
        put(kit, base @ spot((0, 0, high + r * 0.15), (0, 0, 360 / n * i)) @ spot((0, -r * 0.92, 0)), kit.box((r * 0.4, r * 0.3, r * 0.36), 0.012, 2), look, tint=0.6)


def build(kit):
    look = sand()
    put(kit, HERE, kit.lathe([(0.0, 0.0), (1.04, 0.0), (1.02, 0.05), (0.86, 0.16), (0.0, 0.18)], 48, sharp=60), look, tint=0.35)
    for x in (-0.52, 0.52):
        for y in (-0.46, 0.5):
            tower(kit, spot((x, y, 0.1)), 0.24, 0.78, look)
    for x, y, w, d in ((0, -0.46, 0.84, 0.2), (0, 0.5, 0.84, 0.2), (-0.52, 0.02, 0.2, 0.8), (0.52, 0.02, 0.2, 0.8)):
        put(kit, HERE, kit.box((w, d, 0.6), 0.02, 2), look, (x, y, 0.4), tint=0.45)
        for k in (-1, 0, 1):
            along = 0.24 * k
            put(kit, HERE, kit.box((0.13, 0.13, 0.12), 0.012, 2), look, (x + (along if w > d else 0), y + (0 if w > d else along), 0.74), tint=0.6)
    tower(kit, spot((0, 0.04, 0.1)), 0.34, 1.16, look, 10)
    door = rounded([(-0.13, 0), (0.13, 0), (0.13, 0.26), (0, 0.4), (-0.13, 0.26)], 0.07, 3)
    put(kit, spot((0, -0.565, 0.12)), kit.plate(door, 0.03, 0.008, 1), plain("#a47b4a", 0.9), tint=0.3)
    for x, z in ((-0.52, 0.55), (0.52, 0.55)):
        put(kit, spot((x, -0.7, z)), kit.box((0.07, 0.05, 0.16), 0.015, 2), plain("#a47b4a", 0.9), tint=0.3)
    put(kit, spot((0, -0.325, 1.0)), kit.box((0.09, 0.05, 0.2), 0.015, 2), plain("#a47b4a", 0.9), tint=0.3)
    scallop(kit, spot((0, -0.57, 0.62), (90, 0, 0)), 0.13, "#ef9f98")
    if kit.detail != "low":
        for x, y, z in ((-0.24, -0.572, 0.38), (0.26, -0.572, 0.38)):
            put(kit, HERE, nub(kit, (0.1, 0.05, 0.08), 12), paint(CREAM, 0.4), (x, y, z), tint=0.6)
    starfish(kit, spot((0.62, -0.82, 0.02), (6, 0, 10)), 0.17, CORAL, False)
    put(kit, HERE, kit.tube([(0, 0.04, 1.2), (0, 0.04, 1.88)], [0.02, 0.016], 8, 1), plain("#a9743f", 0.7), tint=0.6)
    put(kit, spot((0.0, 0.04, 1.72)), kit.plate([(0, -0.13), (0.4, -0.02), (0, 0.13)], 0.022, 0.008, 1), paint(CORAL, 0.6), tint=0.6)
