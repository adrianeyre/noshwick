"""Five pieces of rolled sushi with a dab of wasabi, on a blue plate."""

import math

from kit import plain
from shop import HERE, put, spot
from sushi import dish, roll


def build(kit):
    dish(kit, HERE, 0.55, "#3f7fb8")
    fillings = ("salmon", "cucumber", "tuna", "egg", "salmon")
    for i, filling in enumerate(fillings):
        a = math.radians(72 * i - 60)
        roll(kit, spot((0.265 * math.cos(a), 0.265 * math.sin(a), 0.055), (0, 0, 40 * i), 1.0), 0.172, 0.38, filling, kit.pick(36, 36, 32))
    if kit.detail != "low":
        put(kit, HERE, kit.blob([((0, 0, 0.09), 0.13), ((0.02, 0.01, 0.15), 0.08)], 0.012, 3, kit.pick(500, 200, 60)), plain("#9ac653", 0.6, 20.0, 0.003), tint=0.6)
