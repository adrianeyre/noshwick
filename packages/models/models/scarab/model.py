"""A scarab amulet in blue glaze and gold, which opens a sealed door."""

import math

from egypt import glaze, gold
from kit import paint
from shop import HERE, put


def build(kit):
    blue, deep = glaze("#2f93b0"), glaze("#1f6d8f")
    base = kit.lathe([(0.0, 0.0), (0.46, 0.0), (0.49, 0.03), (0.49, 0.08), (0.46, 0.11), (0.0, 0.11)], 44, sharp=50)
    for v in base.vertices:
        v.co.y *= 1.14
    put(kit, HERE, base, gold(), tint=0.5)
    # A domed back, the plate behind the head, and the head.
    def dome(size, look, at, tint):
        shape = kit.ball(size, 32)
        for v in shape.vertices:
            v.co.z = max(0.0, v.co.z)
        put(kit, HERE, shape, look, at, tint=tint)

    dome((0.8, 0.82, 0.7), blue, (0, 0.13, 0.09), 0.5)
    dome((0.7, 0.4, 0.6), deep, (0, -0.24, 0.09), 0.5)
    dome((0.44, 0.28, 0.4), blue, (0, -0.43, 0.09), 0.6)
    put(kit, HERE, kit.tube([(-0.36, -0.14, 0.17), (-0.24, -0.12, 0.345), (0, -0.11, 0.425), (0.24, -0.12, 0.345), (0.36, -0.14, 0.17)], [0.022, 0.022], 8, 16), gold(), tint=0.6)
    put(kit, HERE, kit.tube([(0, -0.12, 0.42), (0, 0.13, 0.44), (0, 0.38, 0.365), (0, 0.53, 0.13)], [0.02, 0.018], 8, 14), gold(), tint=0.6)
    for side in (-1, 1):
        put(kit, HERE, kit.ball((0.09, 0.09, 0.09), 12), paint("#2a1c1e", 0.1, edges=0), (side * 0.13, -0.5, 0.22), tint=0.4)
        # Legs are folded against the base.
        for points in ([(0.28, -0.3, 0.16), (0.44, -0.42, 0.16), (0.36, -0.55, 0.14)], [(0.36, 0.0, 0.16), (0.47, 0.08, 0.17), (0.42, 0.25, 0.14)], [(0.34, 0.22, 0.16), (0.42, 0.36, 0.17), (0.28, 0.5, 0.14)])[: kit.pick(3, 3, 0)]:
            put(kit, HERE, kit.tube([(side * x, y, z) for x, y, z in points], [0.045, 0.028], 10, 8), deep, tint=0.5)
        # Ridges run back over the wings.
        for x in (0.13, 0.25)[: kit.pick(2, 2, 0)]:
            line = [(side * x, 0.13 + 0.41 * t, 0.09 + 0.35 * math.sqrt(max(0.0, 1 - (x / 0.4) ** 2 - t * t))) for t in (-0.45, -0.2, 0.1, 0.4, 0.65, 0.8)]
            put(kit, HERE, kit.tube(line, [0.011, 0.011], 6, 12), gold(), density=0.6)
