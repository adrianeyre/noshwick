"""A skiff of bundled papyrus with high curved ends, a paddle and a basket of fish."""

import math

from bedroom import wicker
from egypt import BLUE, RED
from harbour import fish, rope
from kit import plain, wood
from mathutils import Vector
from plants import straw
from shop import HERE, put, spot, stock


def build(kit):
    reed = straw("#cfae5c", (0.5, 9.0, 9.0), 0.3, 2.0, 0.02)
    long = 2.62

    def line(s):
        """Along the boat, from the stern at 1 to the bow at -1: how wide, and how high its floor is."""
        a = abs(s)
        return max(0.0, 1 - a**2.6), 0.2 + 1.05 * max(0.0, (a - 0.35) / 0.65) ** 2.3

    # Bundles side by side, that come together at both ends.
    count = 7
    for i in range(count):
        side = (i - (count - 1) / 2) / ((count - 1) / 2)
        points, radii = [], []
        n = kit.pick(18, 12, 8)
        for k in range(n + 1):
            s = -1 + 2 * k / n
            wide, z = line(s)
            points.append((side * (0.52 * wide + 0.045), s * long * (1 - 0.05 * (abs(s) ** 6)), z + 0.27 * abs(side) ** 3 * wide))
            radii.append(0.16 * wide**0.5 + 0.055)
        put(kit, HERE, kit.tube(points, radii, kit.pick(12, 9, 7), n), reed, tint=0.35 + 0.1 * (i % 3), grain=1)
    # The rail is a thicker roll on each side.
    for side in (-1, 1):
        points = []
        for k in range(15):
            s = -0.94 + 1.88 * k / 14
            wide, z = line(s)
            points.append((side * (0.59 * wide + 0.03), s * long * 0.98, z + 0.4 * wide**0.5 + 0.05))
        put(kit, HERE, kit.tube(points, [0.09, 0.11, 0.09], kit.pick(12, 9, 6), kit.pick(26, 16, 8)), reed, tint=0.65, grain=1)
    # Bindings of cord, some of them painted.
    for k, s in enumerate((-0.9, -0.78, -0.62, -0.42, -0.2, 0.05, 0.3, 0.5, 0.68, 0.82, 0.92)[:: kit.pick(1, 1, 2)]):
        wide, z = line(s)
        arc = []
        for j in range(13):
            a = math.pi * (1.0 + j / 12)
            arc.append(((0.69 * wide + 0.105) * math.cos(a), s * long, z + 0.36 * wide**0.5 + (0.54 * wide**0.5 + 0.09) * math.sin(a)))
        put(kit, HERE, kit.tube(arc, [0.026, 0.026], 6, kit.pick(20, 14, 8)), plain((RED, BLUE)[k % 2], 0.8) if abs(s) > 0.75 else plain("#8f6a3c", 0.85), density=0.7)
    # Both ends finish as an open flower.
    for way in (-1, 1):
        b = spot((0, way * long * 0.965, 1.22), (way * -38, 0, 0))
        put(kit, b, kit.lathe([(0.05, -0.08), (0.075, 0.05), (0.17, 0.24), (0.0, 0.26)], 18, sharp=50), plain("#6fa84e", 0.7), tint=0.5)
        put(kit, b, kit.lathe([(0.07, -0.02), (0.1, 0.0), (0.09, 0.05), (0.07, 0.05)], 16), plain(RED, 0.7), tint=0.5)
    # In the boat: a reed mat, a basket of fish, and a paddle.
    put(kit, spot((0, 0.45, 0.4)), kit.box((0.8, 1.0, 0.05), 0.02, 2), wicker("#c9a254"), tint=0.5)
    b = spot((0.05, -0.75, 0.4))
    put(kit, b, kit.lathe([(0.0, 0.0), (0.22, 0.0), (0.3, 0.26), (0.27, 0.27), (0.22, 0.12), (0.0, 0.12)], 28, sharp=60), wicker("#d9b063"), tint=0.5)
    stock(kit, lambda c: fish(kit, c, 0.42, "#7a9aa8", "#eaf1f2", 0.7), [b @ spot((dx, dy, 0.24 + dz), (80, 0, t)) for dx, dy, dz, t in ((0, -0.07, 0, 20), (0.03, 0.07, 0.02, 150), (-0.03, 0.0, 0.06, 80))[: kit.pick(3, 3, 1)]])
    oak = wood("oak")
    put(kit, HERE, kit.tube([(-0.28, -0.4, 0.62), (0.3, 1.5, 0.98)], [0.03, 0.028], 10, 1), oak, tint=0.5)
    put(kit, spot((-0.35, -0.62, 0.58), (10, 0, -17)), kit.box((0.2, 0.52, 0.035), 0.016, 2), oak, tint=0.6)
