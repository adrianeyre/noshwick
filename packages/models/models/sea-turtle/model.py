"""A green sea turtle that swims just above the sand, with a patterned shell."""

import math

from harbour import shift
from kit import plain
from reef import big_eyes, coral
from shop import HERE, put, spot


def build(kit):
    z = 0.66
    hide = coral("#6fae78", "#cfe3a8", 0.01, 6.0)
    shell = kit.ball((1.7, 2.0, 1.0), kit.pick(48, 28, 14))
    for v in shell.vertices:
        v.co.z = v.co.z if v.co.z > 0 else v.co.z * 0.34
        v.co.x *= 1 - 0.16 * max(0, v.co.y)
    put(kit, HERE, shell, plain("#8a5a3c", 0.45, 9.0, 0.006), (0, 0.12, z), tint=0.5)
    # Plates on the shell.
    def on(x, y):
        k = max(0.0, 1 - (x / 0.85) ** 2 - (y / 1.0) ** 2)
        return 0.5 * math.sqrt(k)
    plates = [(0, y, 0.25) for y in (-0.6, -0.2, 0.2, 0.6)] + [(s * 0.42, y, 0.23) for s in (-1, 1) for y in (-0.42, 0.0, 0.4)]
    for x, y, r in plates:
        ring = [(x + r * 0.92 * math.cos(math.radians(60 * i + 30)), y + r * 0.82 * math.sin(math.radians(60 * i + 30))) for i in range(6)]
        vertices = [(x, y, on(x, y) + 0.036)] + [(px, py, on(px, py) + 0.022) for px, py in ring] + [(x + (px - x) * 1.12, y + (py - y) * 1.12, on(x + (px - x) * 1.12, y + (py - y) * 1.12) - 0.01) for px, py in ring]
        faces = [(0, 1 + i, 1 + (i + 1) % 6) for i in range(6)] + [(1 + i, 7 + i, 7 + (i + 1) % 6, 1 + (i + 1) % 6) for i in range(6)]
        put(kit, spot((0, 0.12, z)), kit.mesh(vertices, faces), plain("#c98f52" if (round(y * 5) % 2 == 0) else "#b87a45", 0.45), tint=0.6)
    rim = kit.lathe([(0.92, -0.06), (1.02, -0.03), (1.02, 0.03), (0.92, 0.07)], kit.pick(48, 30, 16))
    for v in rim.vertices:
        v.co.x *= 0.86 * (1 - 0.13 * max(0, v.co.y))
    put(kit, spot((0, 0.12, z)), rim, plain("#e3bd7a", 0.5), tint=0.5)
    put(kit, HERE, kit.ball((1.4, 1.7, 0.3), 26), plain("#f0dca4", 0.6), (0, 0.12, z - 0.12), tint=0.5)
    put(kit, HERE, kit.blob([((0, -0.92, z + 0.06), (0.36, 0.44, 0.34)), ((0, -1.2, z + 0.14), (0.44, 0.5, 0.4)), ((0, -1.36, z + 0.1), (0.34, 0.3, 0.28))], 0.02, 8, kit.pick(1300, 480, 120)), hide, tint=0.6)
    big_eyes(kit, 0.185, -1.3, z + 0.2, 0.14, 30)
    if kit.detail != "low":
        put(kit, HERE, kit.tube([(-0.11, -1.48, z + 0.06), (0, -1.515, z + 0.035), (0.11, -1.48, z + 0.06)], [0.01, 0.01], 6, 8), plain("#3f6f4f", 0.6), density=0.6)
    for s in (-1, 1):
        for y, long, sweep, drop, wide in ((-0.55, 1.1, 34, 14 if s > 0 else -16, 0.44), (0.86, 0.6, 58, 8, 0.32)):
            flipper = kit.ball((long, wide, 0.13), kit.pick(28, 18, 9))
            for v in flipper.vertices:
                t = v.co.x / long + 0.5
                v.co.x += long / 2
                v.co.y = v.co.y * (1.1 - 0.5 * t) + 0.26 * t * t
            put(kit, spot((s * 0.56, y, z - 0.06), (0, 0, 0 if s > 0 else 180)) @ spot(turn=(0 if s > 0 else 180, 0, 0)) @ spot(turn=(0, drop, sweep if s > 0 else sweep)), flipper, hide, tint=0.5)
    put(kit, HERE, kit.tube([(0, 1.06, z - 0.06), (0, 1.3, z - 0.1)], [0.09, 0.015], 12, 3), hide, tint=0.5)
    shift(kit, z=-0.2)
