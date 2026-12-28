"""A crooked bare tree with a friendly face in its bark, an owl's hole, orange leaves and a hanging lantern."""

import math
import random

from haunted import GLOW, happy_face, iron
from harbour import shift
from kit import material, plain
from reef import arm
from shop import HERE, put, spot
from snow import along, nub


@material
def bark(n, colour="#6b5150", light="#8f7168"):
    at = n.attribute("local", vector=True)
    ridges = n.noise(n.stretch(at, (0.8, 6.0, 6.0)), 1.8, 2.0, 0.5)
    shade = n.mix(n.smooth(ridges, 0.36, 0.64), colour, light)
    return n.finish(shade, 0.85, height=ridges, bump=0.025, edges=0.3, creases=0.5)


def build(kit):
    look = bark()
    put(kit, HERE, kit.lathe([(0.0, 0.0), (1.42, 0.0), (1.3, 0.09), (0.8, 0.2), (0.0, 0.24)], kit.pick(40, 40, 60)), plain("#7f9f52", 0.92, 12.0, 0.02), tint=0.5)
    trunk = [((0.0, 0, 0.3), (0.95, 0.9, 0.8)), ((0.04, 0, 0.9), (0.72, 0.68, 0.8)), ((-0.06, 0, 1.6), (0.64, 0.62, 0.8)), ((-0.22, 0, 2.2), (0.56, 0.54, 0.7)), ((-0.2, 0, 2.8), (0.44, 0.44, 0.7))]
    roots = [((0.62 * math.cos(a), 0.62 * math.sin(a), 0.2), (0.6, 0.6, 0.3)) for a in (0.4, 1.6, 2.7, 3.9, 5.3)]
    put(kit, HERE, kit.blob(along(trunk, 2) + roots, 0.045, 5, kit.pick(4200, 1500, 340)), look, tint=0.5)
    shuffle = random.Random(4)
    orange = (plain("#e8873a", 0.75), plain("#d9593c", 0.75), plain("#f0b54a", 0.75))
    leaves = []

    def branch(at, points, r):
        line = [at, *points]
        put(kit, HERE, kit.tube(line, [r, r * 0.75, r * 0.45, r * 0.18], kit.pick(12, 8, 5), kit.pick(18, 10, 5)), look, tint=0.5)
        for k, start in enumerate(line[1:]):
            for s in (-1, 1):
                end = tuple(c + d for c, d in zip(start, (shuffle.uniform(0.1, 0.34) * s, shuffle.uniform(-0.28, 0.28), shuffle.uniform(0.16, 0.42))))
                put(kit, HERE, arm(kit, [start, tuple((a + b) / 2 + 0.04 * s for a, b in zip(start, end)), end], [r * 0.34, r * 0.1], kit.pick(7, 5, 4), kit.pick(6, 4, 1)), look, tint=0.45, density=0.7)
                leaves.append(end)

    branch((-0.2, 0, 2.8), [(-0.34, 0.05, 3.4), (-0.1, 0.1, 3.9), (-0.32, 0.05, 4.36)], 0.19)
    branch((-0.16, 0, 2.6), [(0.36, -0.1, 3.0), (0.92, -0.16, 2.98), (1.26, -0.1, 3.3)], 0.16)
    branch((-0.26, 0, 2.3), [(-0.72, 0.1, 2.72), (-1.06, 0.06, 2.7), (-1.3, 0.0, 3.1)], 0.15)
    branch((-0.2, 0.1, 2.7), [(-0.1, 0.62, 3.1), (0.1, 1.0, 3.12), (0.06, 1.24, 3.5)], 0.13)
    branch((-0.2, -0.05, 2.9), [(-0.36, -0.56, 3.3), (-0.3, -0.94, 3.36), (-0.44, -1.2, 3.74)], 0.12)
    for i, (x, y, z) in enumerate(leaves[:: kit.pick(1, 1, 2)]):
        size = 1.0 if kit.detail != "low" else 1.5
        put(kit, spot((x, y, z), (70 + 30 * math.sin(i), 30 * math.cos(i * 2.0), 57 * i), size), kit.plate([(0, -0.14), (0.09, -0.02), (0.05, 0.12), (0, 0.18), (-0.05, 0.12), (-0.09, -0.02)], 0.03, 0.01, 1), orange[i % 3], tint=0.6)
    for i in range(kit.pick(9, 7, 3)):
        a = i * 2.4
        put(kit, spot((1.0 * math.cos(a), 1.0 * math.sin(a), 0.17), (0, 0, 40 * i)), kit.plate([(0, -0.14), (0.09, -0.02), (0.05, 0.12), (0, 0.18), (-0.05, 0.12), (-0.09, -0.02)], 0.03, 0.01, 1), orange[(i + 1) % 3], turn=(-84, 0, 0), tint=0.6)
    happy_face(kit, spot((-0.02, -0.35, 1.38), (3, 0, 0)), 0.78, apart=0.44, cheeks="#c98472")
    put(kit, HERE, nub(kit, (0.15, 0.24, 0.17), 18), look, (-0.02, -0.38, 1.32), tint=0.7)
    # A lantern hangs from the longest branch.
    dark = iron()
    put(kit, HERE, kit.tube([(0.95, -0.17, 2.96), (0.95, -0.17, 2.5)], [0.016, 0.016], 6, 1), dark, density=0.6)
    b = spot((0.95, -0.17, 2.04))
    put(kit, b, kit.lathe([(0.0, 0.0), (0.17, 0.0), (0.17, 0.05), (0.0, 0.05)], kit.pick(20, 14, 8), sharp=50), dark, tint=0.5)
    put(kit, b, kit.lathe([(0.0, 0.05), (0.12, 0.05), (0.14, 0.18), (0.12, 0.32), (0.0, 0.32)], kit.pick(20, 14, 8)), plain(GLOW, 0.3, creases=0.0), tint=0.6)
    put(kit, b, kit.lathe([(0.0, 0.48), (0.05, 0.44), (0.18, 0.34), (0.17, 0.31), (0.0, 0.31)], kit.pick(20, 14, 8), sharp=50), dark, tint=0.5)
    shift(kit, -0.08)
