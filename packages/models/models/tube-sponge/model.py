"""A cluster of yellow tube sponges, open at the top like chimneys."""

import math

from kit import plain
from reef import PINK, SUN, coral
from shop import HERE, put, spot
from snow import nub


def build(kit):
    look, inside = coral(SUN, "#fff0bf", 0.024, 13.0), plain("#a8703a", 0.8)
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.62, 0.0), (0.56, 0.12), (0.36, 0.26), (0.0, 0.3)], 32, sharp=70), coral("#b98a9c", "#e3c1c4", 0.02), tint=0.4)
    for x, y, high, r, lean, turn in ((0, 0.05, 1.9, 0.24, 4, 0), (0.32, -0.12, 1.45, 0.2, 14, -20), (-0.33, -0.08, 1.6, 0.21, 9, 190), (0.1, -0.36, 1.1, 0.18, 14, 280), (-0.16, 0.36, 1.25, 0.18, 14, 110), (0.4, 0.26, 0.9, 0.16, 17, 35)):
        b = spot((x, y, 0.08), (0, 0, turn)) @ spot(turn=(0, lean, 0))
        put(kit, b, kit.lathe([(r * 0.62, 0.0), (r * 0.8, high * 0.35), (r * 0.95, high * 0.75), (r * 1.1, high * 0.95), (r * 1.12, high * 0.985), (r * 1.0, high), (r * 0.8, high * 0.97), (r * 0.7, high * 0.7)], 30, sharp=80), look, tint=0.55)
        put(kit, b, kit.lathe([(0.0, high * 0.78), (r * 0.76, high * 0.78), (0.0, high * 0.74)], 20), inside, tint=0.2)
    for x, y, s in ((0.52, -0.42, 0.2), (-0.5, -0.4, 0.24), (-0.56, 0.24, 0.18)):
        put(kit, HERE, nub(kit, (s, s, s), 14), coral(PINK, bump=0.012), (x, y, s * 0.42), tint=0.6)
