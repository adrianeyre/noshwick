"""A great dragon made of sand, asleep with its tail round it, decorated with shells."""

import math

from kit import paint, plain
from shop import HERE, put, spot
from shore import CORAL, CREAM, sand, scallop, starfish
from snow import along, nub


def build(kit):
    look, dark = sand(grain=0.007), sand("#dcb87a", "#c39c5e", 0.007)
    put(kit, HERE, kit.lathe([(0.0, 0.0), (2.0, 0.0), (1.94, 0.07), (1.6, 0.16), (0.0, 0.2)], 64, sharp=60), dark, tint=0.35)
    # Its body lies curled in a ring.
    line = []
    for i in range(19):
        t = i / 18
        a = math.radians(-50 + 292 * t)
        r = 1.16 + 0.24 * t
        wide = 0.98 * math.sin(math.pi * min(1, 0.36 + 0.62 * t)) ** 0.9 + 0.1
        line.append(((r * math.cos(a), r * math.sin(a), 0.12 + wide * 0.42), (wide, wide, wide * 1.12)))
    put(kit, HERE, kit.blob(along(line, 3), 0.05, 10, kit.pick(6500, 1700, 500)), look, tint=0.5)
    # The neck rises from the start of the ring to the head, which rests on the front.
    neck = along([((0.76, -0.84, 0.62), (0.8, 0.8, 0.9)), ((0.62, -1.02, 1.12), (0.62, 0.62, 0.66)), ((0.3, -1.12, 1.42), (0.56, 0.54, 0.54)), ((-0.08, -1.16, 1.34), (0.62, 0.62, 0.56)), ((-0.5, -1.24, 1.16), (0.5, 0.52, 0.4)), ((-0.78, -1.3, 1.08), (0.36, 0.44, 0.32))], 4)
    put(kit, HERE, kit.blob(neck, 0.035, 9, kit.pick(3600, 1100, 250)), look, tint=0.6)
    for s in (-1, 1):
        put(kit, HERE, kit.tube([(0.1, -1.14 + s * 0.18, 1.6), (0.26, -1.14 + s * 0.27, 1.84), (0.52, -1.12 + s * 0.28, 1.94)], [0.1, 0.075, 0.02], 14, 8), dark, tint=0.6)
        put(kit, spot((-0.3, -1.2 + s * 0.245, 1.42), (0, 0, 0)), kit.ball((0.2, 0.1, 0.11), 16), dark, tint=0.5)
        put(kit, HERE, nub(kit, (0.07, 0.07, 0.06), 12), plain("#a47b4a", 0.9), (-0.9, -1.29 + s * 0.1, 1.2), tint=0.3)
    lid = [(-0.2, -1.445, 1.38), (-0.3, -1.475, 1.35), (-0.4, -1.455, 1.38)]
    put(kit, HERE, kit.tube(lid, [0.014, 0.014], 6, 6), plain("#7d5a35", 0.9), density=0.6)
    put(kit, HERE, kit.tube([(-0.95, -1.38, 1.05), (-0.7, -1.51, 1.02), (-0.4, -1.5, 1.08), (-0.2, -1.44, 1.16)], [0.014, 0.014], 6, 12), plain("#a47b4a", 0.9), density=0.6)
    # Shells stand along its back as plates.
    n = kit.pick(15, 13, 9)
    for i in range(n):
        t = 0.06 + 0.84 * i / (n - 1)
        a = math.radians(-50 + 292 * t)
        r = 1.16 + 0.24 * t
        wide = 0.98 * math.sin(math.pi * min(1, 0.36 + 0.62 * t)) ** 0.9 + 0.1
        z = 0.12 + wide * 0.42 + wide * 0.5
        size = 0.14 + 0.13 * wide
        scallop(kit, spot((r * math.cos(a), r * math.sin(a), z + size * 0.42), (90, 0, math.degrees(a))), size, ("#ef9f98", CREAM, "#f2bd3f")[i % 3], CREAM)
    # A folded wing, with ribs.
    b = spot((-0.86, 0.72, 0.98), (-22, 28, 138))
    wing = [(-0.6, -0.05), (-0.36, 0.42), (0.1, 0.62), (0.7, 0.55), (0.52, 0.3), (0.62, 0.02), (0.34, 0.02), (0.22, -0.22), (0.0, -0.08), (-0.2, -0.22)]
    put(kit, b, kit.plate(wing, 0.16, 0.05, 2), dark, tint=0.6)
    for x, z in ((0.66, 0.5), (0.56, 0.03), (0.2, -0.17)):
        put(kit, b, kit.tube([(-0.5, -0.09, 0.02), (x, -0.09, z)], [0.045, 0.025], 8, 2), look, tint=0.7)
    starfish(kit, spot((0.0, -0.1, 0.2), (0, 0, 10)), 0.26, CORAL, False)
    for x, y in ((0.4, 0.2), (-0.34, 0.3), (-0.3, -0.42), (0.36, -0.3)):
        put(kit, HERE, nub(kit, (0.2, 0.16, 0.12), 14), paint(CREAM, 0.4), (x, y, 0.22), tint=0.6)
