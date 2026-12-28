"""A red bucket of sand with a blue spade, and a mould shaped like a star."""

import math

from kit import paint
from shop import HERE, put, spot
from shore import CORAL, CREAM, SEA, SUN, sand, starfish


def build(kit):
    b = spot((-0.1, 0.06, 0))
    put(kit, b, kit.lathe([(0.0, 0.0), (0.25, 0.0), (0.27, 0.03), (0.36, 0.54), (0.39, 0.56), (0.39, 0.6), (0.34, 0.6), (0.31, 0.44), (0.0, 0.44)], 48, sharp=50, radius=0.008), paint(CORAL, 0.35), tint=0.5)
    put(kit, b, kit.lathe([(0.317, 0.27), (0.326, 0.28), (0.342, 0.375), (0.334, 0.39)], 48, sharp=50), paint(CREAM, 0.35), tint=0.6)
    put(kit, b, kit.ball((0.68, 0.68, 0.24), 30), sand(), (0, 0, 0.52), tint=0.6)
    arc = [(0.37 * math.cos(t), -0.24 * math.sin(t), 0.56 + 0.1 * math.sin(t)) for t in [math.pi * i / 12 for i in range(13)]]
    put(kit, b, kit.tube(arc, [0.022, 0.022], 10, 24), paint(CREAM, 0.35), tint=0.6)
    b = spot((0.06, 0.14, 0.42), (-14, 20, -18))
    blue = paint(SEA, 0.35)
    put(kit, b, kit.tube([(0, 0, 0), (0, 0, 0.44)], [0.032, 0.03], 14, 1), blue, tint=0.55)
    put(kit, b @ spot((0, 0, 0.48), (90, 0, 0)), kit.ring(0.068, 0.045, 24, 10), blue, tint=0.55)
    starfish(kit, spot((0.31, -0.27, 0.0), (0, 0, 20)), 0.22, SUN, False)
    scoop = kit.lathe([(0.0, 0.0), (0.14, 0.0), (0.19, 0.12), (0.17, 0.12), (0.12, 0.03), (0.0, 0.03)], 30, sharp=50)
    put(kit, spot((0.36, 0.26, 0.0)), scoop, blue, tint=0.5)
