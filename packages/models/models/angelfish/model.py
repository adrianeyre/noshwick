"""A tall yellow angelfish with blue stripes, over a tuft of sea grass."""

import math

from garden import stones
from kit import plain
from reef import SUN, barred, big_eyes, fin
from shop import HERE, put, spot


def build(kit):
    stones(kit, [((0.0, 0.05, 0.07), (0.42, 0.34, 0.2), 20), ((0.12, -0.16, 0.05), (0.24, 0.2, 0.13), 60)], 3)
    for i in range(kit.pick(9, 7, 5)):
        a = i * 2.4
        x, y = 0.12 * math.cos(a), 0.05 + 0.1 * math.sin(a)
        put(kit, HERE, kit.tube([(x, y, 0.08), (x * 1.6, y * 1.5, 0.24), (x * 2.6 + 0.03, y * 1.9, 0.34 + 0.05 * (i % 3))], [0.028, 0.022, 0.006], 6, 5), plain("#4f9a5c", 0.7), tint=0.5)
    look = barred((SUN, "#3f7fc0", SUN, "#3f7fc0", SUN, "#3f7fc0"), (-0.17, -0.1, 0.03, 0.12, 0.27))
    z = 0.72
    body = kit.ball((0.24, 0.78, 0.74), kit.pick(36, 22, 12))
    for v in body.vertices:
        v.co.z *= 1.0 - 0.45 * max(0, -v.co.y / 0.39) ** 1.6
    put(kit, HERE, body, look, (0, 0, z), tint=0.55)
    yellow, blue = plain(SUN, 0.45), plain("#3f7fc0", 0.45)
    fin(kit, spot((0, 0.0, z + 0.26), (0, 0, 90)), [(-0.2, 0.0), (-0.06, 0.14), (0.3, 0.3), (0.42, 0.26), (0.3, 0.08), (0.3, -0.1)], yellow)
    fin(kit, spot((0, 0.0, z - 0.26), (0, 0, 90)), [(-0.12, 0.0), (0.3, 0.1), (0.3, -0.08), (0.4, -0.22), (0.28, -0.24), (-0.02, -0.12)], yellow)
    fin(kit, spot((0, 0.34, z), (0, 0, 90)), [(0.0, 0.09), (0.2, 0.17), (0.17, 0.0), (0.2, -0.17), (0.0, -0.09)], blue)
    for s in (-1, 1):
        fin(kit, spot((s * 0.115, -0.05, z - 0.06), (0, 0, s * 66)), [(0.0, 0.05), (0.14, 0.09), (0.17, -0.02), (0.0, -0.06)] if s > 0 else [(0.0, 0.05), (0.0, -0.06), (-0.17, -0.02), (-0.14, 0.09)], blue, 0.03)
    big_eyes(kit, 0.085, -0.24, z + 0.05, 0.1, 14)
    put(kit, HERE, kit.ball((0.09, 0.1, 0.09), 14), plain("#f7dd92", 0.4), (0, -0.385, z - 0.02), tint=0.6)
