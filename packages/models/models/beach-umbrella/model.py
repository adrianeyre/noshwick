"""A large striped umbrella over a rug, a book and a pair of flip-flops."""

import math

from bedroom import bands
from harbour import rounded
from kit import metal, paint, plain
from shop import HERE, put, spot
from shore import CORAL, CREAM, SEA, SUN, sand, slices


def build(kit):
    put(kit, HERE, kit.lathe([(0.0, 0.2), (0.12, 0.16), (0.28, 0.06), (0.36, 0.0), (0.0, 0.0)], 30, sharp=70), sand(), (0, 0.35, 0), tint=0.5)
    # The pole leans, so that it meets the middle of the shade.
    b = spot((0, 0.35, 0), (0, 0, 0))
    put(kit, b, kit.tube([(0, 0, 0), (0, -0.35, 2.52)], [0.042, 0.038], 16, 1), paint(CREAM, 0.35), tint=0.5)
    r, n = 1.42, 8
    b = b @ spot((0, -0.35, 1.86))
    profile = [(r * math.sin(t), 0.02 + 0.6 * (math.cos(t) - 0.0) / 1.0) for t in [math.pi / 2 * i / 8 for i in range(9)]]
    outside = [(q * 1.0, z) for q, z in reversed(profile)]
    under = [(q * 0.985, z - 0.035) for q, z in profile]
    slices(kit, b, [*outside], (CORAL, CREAM), n, kit.pick(64, 40, 24), 0.75)
    put(kit, b, kit.lathe(under[::-1], kit.pick(48, 32, 16), sharp=80), plain("#f0d9bd", 0.85), tint=0.35)
    for i in range(n):
        look = plain(CORAL if i % 2 == 0 else CREAM, 0.8)
        a = 360 * (i + 0.5) / n
        wide = 2 * r * math.sin(math.pi / n)
        steps = kit.pick(8, 5, 2)
        edge = [(-wide / 2, 0.03)] + [(-wide / 2 * math.cos(math.pi * k / steps), -0.05 - 0.11 * math.sin(math.pi * k / steps)) for k in range(steps + 1)] + [(wide / 2, 0.03)]
        put(kit, b @ spot(turn=(0, 0, a)) @ spot((r * math.cos(math.pi / n) + 0.0, 0, 0.0), (0, 0, 90)), kit.plate(edge, 0.03, 0.008, 1), look, tint=0.5)
        if kit.detail != "low":
            q = math.radians(360 * i / n)
            put(kit, b, kit.tube([(0, 0, 0.36), (r * 0.62 * math.cos(q), r * 0.62 * math.sin(q), 0.41)], [0.012, 0.012], 6, 1), metal("steel", 0.35), tint=0.5)
    put(kit, b, kit.lathe([(0.0, 0.8), (0.05, 0.78), (0.075, 0.7), (0.05, 0.64), (0.0, 0.62)], 20), paint(SUN, 0.3), tint=0.6)
    # The rug, a book and flip-flops.
    put(kit, spot((0.1, -0.5, 0.025), (0, 0, 6)), kit.box((1.9, 1.2, 0.05), 0.02, 2), bands(SEA, CREAM, 0.32), tint=0.5)
    b = spot((0.6, -0.5, 0.07), (0, 0, 24))
    for s in (-1, 1):
        put(kit, b @ spot((s * 0.12, 0, 0.02), (0, s * 8, 0)), kit.box((0.24, 0.32, 0.03), 0.01, 2), paint(CREAM, 0.7), tint=0.6)
        put(kit, spot((-0.5 + s * 0.11, -0.75, 0.075), (0, 0, s * -8)), kit.plate(rounded([(-0.07, -0.15), (0.07, -0.15), (0.08, 0.16), (-0.08, 0.16)], 0.06, 3), 0.045, 0.015, 2), paint(SUN, 0.6), turn=(-90, 0, 0), tint=0.5)
        put(kit, spot((-0.5 + s * 0.11, -0.79, 0.1), (0, 0, s * -8)), kit.tube([(-0.065, 0.03, 0.0), (0, -0.06, 0.045), (0.065, 0.03, 0.0)], [0.013, 0.013], 6, 8), paint(CORAL, 0.6), density=0.6)
