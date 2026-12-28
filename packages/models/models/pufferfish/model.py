"""A round pufferfish that has blown itself up, with short soft spikes."""

import math

from kit import plain
from reef import CREAM, SUN, big_eyes, fin, skin
from shop import HERE, put, spot
from snow import nub


def build(kit):
    z = 0.54
    put(kit, HERE, kit.ball((0.94, 0.96, 0.88), kit.pick(40, 24, 13)), skin("#e8b03f", CREAM, 0.5, 0.07, "#a8743a", 4.2), (0, 0, z), tint=0.55)
    n = kit.pick(58, 38, 16)
    for i in range(n):
        t = 1 - 2 * (i + 0.5) / n
        a = i * 2.39996
        q = math.sqrt(1 - t * t)
        way = (q * math.cos(a), q * math.sin(a), t)
        if way[1] < -0.72:
            continue
        put(kit, HERE, kit.tube([(way[0] * 0.44, way[1] * 0.45, z + way[2] * 0.41), (way[0] * 0.555, way[1] * 0.565, z + way[2] * 0.525)], [0.04, 0.009], kit.pick(7, 6, 4), 1), plain("#f3d58b" if t > -0.1 else CREAM, 0.5), tint=0.6, density=0.6)
    yellow = plain(SUN, 0.45)
    fin(kit, spot((0, 0.46, z), (0, 0, 90)), [(0.0, 0.07), (0.15, 0.13), (0.17, 0.0), (0.15, -0.13), (0.0, -0.07)], yellow)
    fin(kit, spot((0, 0.24, z + 0.38), (0, 0, 90)), [(-0.08, 0.0), (0.06, 0.15), (0.15, 0.08), (0.12, -0.06)], yellow)
    for s in (-1, 1):
        fin(kit, spot((s * 0.45, -0.02, z), (0, 0, s * 26)), [(0.0, 0.08), (0.14, 0.13), (0.17, 0.0), (0.12, -0.12), (0.0, -0.07)] if s > 0 else [(0.0, 0.08), (0.0, -0.07), (-0.12, -0.12), (-0.17, 0.0), (-0.14, 0.13)], yellow)
    big_eyes(kit, 0.24, -0.375, z + 0.15, 0.19, 50)
    put(kit, spot((0, -0.475, z - 0.03), (90, 0, 0)), kit.ring(0.06, 0.05, 20, 8), plain("#f2a58c", 0.4), tint=0.6)
    put(kit, HERE, nub(kit, (0.09, 0.04, 0.08), 12), plain("#7d3f3a", 0.6), (0, -0.475, z - 0.03), tint=0.3)
