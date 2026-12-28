"""A friendly grey reef shark with a wide smile."""

import math

from harbour import shift
from kit import plain
from reef import big_eyes, fin, skin
from shop import HERE, put, spot
from snow import along, nub


def build(kit):
    look, grey = skin("#7f93a8", "#f2ece0", 0.52, 0.1), plain("#71869c", 0.4)
    z = 1.12
    body = along([((0, 1.7, z + 0.04), (0.3, 0.7, 0.36)), ((0, 1.0, z), (0.72, 1.0, 0.76)), ((0, 0.2, z), (1.12, 1.5, 1.14)), ((0, -0.7, z), (1.16, 1.4, 1.12)), ((0, -1.4, z + 0.04), (0.92, 0.9, 0.82)), ((0, -1.86, z + 0.1), (0.56, 0.6, 0.44))], 4)
    shape = kit.blob(body, 0.036, 14, kit.pick(5200, 1900, 420))
    put(kit, HERE, shape, look, tint=0.55, grain=1)
    fin(kit, spot((0, 0.0, z + 0.46), (0, 0, 90)), [(-0.42, 0.0), (-0.1, 0.4), (0.3, 0.78), (0.44, 0.74), (0.3, 0.36), (0.36, -0.06)], grey, 0.14)
    fin(kit, spot((0, 1.16, z + 0.28), (0, 0, 90)), [(-0.14, 0.0), (0.12, 0.22), (0.2, 0.2), (0.16, -0.04)], grey, 0.09)
    fin(kit, spot((0, 1.86, z + 0.06), (0, 0, 90)), [(-0.18, 0.1), (0.1, 0.42), (0.4, 0.92), (0.55, 0.9), (0.4, 0.36), (0.3, 0.02), (0.4, -0.3), (0.32, -0.42), (0.08, -0.26), (-0.18, -0.1)], grey, 0.12)
    for s in (-1, 1):
        side = [(0.0, 0.3), (0.5, 0.1), (0.86, -0.28), (0.84, -0.42), (0.44, -0.3), (0.0, -0.2)]
        points = side if s > 0 else [(-x, y) for x, y in reversed(side)]
        put(kit, spot((s * 0.42, -0.42, z - 0.22), (-90, 0, 0)), kit.plate(points, 0.12, 0.05, 2), grey, turn=(0, s * -24, 0), tint=0.55)
        for i in range(3 if kit.detail != "low" else 0):
            put(kit, spot((s * 0.545, -0.92 + 0.13 * i, z + 0.06), (0, 0, 0)), kit.tube([(0, 0, -0.17), (s * 0.02, 0.02, 0), (0, 0, 0.16)], [0.013, 0.013], 6, 6), plain("#5a6c80", 0.6), density=0.6)
    big_eyes(kit, 0.36, -1.6, z + 0.24, 0.19, 34)
    # The smile lies on its face.
    put(kit, HERE, kit.tube([(-0.35, -1.62, z + 0.0), (-0.24, -1.98, z - 0.03), (0, -2.12, z - 0.035), (0.24, -1.98, z - 0.03), (0.35, -1.62, z + 0.0)], [0.02, 0.02], 8, 20), plain("#4f5d70", 0.6), density=0.7)
    for i in range(7 if kit.detail != "low" else 0):
        t = -0.75 + 0.25 * i
        a = t * 1.0
        put(kit, spot((0.27 * math.sin(a * 1.2), -1.8 - 0.29 * math.cos(a * 1.2), z - 0.07), (0, 0, math.degrees(a))), kit.plate([(-0.035, 0.03), (0.0, -0.045), (0.035, 0.03)], 0.03, 0.008, 1), plain("#fffaf0", 0.3), density=0.6)
    for s in (-1, 1) if kit.detail != "low" else ():
        put(kit, HERE, nub(kit, (0.05, 0.04, 0.035), 10), plain("#4f5d70", 0.6), (s * 0.13, -2.1, z + 0.13), density=0.5)
    shift(kit, y=-0.13, z=-0.5)
