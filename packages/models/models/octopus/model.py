"""A red octopus with eight curling arms."""

import math

from kit import plain
from reef import big_eyes, coral
from shop import HERE, put, spot
from snow import nub


def build(kit):
    look, pale = coral("#cc4a3c", "#eb9a84", 0.008, 7.0), plain("#f8d9c4", 0.5)
    head = [((0, 0.12, 0.98), (0.98, 1.0, 1.0)), ((0, 0.02, 0.6), (0.86, 0.8, 0.7)), ((0, 0.0, 0.36), (0.94, 0.9, 0.44))]
    put(kit, HERE, kit.blob(head, 0.03, 12, kit.pick(3000, 1100, 240)), look, tint=0.55)
    for i in range(8):
        a = math.pi / 4 * (i + 0.5)
        s = 1 if i % 2 else -1
        curl = 0.55 * s
        line = [(0.26, 0.4, 0), (0.56, 0.2, 0.0), (0.84, 0.1, 0.12), (1.02, 0.13, 0.3), (1.0, 0.3, 0.42), (0.86, 0.36, 0.42), (0.84, 0.25, 0.4)]
        points = [(r * math.cos(a + curl * t), r * math.sin(a + curl * t), z) for r, z, t in line]
        put(kit, HERE, kit.tube(points, [0.18, 0.15, 0.12, 0.095, 0.07, 0.05, 0.025], kit.pick(16, 11, 7), kit.pick(34, 20, 9)), look, tint=0.5)
        for k in range(kit.pick(6, 5, 0)):
            t = 0.42 + 0.09 * k
            p = kit.curve(points, 60)[int(t * 60)]
            q = 0.1 - 0.05 * t
            put(kit, HERE, nub(kit, (0.085 - 0.05 * t, 0.085 - 0.05 * t, 0.05), 9), pale, (p[0] + 0.04 * math.cos(a + 1.57 * s), p[1] + 0.04 * math.sin(a + 1.57 * s), p[2] + q * 0.72), tint=0.6, density=0.5)
    big_eyes(kit, 0.24, -0.35, 0.88, 0.24, 62)
    put(kit, HERE, kit.tube([(-0.12, -0.435, 0.6), (0, -0.46, 0.56), (0.12, -0.435, 0.6)], [0.018, 0.018], 8, 8), plain("#7a2420", 0.6), density=0.6)
    for s in (-1, 1):
        put(kit, HERE, nub(kit, (0.13, 0.05, 0.08), 12), plain("#f09a92", 0.6), (s * 0.31, -0.375, 0.65), (0, 0, s * 38), density=0.6)
