"""A blossom-pink jellyfish with frilled arms that trail to the ground."""

import math

from kit import paint, plain
from reef import CREAM, PINK, big_eyes
from shop import HERE, put, spot
from snow import nub


def build(kit):
    seg = kit.pick(56, 32, 16)
    bell = kit.lathe([(0.0, 1.16), (0.16, 1.14), (0.34, 1.05), (0.46, 0.88), (0.5, 0.72), (0.47, 0.66), (0.42, 0.7), (0.3, 0.76), (0.0, 0.8)], seg, sharp=80)
    for v in bell.vertices:
        r = math.hypot(v.co.x, v.co.y)
        a = math.atan2(v.co.y, v.co.x)
        if v.co.z < 0.9 and r > 0.38:
            v.co.z += 0.03 * math.cos(8 * a)
    put(kit, HERE, bell, paint("#f4a3b5", 0.14, edges=0.3), tint=0.6)
    for i in range(8 if kit.detail != "low" else 0):
        a = math.pi / 4 * i
        line = [(r * math.cos(a), r * math.sin(a), z) for r, z in ((0.1, 1.158), (0.25, 1.11), (0.38, 1.0), (0.46, 0.87))]
        put(kit, HERE, kit.tube(line, [0.01, 0.026, 0.02], 7, 8), plain("#fbd9df", 0.3), tint=0.7, density=0.6)
    for i in range(kit.pick(5, 5, 4)):
        a = 2 * math.pi * i / kit.pick(5, 5, 4) + 0.4
        line = [(q * math.cos(a + t), q * math.sin(a + t), z) for q, z, t in ((0.12, 0.78, 0), (0.17, 0.56, 0.5), (0.13, 0.34, -0.2), (0.2, 0.12, 0.4), (0.24, 0.04, 0.7))]
        put(kit, HERE, kit.tube(line, [0.085, 0.07, 0.06, 0.045, 0.015], kit.pick(10, 7, 5), kit.pick(16, 10, 5), ridges=None), plain("#fbd9df", 0.5), tint=0.6)
    for i in range(kit.pick(14, 12, 8)):
        a = 2 * math.pi * i / kit.pick(14, 12, 8)
        w = 0.05 * (-1) ** i
        line = [((0.44 + w * t) * math.cos(a + 0.2 * t), (0.44 + w * t) * math.sin(a + 0.2 * t), 0.7 - z) for t, z in ((0, 0), (1, 0.22), (-1, 0.44), (1, 0.6))]
        put(kit, HERE, kit.tube(line, [0.02, 0.016, 0.008], kit.pick(6, 5, 4), kit.pick(12, 7, 4)), plain(PINK, 0.4), tint=0.5, density=0.7)
    big_eyes(kit, 0.17, -0.44, 0.88, 0.12, 66)
    if kit.detail != "low":
        put(kit, HERE, kit.tube([(-0.05, -0.495, 0.82), (0, -0.505, 0.805), (0.05, -0.495, 0.82)], [0.008, 0.008], 6, 6), plain("#a8475c", 0.6), density=0.6)
