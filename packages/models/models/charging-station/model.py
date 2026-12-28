"""A charging station with two cables, a gauge and a yellow arrow."""

import math

from kit import paint, rubber
from robots import BLUE, DARK, RED, TEAL, WHITE, YELLOW, block, bolts, glow, hazard, screen, shell, steel, vents
from shop import HERE, put, spot
from snow import nub


def build(kit):
    white, teal, dark = shell(WHITE), shell(TEAL), shell(DARK)
    put(kit, HERE, kit.box((2.16, 1.56, 0.16), 0.05, 3), dark, (0, 0, 0.08), tint=0.4)
    hazard(kit, spot((0, -0.785, 0.09)), 2.0, 0.11)
    # A round plate that robots stand on.
    put(kit, spot((0, -0.28, 0.16)), kit.lathe([(0.0, 0.05), (0.42, 0.05), (0.46, 0.0), (0.0, 0.0)], 44, sharp=50), steel(), tint=0.5)
    put(kit, spot((0, -0.28, 0.2)), kit.lathe([(0.3, 0.012), (0.36, 0.022), (0.36, 0.0), (0.3, 0.0)], 40, sharp=50), glow(), tint=0.6)
    put(kit, HERE, block(kit, (1.4, 0.56, 2.3), 0.16, 5), white, (0, 0.42, 1.3), tint=0.5)
    put(kit, HERE, block(kit, (1.46, 0.62, 0.42), 0.14, 5), teal, (0, 0.42, 2.38), tint=0.5)
    put(kit, HERE, kit.box((1.46, 0.6, 0.2), 0.06, 3), teal, (0, 0.42, 0.36), tint=0.5)
    zig = [(0.04, 0.28), (-0.17, -0.04), (-0.03, -0.04), (-0.07, -0.28), (0.17, 0.06), (0.02, 0.06), (0.12, 0.28)]
    put(kit, spot((0, 0.105, 2.38)), kit.plate([(x * 0.6, z * 0.6) for x, z in zig], 0.06, 0.012, 2), shell(YELLOW), tint=0.6)
    screen(kit, spot((0, 0.13, 1.72)), 0.84, 0.5)
    for i in range(5):
        put(kit, spot((-0.28 + 0.14 * i, 0.1, 1.72)), kit.box((0.09, 0.03, 0.34), 0.016, 2), paint("#8fcf6a" if i < 4 else "#5b6674", 0.2, edges=0), tint=0.6)
    vents(kit, spot((0, 0.135, 0.78)), 0.7, 0.34, 5)
    vents(kit, spot((0, 0.705, 1.5), (0, 0, 180)), 0.8, 0.6, 6)
    for x, colour in ((-1, RED), (1, BLUE)):
        put(kit, HERE, kit.box((0.2, 0.3, 0.4), 0.06, 4), dark, (x * 0.78, 0.34, 1.42), tint=0.5)
        put(kit, spot((x * 0.86, 0.12, 1.42), (24, 0, 0)), kit.lathe([(0.0, -0.2), (0.05, -0.2), (0.06, 0.06), (0.1, 0.1), (0.1, 0.22), (0.0, 0.22)], 22, sharp=50), shell(colour), tint=0.6)
        cable = [(x * 0.86, 0.2, 1.24), (x * 1.02, 0.06, 0.8), (x * 0.96, -0.2, 0.34), (x * 0.86, 0.1, 0.24), (x * 0.76, 0.3, 0.44)]
        put(kit, HERE, kit.tube(cable, [0.04, 0.04], 10, kit.pick(30, 20, 10)), rubber("#3a3640"), tint=0.4)
    put(kit, spot((0, 0.42, 2.58)), kit.lathe([(0.0, 0.24), (0.08, 0.22), (0.12, 0.14), (0.12, 0.05), (0.15, 0.04), (0.15, 0.0), (0.0, 0.0)], 28, sharp=50), glow("#f5b13a", 0.15), tint=0.6)
