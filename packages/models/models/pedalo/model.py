"""A pedal boat shaped like a swan, with two seats."""

import math

from kit import paint, plain
from shop import HERE, put, spot
from shore import CORAL, CREAM, SEA, SUN
from snow import along, nub


def build(kit):
    white, blue = paint(CREAM, 0.3, edges=0), paint(SEA, 0.35)
    # Two floats, and a body between them.
    for x in (-0.78, 0.78):
        float_ = kit.ball((0.62, 3.6, 0.6), kit.pick(40, 24, 12))
        for v in float_.vertices:
            v.co.y = math.copysign(abs(v.co.y / 1.8) ** 0.75 * 1.8, v.co.y)
        put(kit, HERE, float_, blue, (x, 0, 0.3), tint=0.5)
    body = [((0, 0.95, 0.8), (1.9, 1.3, 0.76)), ((0, 0.2, 0.76), (2.0, 1.7, 0.7)), ((0, -0.7, 0.78), (1.7, 1.4, 0.7)), ((0, -1.2, 0.86), (1.0, 0.9, 0.7))]
    put(kit, HERE, kit.blob(along(body, 3), 0.045, 12, kit.pick(3600, 1300, 320)), white, tint=0.55)
    # Wings along the sides, with three rows of feathers.
    for side in (-1, 1):
        for k, (y, z, long) in enumerate(((0.1, 1.02, 1.6), (0.28, 1.18, 1.5), (0.44, 1.34, 1.36))):
            wing = kit.ball((0.2, long, 0.44), 24)
            for v in wing.vertices:
                v.co.z += 0.16 * (v.co.y / long * 2) ** 2 * (1 if v.co.y > 0 else 0.1)
            put(kit, spot((side * (0.98 - 0.045 * k), y, z), (8, side * -9, side * 4)), wing, white, tint=0.5 + 0.12 * k)
        put(kit, HERE, kit.box((0.72, 0.62, 0.16), 0.06, 3), paint(CORAL, 0.5), (side * 0.41, 0.36, 1.12), tint=0.6)
        put(kit, spot((side * 0.41, 0.78, 1.42), (-12, 0, 0)), kit.box((0.7, 0.15, 0.68), 0.06, 3), paint(CORAL, 0.5), tint=0.6)
        for turn in (0, 180):
            b = spot((side * 0.4, -0.62, 1.12), (turn + 20, 0, 0))
            put(kit, b, kit.box((0.05, 0.05, 0.24), 0.012, 1), paint("steel", 0.35, 0.6), (0.06 if turn else -0.06, 0, 0.1), tint=0.5)
            put(kit, b, kit.box((0.2, 0.12, 0.05), 0.015, 2), paint(SUN, 0.5), (0.1 if turn else -0.1, 0, 0.22), tint=0.6)
        put(kit, spot((side * 0.4, -0.62, 1.12), (0, 90, 0)), kit.rod(0.035, 0.46, 12, 0.01), paint("steel", 0.35, 0.6), tint=0.5)
    # The neck, the head and the tail.
    neck = [(0, -1.32, 0.9), (0, -1.66, 1.42), (0, -1.42, 1.98), (0, -1.24, 2.42), (0, -1.48, 2.72)]
    put(kit, HERE, kit.tube(neck, [0.34, 0.24, 0.19, 0.18, 0.2], kit.pick(24, 16, 9), kit.pick(26, 16, 8)), white, tint=0.55)
    put(kit, HERE, kit.blob([((0, -1.5, 2.72), (0.44, 0.5, 0.44)), ((0, -1.66, 2.68), (0.34, 0.36, 0.32))], 0.02, 6, kit.pick(1000, 380, 100)), white, tint=0.6)
    beak = kit.ball((0.24, 0.46, 0.17), 20)
    put(kit, HERE, beak, paint("#ef8a3c", 0.35), (0, -1.9, 2.62), (16, 0, 0), tint=0.6)
    put(kit, HERE, nub(kit, (0.2, 0.16, 0.16), 14), plain("#3a2f36", 0.4), (0, -1.76, 2.75), tint=0.4)
    for side in (-1, 1):
        put(kit, HERE, nub(kit, (0.05, 0.08, 0.1), 14), plain("#2a1c1e", 0.1), (side * 0.2, -1.62, 2.8), tint=0.4)
    put(kit, HERE, kit.blob(along([((0, 1.4, 0.95), (1.0, 0.5, 0.5)), ((0, 1.72, 1.3), (0.5, 0.4, 0.5))], 3), 0.035, 8, kit.pick(900, 340, 90)), white, tint=0.55)
    put(kit, spot((0, -0.4, 1.12), (24, 0, 0)), kit.tube([(0, 0, 0), (0, 0, 0.42)], [0.03, 0.03], 10, 1), paint("steel", 0.35, 0.6), tint=0.5)
    put(kit, spot((0, -0.57, 1.5), (24, 0, 0)), kit.ring(0.15, 0.04, 26, 8), paint("charcoal", 0.5), tint=0.5)
