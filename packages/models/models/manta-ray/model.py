"""A blue manta ray that glides with its wings up, with white spots on its back."""

import math

from harbour import shift
from kit import plain
from reef import big_eyes, skin
from shop import HERE, put, spot


def build(kit):
    n, m = kit.pick(48, 28, 14), kit.pick(18, 11, 6)
    look = skin("#41729f", "#f0ece0", 0.1, 0.01, "#a9d3e6", 3.0)
    top, under = [], []
    for i in range(n + 1):
        u = -1 + 2 * i / n
        span = abs(u)
        front = -0.72 + 0.86 * span ** 1.5
        back = 0.66 - 0.5 * span ** 0.7 + 0.01 * span ** 4
        lift = 0.52 + 0.62 * span ** 2.1
        thick = 0.36 * (1 - span) ** 0.75 + 0.03
        for j in range(m + 1):
            t = j / m
            y = front + (back - front) * t
            bulge = math.sin(math.pi * t ** 0.75)
            x = 1.6 * u * (1 - 0.04 * span)
            top.append((x, y, lift + thick * bulge * 0.72))
            under.append((x, y, lift - thick * bulge * 0.34))
    count = len(top)
    faces, low = [], []
    for i in range(n):
        for j in range(m):
            q = i * (m + 1) + j
            faces.append((q, q + m + 1, q + m + 2, q + 1))
            low.append((q, q + 1, q + m + 2, q + m + 1))
    back = skin("#41729f", "#41729f", -9, 0.1, "#a9d3e6", 3.0)
    put(kit, HERE, kit.mesh(top, faces), back, tint=0.55)
    put(kit, HERE, kit.mesh(under, low), plain("#f3ecdc", 0.5), tint=0.6)
    for s in (-1, 1):
        put(kit, HERE, kit.tube([(s * 0.26, -0.6, 0.6), (s * 0.34, -0.86, 0.55), (s * 0.24, -1.06, 0.46)], [0.1, 0.085, 0.03], 12, 8), plain("#365f87", 0.4), tint=0.6)
    big_eyes(kit, 0.4, -0.55, 0.72, 0.13, 26)
    put(kit, HERE, kit.tube([(0, 0.6, 0.55), (0, 1.0, 0.5), (0.1, 1.4, 0.36), (0.02, 1.72, 0.2)], [0.085, 0.045, 0.03, 0.01], 10, 14), plain("#365f87", 0.4), tint=0.5)
    put(kit, spot((0, 0.52, 0.62), (0, 0, 90)), kit.plate([(-0.14, 0), (0.12, 0.2), (0.17, 0.0)], 0.05, 0.02, 1), plain("#365f87", 0.4), tint=0.6)
    shift(kit, y=-0.3, z=-0.13)
