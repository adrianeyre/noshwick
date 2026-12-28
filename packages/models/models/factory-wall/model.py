"""A stretch of the factory's wall with tall windows, pipes, a clock of cogs and lamps."""

import math

from harbour import pane
from kit import metal, paint
from robots import BLUE, DARK, RED, TEAL, WHITE, YELLOW, bolts, cog, glow, hazard, screen, shell, steel, vents
from shop import HERE, put, spot


def build(kit):
    wall, dark, teal = paint("#dfe3e0", 0.5), shell(DARK), shell(TEAL)
    put(kit, HERE, kit.box((7.9, 0.8, 4.4), 0.05, 2), wall, (0, 0.2, 2.2), tint=0.5)
    put(kit, HERE, kit.box((8.0, 0.94, 0.7), 0.05, 2), dark, (0, 0.2, 0.35), tint=0.4)
    hazard(kit, spot((0, -0.285, 0.55)), 7.96, 0.22)
    put(kit, HERE, kit.box((8.0, 1.0, 0.34), 0.06, 3), teal, (0, 0.2, 4.44), tint=0.5)
    for x in (-4, -1.34, 1.34, 4):
        put(kit, HERE, kit.box((0.4 if abs(x) < 3 else 0.2, 0.98, 4.0), 0.05, 2), teal, (x - math.copysign(0.13 if abs(x) > 3 else 0, x), 0.18, 2.4), tint=0.5)
    for x in (-2.67, 2.67):
        for dx in (-0.52, 0.52):
            pane(kit, spot((x + dx, -0.215, 2.7)), 0.8, 1.9, DARK, 0.08, 0.14)
        vents(kit, spot((x, -0.215, 1.22)), 1.7, 0.34, 4)
    # Cogs turn on the middle panel, over a screen.
    b = spot((0, -0.21, 3.1), (90, 0, 0))
    cog(kit, b @ spot((-0.32, 0.2, 0)), 0.62, 0.14, metal("#e0a63e", 0.3, 0.75), 13)
    cog(kit, b @ spot((0.5, -0.3, 0), (0, 0, 9)), 0.42, 0.14, shell(RED), 10)
    screen(kit, spot((0, -0.22, 1.7)), 1.6, 0.7)
    for k, high in enumerate((0.2, 0.36, 0.28, 0.5, 0.42, 0.56)):
        put(kit, spot((-0.62 + 0.25 * k, -0.265, 1.42 + high / 2)), kit.box((0.15, 0.02, high), 0.008, 1), glow(("#8fe0d8", "#f5b13a")[k % 2]), density=0.8, tint=0.6)
    # Two pipes run along the top.
    for z, r, colour in ((4.12, 0.11, BLUE), (3.88, 0.08, RED)):
        put(kit, HERE, kit.tube([(-4.0, -0.42, z), (4.0, -0.42, z)], [r, r], 16, 1), shell(colour), tint=0.5)
        for x in (-3.2, -1.1, 1.1, 3.2) if kit.detail != "low" else ():
            put(kit, spot((x, -0.42, z), (0, 90, 0)), kit.lathe([(0.0, -0.07), (r * 1.32, -0.07), (r * 1.32, 0.07), (0.0, 0.07)], 20, sharp=50), steel(), tint=0.6)
