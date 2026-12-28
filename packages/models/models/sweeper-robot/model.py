"""A round sweeper robot with a brush on each side and a smile."""

import math

from kit import plain, rubber
from robots import BLUE, DARK, RED, WHITE, YELLOW, antenna, glow, shell, steel
from shop import HERE, put, spot
from snow import nub


def build(kit):
    r = 0.78
    put(kit, HERE, kit.lathe([(0.0, 0.06), (r - 0.04, 0.06), (r, 0.1), (r, 0.24), (r - 0.03, 0.27), (0.0, 0.27)], 56, sharp=45), rubber(DARK), tint=0.4)
    put(kit, HERE, kit.lathe([(r - 0.05, 0.25), (r - 0.03, 0.29), (r - 0.05, 0.42), (r - 0.16, 0.5), (0.36, 0.55), (0.0, 0.55)], 56, sharp=50), shell(WHITE), tint=0.55)
    put(kit, HERE, kit.lathe([(0.0, 0.54), (0.34, 0.54), (0.36, 0.57), (0.32, 0.62), (0.0, 0.64)], 40, sharp=50), shell(BLUE), tint=0.55)
    put(kit, HERE, kit.lathe([(0.37, 0.548), (0.42, 0.556), (0.42, 0.538)], 40), steel(), tint=0.6)
    # Its face looks up and forwards.
    for side in (-1, 1):
        put(kit, spot((side * 0.13, -0.18, 0.62), (-20, 0, 0)), nub(kit, (0.11, 0.15, 0.06), 18), glow(), density=1.4, shelter=0.2)
        b = spot((side * 0.55, -0.52, 0.02))
        put(kit, b, kit.rod(0.06, 0.12, 14, 0.02), shell(YELLOW), (0, 0, 0.09), tint=0.5)
        for i in range(kit.pick(12, 12, 6)):
            a = 2 * math.pi * i / kit.pick(12, 12, 6)
            put(kit, b, kit.tube([(0.05 * math.cos(a), 0.05 * math.sin(a), 0.07), (0.23 * math.cos(a), 0.23 * math.sin(a), 0.0)], [0.028, 0.034], 5, 1), plain("#e9b04a", 0.85), tint=0.35 + 0.3 * (i % 2), density=0.7)
        put(kit, spot((side * 0.56, 0.1, 0.13), (0, 90, 0)), kit.rod(0.13, 0.12, 24, 0.03), rubber("#3a3640"), tint=0.4)
    if kit.detail != "low":
        put(kit, HERE, kit.tube([(0.13 * math.sin(math.radians(a)), -0.29 - 0.035 * math.cos(math.radians(a)), 0.595) for a in range(-70, 71, 20)], [0.013, 0.013], 8, 10), glow(), shelter=0.2)
    put(kit, HERE, kit.box((0.6, 0.06, 0.1), 0.025, 2), shell(RED), (0, 0.755, 0.18), tint=0.5)
    antenna(kit, (0.2, 0.15, 0.6), 0.2, RED, 0.016)
