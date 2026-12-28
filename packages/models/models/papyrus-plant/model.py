"""A clump of papyrus growing in a stone tub of water, with two blue lotus flowers."""

import math
import random

from city import water
from egypt import sandstone
from garden import stem
from kit import plain
from mathutils import Vector
from shop import HERE, put, spot, stock
from snow import nub


def build(kit):
    shuffle = random.Random(12)
    stone = sandstone()
    put(kit, HERE, kit.lathe([(0.0, 0.0), (0.66, 0.0), (0.7, 0.05), (0.78, 0.38), (0.86, 0.42), (0.86, 0.52), (0.74, 0.52), (0.72, 0.42), (0.0, 0.42)], 44, sharp=45, radius=0.02), stone, tint=0.5)
    put(kit, HERE, kit.lathe([(0.0, 0.455), (0.73, 0.45)], 36), water(), tint=0.5)
    green, tuft = plain("#5c9a45", 0.6), plain("#8fbf4a", 0.65)

    def head(b):
        """A mop of fine rays."""
        put(kit, b, kit.lathe([(0.0, -0.05), (0.03, -0.04), (0.045, 0.05), (0.0, 0.06)], 10), green, tint=0.3)
        rays = kit.pick(30, 16, 7)
        for i in range(rays):
            a, up = i * 2.39996, 0.32 + 1.05 * ((i * 0.618) % 1)
            way = Vector((math.cos(a) * math.cos(up), math.sin(a) * math.cos(up), math.sin(up)))
            mid = way * 0.19 + Vector((0, 0, 0.05))
            end = way * 0.36 + Vector((0, 0, -0.07 * math.cos(up)))
            wide = kit.pick(0.013, 0.017, 0.034)
            side = Vector((-math.sin(a), math.cos(a), 0)) * wide
            data = kit.mesh([tuple(side * 0.5), tuple(-side * 0.5), tuple(mid - side), tuple(mid + side), tuple(end)], [(0, 1, 2, 3), (3, 2, 4)])
            put(kit, b, data, tuft, tint=0.3 + 0.5 * ((i * 0.37) % 1), density=0.8)

    kit.double_sided = True
    tops = []
    count = kit.pick(13, 13, 9)
    for i in range(count):
        a, r = i * 2.39996, 0.42 * math.sqrt((i + 0.4) / count)
        x, y = r * math.cos(a), r * math.sin(a)
        high = 2.02 - 0.75 * (i / count) + shuffle.uniform(-0.12, 0.08)
        end = Vector((x * 1.75, y * 1.75, high))
        put(kit, HERE, stem(kit, [(x, y, 0.4), (x * 1.15, y * 1.15, high * 0.55), tuple(end)], 0.026), green, tint=shuffle.uniform(0.3, 0.7))
        tops.append(spot(tuple(end), (shuffle.uniform(-8, 8) - y * 22, x * 22, shuffle.uniform(0, 360)), 1.0 - 0.25 * i / count))
    stock(kit, head, tops)
    blue, heart = plain("#6f9fe0", 0.5), plain("sunshine", 0.6)
    for x, y in ((0.5, -0.36), (-0.52, -0.3))[: kit.pick(2, 2, 1)]:
        b = spot((x, y, 0.47), (0, 0, 20))
        put(kit, b, nub(kit, (0.1, 0.1, 0.1), 12), heart, (0, 0, 0.05), density=0.8)
        for ring, n, lean in ((0, 7, 28), (1, 7, 58)):
            for i in range(kit.pick(n, n, 4)):
                petal = nub(kit, (0.06, 0.03, 0.2), 10)
                put(kit, b @ spot((0, 0, 0.03), (0, 0, 360 / kit.pick(n, n, 4) * (i + ring / 2))) @ spot((0, 0, 0), (lean, 0, 0)) @ spot((0, 0, 0.1)), petal, blue, tint=0.35 + 0.35 * ring, density=0.8)
    for x, y, r in ((0.2, -0.56, 0.13), (-0.2, -0.58, 0.11), (-0.6, 0.1, 0.12), (0.6, 0.12, 0.1))[: kit.pick(4, 4, 2)]:
        put(kit, spot((x, y, 0.465)), kit.lathe([(0.0, 0.0), (r, 0.0), (r, 0.012), (0.0, 0.012)], 18), green, tint=0.7, density=0.7)
