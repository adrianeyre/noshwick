"""A pumpkin lantern with a big friendly grin and a light inside."""

import math

from haunted import GLOW, MOSS
from kit import plain
from shop import HERE, put, spot
from snow import nub


def build(kit):
    skin = plain("#ee7a22", 0.42, 18.0, 0.002)
    vertices, faces, around, rows = [], [], kit.pick(80, 60, 30), kit.pick(20, 14, 8)
    for j in range(rows + 1):
        t = math.pi * j / rows
        for i in range(around):
            a = 2 * math.pi * i / around
            rib = 1 - 0.075 * abs(math.cos(5 * a)) ** 6 * math.sin(t)
            r = 0.5 * math.sin(t) ** 0.8 * rib
            vertices.append((r * math.cos(a), r * math.sin(a), 0.4 - 0.4 * math.cos(t) * (1 - 0.18 * math.exp(-((r / 0.16) ** 2)))))
    for j in range(rows):
        for i in range(around):
            k = (i + 1) % around
            faces.append((j * around + i, j * around + k, (j + 1) * around + k, (j + 1) * around + i))
    put(kit, HERE, kit.mesh(vertices, faces), skin, tint=0.55)
    light = plain(GLOW, 0.35, creases=0.0)

    def on(x, z, lean=0):
        """A place on the front of the skin."""
        q = math.sqrt(max(0.02, 1 - ((z - 0.4) / 0.4) ** 2)) ** 0.8 * 0.5
        y = -math.sqrt(max(0.01, q * q - x * x))
        return spot((x, y + 0.012, z), (-(z - 0.4) * 62, 0, math.degrees(math.asin(x / q)) + lean))

    for s in (-1, 1):
        put(kit, on(s * 0.17, 0.5), kit.plate([(-0.085, -0.07), (0.085, -0.07), (0.05, 0.05), (0.0, 0.1), (-0.05, 0.05)], 0.05, 0.012, kit.pick(2, 1, 1)), light, tint=0.6)
        put(kit, on(s * 0.17 - 0.02, 0.49), nub(kit, kit.pick((0.05, 0.06, 0.07), (0.05, 0.06, 0.07), (0.06, 0.1, 0.09)), 12), plain("#33303c", 0.2), tint=0.4)
    put(kit, on(0, 0.42), kit.plate([(-0.04, -0.03), (0.04, -0.03), (0.0, 0.05)], 0.05, 0.008, 1), light, tint=0.6)
    n = kit.pick(9, 9, 7)
    for i in range(n):
        x = 0.27 * (2 * i / (n - 1) - 1)
        high = 0.27 + 0.62 * x * x
        put(kit, on(x, high), kit.box((0.74 / n, 0.05, 0.1 - 0.5 * x * x), 0.012, kit.pick(2, 1, 1)), light, tint=0.6)
    put(kit, HERE, kit.tube([(0, 0, 0.72), (0.01, 0, 0.84), (0.06, 0.01, 0.93), (0.13, 0.02, 0.95)], [0.075, 0.045, 0.04, 0.05], kit.pick(12, 8, 5), kit.pick(8, 5, 3)), plain(MOSS, 0.75, 20.0, 0.005), tint=0.5)
    if kit.detail != "low":
        put(kit, HERE, kit.tube([(0.02, 0, 0.8), (-0.12, -0.1, 0.86), (-0.22, -0.06, 0.8), (-0.24, -0.16, 0.76), (-0.32, -0.12, 0.72)], [0.016, 0.01], 6, 18), plain(MOSS, 0.75), tint=0.6)
    put(kit, spot((-0.15, 0.06, 0.83), (-14, 8, 30)), kit.plate([(0, -0.14), (0.1, -0.06), (0.14, 0.05), (0.05, 0.05), (0, 0.13), (-0.05, 0.05), (-0.14, 0.05), (-0.1, -0.06)], 0.02, 0.006, 1), plain("#6f9a45", 0.7), turn=(-90, 0, 0), tint=0.6)
