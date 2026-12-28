"""A tall pair of iron gates between two stone posts, with curls, a moon, and pumpkins on the posts."""

import math

from haunted import GLOW, MOSS, curl, iron
from kit import plain
from shop import HERE, put, spot
from snow import nub
from stoneage import rock


def build(kit):
    stone, dark = rock("#a8a29c", "#7f7a80", MOSS, 0.4), iron()
    fine, n = kit.pick(3, 2, 1), kit.pick(10, 7, 4)
    for s in (-1, 1):
        x = s * 1.58
        put(kit, HERE, kit.box((0.8, 0.8, 0.3), 0.06, fine), stone, (x, 0, 0.15), tint=0.45)
        for k in range(4):
            put(kit, HERE, kit.box((0.62 - 0.03 * (k % 2), 0.62 - 0.03 * (k % 2), 0.5), 0.05, fine), stone, (x + 0.012 * (-1) ** k, 0, 0.54 + 0.5 * k), tint=0.4 + 0.1 * (k % 3))
        put(kit, HERE, kit.box((0.84, 0.84, 0.18), 0.06, fine), stone, (x, 0, 2.38), tint=0.6)
        # A pumpkin with a smile.
        b = spot((x, 0, 2.45), (0, 0, -s * 14))
        for i in range(kit.pick(8, 8, 1)):
            a = math.pi / 4 * i
            if kit.detail == "low":
                put(kit, b, kit.ball((0.62, 0.62, 0.48), 11), plain("#ee7a22", 0.45), (0, 0, 0.23), tint=0.55)
            else:
                put(kit, b, kit.ball((0.36, 0.36, 0.48), kit.pick(18, 12, 6)), plain("#ee7a22", 0.45), (0.15 * math.cos(a), 0.15 * math.sin(a), 0.23), tint=0.5 + 0.06 * (i % 2))
        put(kit, b, kit.tube([(0, 0, 0.42), (0.03, 0, 0.54), (0.09, 0, 0.58)], [0.045, 0.03], n, 3), plain(MOSS, 0.8), tint=0.5)
        light = plain(GLOW, 0.3, creases=0.0)
        for e in (-0.11, 0.11):
            put(kit, b, kit.plate([(e - 0.055, 0.24), (e + 0.055, 0.24), (e, 0.35)], 0.06, 0.01, 1), light, (0, -0.31, 0), tint=0.6)
        put(kit, b, kit.plate([(-0.16, 0.2), (-0.08, 0.12), (0.08, 0.12), (0.16, 0.2), (0.06, 0.17), (-0.06, 0.17)], 0.06, 0.01, 1), light, (0, -0.315, 0), tint=0.6)
        # One leaf of the gate, with a top that sweeps up to the middle.
        for z in (0.2, 0.9, 1.72):
            put(kit, HERE, kit.box((1.24, 0.07, 0.07), 0.02, fine), dark, (s * 0.64, 0, z), tint=0.5)
        bars = kit.pick(7, 7, 5)
        for i in range(bars):
            t = i / (bars - 1)
            bx = s * (0.05 + 1.18 * t)
            high = 1.95 + 0.62 * (1 - t) ** 1.8
            put(kit, HERE, kit.tube([(bx, 0, 0.08), (bx, 0, high)], [0.028, 0.028], n, 1), dark, tint=0.45, density=0.7)
            put(kit, spot((bx, 0, high - 0.02)), kit.lathe([(0.0, 0.0), (0.055, 0.03), (0.03, 0.09), (0.0, 0.2)], kit.pick(10, 8, 5)), dark, tint=0.6)
        put(kit, HERE, kit.tube([(s * 0.04, 0, 2.42), (s * 0.3, 0, 2.2), (s * 0.7, 0, 1.96), (s * 1.24, 0, 1.86)], [0.034, 0.034], n, kit.pick(16, 9, 4)), dark, tint=0.5)
        for x0, flip in ((0.1, 1), (1.16, -1)):
            curl(kit, spot((s * x0, -0.02, 1.32)), 0.23, dark, s * flip, thick=0.026)
            curl(kit, spot((s * x0, -0.02, 0.52)), 0.17, dark, s * flip, thick=0.024)
    # A crescent moon where the gates meet.
    moon = [(0.27 * math.cos(a), 0.27 * math.sin(a)) for a in [math.radians(50 + 260 * i / 14) for i in range(15)]] + [(0.1 + 0.2 * math.cos(a), 0.2 * math.sin(a)) for a in [math.radians(290 - 220 * i / 11) for i in range(12)]]
    put(kit, spot((0.0, -0.05, 1.3)), kit.plate(moon, 0.06, 0.015, kit.pick(2, 1, 1)), plain("#f0b54a", 0.4), tint=0.6)
