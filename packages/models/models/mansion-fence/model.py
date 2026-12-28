"""A stretch of iron fence between stone posts, with crooked bare trees and hedges behind it."""

import math
import random

from garden import undergrowth
from haunted import GLOW, MOSS, iron
from kit import plain
from reef import arm
from shop import HERE, put, spot
from snow import nub
from stoneage import rock


def build(kit):
    stone, dark = rock("#a8a29c", "#7f7a80", MOSS, 0.4), iron()
    fine = kit.pick(3, 2, 1)
    put(kit, HERE, kit.box((8.9, 0.5, 0.42), 0.05, fine), stone, (0, -0.5, 0.21), tint=0.45)
    count = kit.pick(12, 8, 5)
    for x in (-4.1, -1.37, 1.37, 4.1):
        put(kit, HERE, kit.box((0.56, 0.62, 1.9), 0.06, fine), stone, (x, -0.5, 0.95), tint=0.5)
        put(kit, HERE, kit.box((0.74, 0.78, 0.16), 0.05, fine), stone, (x, -0.5, 1.94), tint=0.6)
        globe = [(0.26 * math.sin(a), 0.28 - 0.25 * math.cos(a)) for a in [math.radians(30 + 150 * i / count) for i in range(count + 1)]]
        put(kit, spot((x, -0.5, 2.0)), kit.lathe([(0.0, 0.0), (0.16, 0.02), *globe], kit.pick(32, 32, 40)), plain(GLOW, 0.35, creases=0.0) if abs(x) < 2 else stone, tint=0.6)
    for x in (-2.74, 0.0, 2.74):
        for z in (0.66, 1.42):
            put(kit, HERE, kit.box((2.3, 0.07, 0.07), 0.02, 1), dark, (x, -0.5, z), tint=0.5)
        bars = kit.pick(9, 7, 4)
        for i in range(bars):
            bx = x - 1.02 + 2.04 * i / (bars - 1)
            high = 1.62 + 0.16 * math.sin(math.pi * i / (bars - 1))
            put(kit, HERE, arm(kit, [(bx, -0.5, 0.4), (bx, -0.5, high)], [0.03, 0.03], kit.pick(8, 6, 4), 1), dark, tint=0.45, density=0.7)
            put(kit, spot((bx, -0.5, high - 0.02)), kit.lathe([(0.0, 0.0), (0.06, 0.03), (0.03, 0.09), (0.0, 0.2)], kit.pick(9, 7, 5)), dark, tint=0.6)
    # Clipped hedges and bare trees.
    for i, x in enumerate((-3.6, -2.3, -0.9, 0.5, 1.9, 3.3)):
        r = 1.5 + 0.2 * math.sin(i * 2.1)
        put(kit, HERE, kit.blob([((x, 0.34, 0.6), (r, 0.95, 1.5)), ((x + 0.3, 0.3, 1.1), (r * 0.75, 0.8, 1.1 + 0.3 * (i % 2)))], 0.07, 5, kit.pick(1300, 460, 110)), undergrowth("#3f6b57", "#5d8a68"), tint=0.45 + 0.05 * (i % 3))
    bark = plain("#6b5150", 0.85, 8.0, 0.02)
    shuffle = random.Random(7)
    for x, tall, lean in ((-3.0, 4.6, 0.5), (0.2, 5.0, -0.4), (3.2, 4.4, -0.5)):
        line = [(x, 0.4, 0.0), (x + lean * 0.3, 0.4, tall * 0.34), (x - lean * 0.2, 0.42, tall * 0.62), (x + lean, 0.4, tall)]
        put(kit, HERE, kit.tube(line, [0.24, 0.18, 0.12, 0.03], kit.pick(14, 9, 6), kit.pick(18, 10, 5)), bark, tint=0.5)
        for k in range(kit.pick(8, 7, 5)):
            t = 0.42 + 0.07 * k
            s = -1 if k % 2 else 1
            start = (x + lean * (t - 0.4) * 0.7, 0.4, tall * t)
            long = 1.15 * (1.25 - t)
            mid = (start[0] + s * long * 0.6, 0.4 + shuffle.uniform(-0.2, 0.2), start[2] + 0.18)
            end = (start[0] + s * long, 0.4 + shuffle.uniform(-0.3, 0.3), start[2] + 0.62)
            put(kit, HERE, kit.tube([start, mid, end], [0.075, 0.045, 0.015], kit.pick(8, 6, 4), kit.pick(8, 5, 3)), bark, tint=0.45)
            put(kit, spot(end, (60, 20 * s, 40 * k)), kit.plate([(0, -0.14), (0.1, 0.0), (0, 0.2), (-0.1, 0.0)], 0.03, 0.01, 1), plain("#e8873a" if k % 3 else "#d9593c", 0.75), tint=0.6)
    put(kit, HERE, nub(kit, (0.3, 0.26, 0.36), 18), plain("#c98f4c", 0.85), (0.76, 0.34, 2.96), tint=0.6)
    for s in (-1, 1):
        put(kit, HERE, nub(kit, (0.1, 0.05, 0.11), 12), plain("#fff4dc", 0.3), (0.76 + s * 0.07, 0.2, 3.03), tint=0.6)
        put(kit, HERE, nub(kit, (0.05, 0.04, 0.06), 10), plain("#33303c", 0.2), (0.76 + s * 0.07, 0.175, 3.03), tint=0.5)
