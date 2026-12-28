"""A beach ball in six colours."""

import math

from kit import paint
from shop import put, spot
from shore import CORAL, CREAM, SEA, SUN, slices


def build(kit):
    b = spot((0, 0, 0.6), (24, 16, 10))
    steps = kit.pick(20, 12, 7)
    profile = [(0.6 * math.sin(math.pi * i / steps), -0.6 * math.cos(math.pi * i / steps)) for i in range(steps + 1)]
    slices(kit, b, profile, (CORAL, CREAM, SUN, CREAM, SEA, CREAM), 6, kit.pick(48, 30, 12), 0.22)
    for z in (-1, 1):
        put(kit, b @ spot((0, 0, z * 0.572), (0, 0 if z > 0 else 180, 0)), kit.lathe([(0.0, 0.034), (0.09, 0.031), (0.125, 0.018), (0.13, 0.006), (0.0, 0.0)], 24), paint(CREAM, 0.3), tint=0.6)
