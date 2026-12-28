"""A stamping press: two pillars, a heavy ram that comes down on a glowing plate, and a flywheel on its side."""

import math

from kit import metal, paint
from robots import BLUE, DARK, RED, TEAL, WHITE, YELLOW, block, bolts, cog, glow, hazard, joint, screen, shell, steel, vents
from shop import HERE, put, spot
from snow import nub


def build(kit):
    teal, dark, red, white = shell(TEAL), shell(DARK), shell(RED), shell(WHITE)
    put(kit, HERE, kit.box((4.2, 3.0, 0.5), 0.08, 3), dark, (0, 0, 0.25), tint=0.4)
    hazard(kit, spot((0, -1.505, 0.26)), 3.9, 0.24)
    for x in (-1, 1):
        put(kit, HERE, block(kit, (0.86, 2.3, 3.3), 0.14, 4), teal, (x * 1.45, 0.1, 2.1), tint=0.5)
        put(kit, HERE, kit.box((0.92, 1.3, 0.4), 0.08, 3), white, (x * 1.45, 0.1, 1.0), tint=0.5)
        vents(kit, spot((x * 1.45, -1.065, 1.9)), 0.52, 0.7, 6)
        bolts(kit, spot((x * 1.45, -1.055, 3.05)), [(-0.28, -0.2), (0.28, -0.2), (-0.28, 0.2), (0.28, 0.2)], 0.07)
        for y in (-0.5, 0.7):
            put(kit, HERE, kit.tube([(x * 0.86, y, 0.5), (x * 0.86, y, 3.6)], [0.09, 0.09], 18, 1), steel(), tint=0.6)
    put(kit, HERE, block(kit, (3.9, 2.4, 1.0), 0.18, 5), teal, (0, 0.1, 4.05), tint=0.55)
    put(kit, HERE, kit.box((2.5, 0.12, 0.6), 0.05, 3), white, (0, -1.12, 4.05), tint=0.6)
    cog(kit, spot((0, -1.18, 4.05), (90, 0, 0)), 0.42, 0.13, shell(YELLOW), 11)
    for x in (-0.86, 0.86):
        put(kit, spot((x, -1.2, 4.05), (90, 0, 0)), kit.lathe([(0.0, 0.04), (0.15, 0.03), (0.2, 0.0), (0.0, 0.0)], 26, sharp=50), steel(), tint=0.6)
    # The ram, on a thick piston.
    put(kit, HERE, kit.tube([(0, 0.1, 2.75), (0, 0.1, 3.7)], [0.34, 0.34], 30, 1), steel(), tint=0.6)
    put(kit, HERE, kit.box((1.9, 1.7, 0.52), 0.08, 3), red, (0, 0.1, 2.6), tint=0.5)
    hazard(kit, spot((0, -0.755, 2.6)), 1.6, 0.2)
    put(kit, HERE, kit.box((1.5, 1.3, 0.22), 0.04, 2), steel(), (0, 0.1, 2.26), tint=0.5)
    # The bed, with a plate that is still hot and shaped like a robot's face.
    put(kit, HERE, kit.box((1.8, 1.8, 0.62), 0.08, 3), dark, (0, 0.05, 0.8), tint=0.5)
    put(kit, HERE, kit.box((1.6, 1.6, 0.12), 0.03, 2), steel(), (0, 0.05, 1.15), tint=0.55)
    put(kit, HERE, kit.box((1.0, 0.8, 0.1), 0.045, 3), paint("#f2994a", 0.3, edges=0.8), (0, 0.0, 1.25), tint=0.6)
    for x in (-0.22, 0.22):
        put(kit, HERE, nub(kit, (0.2, 0.24, 0.1), 18), paint("#fbd58a", 0.3, edges=0), (x, 0.08, 1.3), tint=0.6)
    put(kit, HERE, kit.tube([(0.2 * math.sin(math.radians(a)), -0.1 - 0.12 * math.cos(math.radians(a)), 1.305) for a in range(-70, 71, 20)], [0.03, 0.03], 8, 12), paint("#fbd58a", 0.3, edges=0))
    # The flywheel and its belt guard.
    b = spot((1.94, 0.3, 3.2), (0, 90, 0))
    put(kit, b, kit.lathe([(0.52, -0.1), (0.7, -0.1), (0.7, 0.1), (0.52, 0.1), (0.52, -0.1)], 48, sharp=45, radius=0.02), red, tint=0.5)
    put(kit, b, kit.rod(0.14, 0.3, 24, 0.03), steel(), tint=0.6)
    for i in range(5):
        put(kit, b @ spot(turn=(0, 0, 72 * i)), kit.tube([(0.1, 0, 0), (0.55, 0, 0)], [0.06, 0.05], 10, 1), red, tint=0.5)
    screen(kit, spot((-1.45, -1.075, 2.62)), 0.5, 0.32)
    for k, colour in enumerate(("#8fcf6a", YELLOW, RED)):
        put(kit, spot((-1.6 + 0.15 * k, -1.11, 2.62)), nub(kit, (0.09, 0.04, 0.09), 14), glow(colour, 0.2), density=0.8)
    put(kit, spot((1.5, -0.7, 4.52)), kit.lathe([(0.0, 0.34), (0.1, 0.32), (0.15, 0.2), (0.15, 0.07), (0.2, 0.06), (0.2, 0.0), (0.0, 0.0)], 28, sharp=50), glow("#f5b13a", 0.15), tint=0.6)
