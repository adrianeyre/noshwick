"""A bamboo steamer in two tiers, open on top, with dumplings inside."""

import math

from shop import HERE, put, spot, stock
from sushi import bamboo, dumpling


def tier(kit, z, r, high):
    cane = bamboo()
    put(kit, HERE, kit.lathe([(r * 0.9, z), (r * 0.985, z), (r * 0.985, z + high), (r * 0.9, z + high), (r * 0.9, z)], 56, sharp=50), cane, tint=0.45, grain=0)
    for low, tall in ((0.0, 0.3), (0.72, 0.28)):
        put(kit, HERE, kit.lathe([(r * 0.97, z + high * low), (r * 1.0, z + high * (low + 0.03)), (r * 1.0, z + high * (low + tall - 0.03)), (r * 0.97, z + high * (low + tall))], 56, sharp=50), bamboo("#e6c883", "#c99a4e"), tint=0.6, grain=0)
    if kit.detail != "low":
        # Two pins tie the ends of each hoop.
        for turn in (0, 180):
            for level in (0.15, 0.86):
                put(kit, spot((0, 0, z), (0, 0, turn)), kit.box((0.05, 0.02, high * 0.24), 0.006, 1), bamboo("#b98a42", "#94672c"), (0.0, -r * 1.0, high * level), tint=0.4)


def build(kit):
    r = 0.57
    tier(kit, 0.0, r, 0.36)
    tier(kit, 0.37, r, 0.36)
    # A woven floor.
    count = kit.pick(15, 9, 0)
    put(kit, HERE, kit.lathe([(0.0, 0.56), (r * 0.92, 0.56)], 40), bamboo("#cfa758", "#a87a38"), tint=0.4)
    for i in range(count):
        x = -r * 0.86 + 2 * r * 0.86 * (i + 0.5) / count
        long = 2 * math.sqrt((r * 0.9) ** 2 - x * x)
        put(kit, HERE, kit.box((1.6 * r / count * 0.8, long, 0.02), 0.005, 1), bamboo(), (x, 0, 0.568), tint=0.4 + 0.2 * (i % 2), density=0.7)
    places = [spot((0, 0, 0.575), (0, 0, 10), 1.12)] + [spot((0.335 * math.cos(math.radians(a)), 0.335 * math.sin(math.radians(a)), 0.575), (0, 0, a), 1.0) for a in range(20, 380, 72 if kit.detail != "low" else 90)]
    stock(kit, lambda b: dumpling(kit, b, 0.36), places)
