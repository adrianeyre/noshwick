"""A round pond inside a ring of stones, with lily pads, bulrushes and a frog."""

import math
import random

from mathutils import Vector

from city import water
from garden import blade_leaf, flowers, leaf_skin, pebble, small_eyes, stem, stones
from kit import paint, plain
from shop import put, spot, stock


def frog(kit, base):
    green, belly = paint("#6fb53c", 0.38, edges=0), paint("#e6eea4", 0.45, edges=0)
    body = [((0, 0.05, 0.13), (0.3, 0.36, 0.22)), ((0, -0.1, 0.2), (0.29, 0.26, 0.2))]
    for x in (-1, 1):
        body += [((x * 0.15, 0.1, 0.09), (0.15, 0.27, 0.16)), ((x * 0.09, -0.13, 0.29), (0.12, 0.12, 0.12))]
    put(kit, base, kit.blob(body, 0.014, 6, kit.pick(1800, 560, 160)), green, tint=0.6)
    put(kit, base, kit.ball((0.23, 0.2, 0.15), 20), belly, (0, -0.125, 0.165), tint=0.6)
    for x in (-1, 1):
        put(kit, base, kit.blob([((x * 0.13, -0.18, 0.02), (0.13, 0.12, 0.04)), ((x * 0.12, -0.13, 0.07), (0.07, 0.07, 0.13))], 0.011, 3, kit.pick(300, 120, 50)), green, tint=0.5)
        put(kit, base, kit.blob([((x * 0.2, -0.0, 0.02), (0.15, 0.17, 0.04))], 0.011, 3, kit.pick(200, 90, 40)), green, tint=0.5)
    small_eyes(kit, [(base @ Vector((x * 0.09, -0.185, 0.3)), base.to_3x3() @ Vector((x * 0.25, -1, 0.1))) for x in (-1, 1)], 0.75)
    if kit.detail != "low":
        put(kit, base, kit.tube([(-0.08, -0.215, 0.205), (0, -0.238, 0.185), (0.08, -0.215, 0.205)], [0.007, 0.009, 0.007], 6, 8), plain("#3d6b26", 0.6))


def pad(kit, base):
    """A lily leaf with a notch and a raised rim."""
    count = kit.pick(26, 16, 9)
    vertices, faces, mask = [(0, 0, 0.012)], [], [1.0]
    for r, z in ((0.27, 0.012), (0.31, 0.035)):
        for i in range(count + 1):
            a = math.radians(16) + math.radians(328) * i / count
            vertices.append((r * math.cos(a), r * math.sin(a), z))
            mask.append(0.0)
    n = count + 1
    faces = [(0, 1 + i, 2 + i) for i in range(count)] + [(1 + i, 1 + n + i, 2 + n + i, 2 + i) for i in range(count)]
    data = kit.mesh(vertices, faces)
    if sum(f.normal.z for f in data.polygons) < 0:
        data.flip_normals()
    kit.add(data, leaf_skin("#4a8b38", "#77b341"), mask=0.0, matrix=base, tint=0.5)


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(12)
    kit.add(kit.lathe([(1.9, 0.0), (1.9, 0.2), (1.74, 0.24), (1.6, 0.0)], 64), pebble("#8a7e70", "#6d6358"), tint=0.4, density=0.4)
    kit.add(kit.lathe([(1.86, 0.27), (1.2, 0.275), (0.0, 0.275)], 64), water("#3f9fc0", "#a9e0e4"), tint=0.55, density=0.8)
    # Two rows of stones.
    ring = []
    for i in range(24):
        a = 360 * i / 24 + shuffle.uniform(-1.5, 1.5)
        r = 1.93 + shuffle.uniform(-0.02, 0.04)
        ring.append(((r * math.cos(math.radians(a)), r * math.sin(math.radians(a)), 0.17), (shuffle.uniform(0.3, 0.38), shuffle.uniform(0.52, 0.6), shuffle.uniform(0.34, 0.46)), a))
    for i in range(15):
        a = 360 * i / 15 + 9 + shuffle.uniform(-6, 6)
        ring.append(((1.86 * math.cos(math.radians(a)), 1.86 * math.sin(math.radians(a)), 0.37), (0.27, shuffle.uniform(0.3, 0.44), shuffle.uniform(0.18, 0.25)), a + shuffle.uniform(-12, 12)))
    stones(kit, ring, 4)
    pads = [(-0.7, -0.75, 1.25), (-0.15, -1.1, 0.95), (0.95, -0.55, 1.35), (0.35, 0.5, 1.0), (-1.1, 0.15, 0.95), (1.2, 0.35, 0.8), (-0.35, 0.05, 0.75)]
    stock(kit, lambda base: pad(kit, base), [spot((x, y, 0.272 + 0.002 * i), (0, 0, shuffle.uniform(0, 360)), s) for i, (x, y, s) in enumerate(pads)])
    # Water lilies: two rings of petals.
    for x, y, look in ((-0.15, -1.1, ("#ffe9a8", "blossom")), (0.35, 0.5, ("#ffe9a8", "#fff6ea")), (-1.1, 0.15, ("#ffe9a8", "blossom"))):
        flowers(kit, shuffle, [((x, y, 0.33), (0, 0, 1))], look, 9, 0.2, deep=0.09)
        flowers(kit, shuffle, [((x, y, 0.38), (0, 0, 1))], look, 7, 0.13, deep=0.1)
    frog(kit, spot((0.97, -0.57, 0.3), (0, 0, -18), 1.05))
    # Bulrushes and reeds at the back.
    blades = [[], []]
    for i in range(kit.pick(40, 32, 22)):
        a = 95 + shuffle.uniform(-44, 44)
        r = shuffle.uniform(1.35, 1.68)
        blades[i % 2].append(spot((r * math.cos(math.radians(a)), r * math.sin(math.radians(a)), 0.24), (0, 0, shuffle.uniform(0, 360)), shuffle.uniform(0.75, 1.05)))
    for colours, bend, some in zip((("#3b7a35", "#5d9f3b"), ("#5d9f3b", "#97c950")), (0.25, 0.45), blades):
        stock(kit, lambda base, colours=colours, bend=bend: blade_leaf(kit, base, 0.72, 0.075, colours, bend), some)

    def rush(base):
        put(kit, base, stem(kit, [(0, 0, 0), (0.01, 0, 0.3), (0.0, 0, 0.56)], 0.014), leaf_skin("#5d9f3b", "#97c950"))
        put(kit, base, kit.lathe([(0.0, 0.42), (0.034, 0.44), (0.036, 0.6), (0.0, 0.625)], 16, sharp=80), plain("#7a4a2c", 0.9), tint=0.6)

    stock(kit, rush, [spot((1.5 * math.cos(math.radians(a)), 1.5 * math.sin(math.radians(a)), 0.25), (0, 0, a * 7), s) for a, s in ((62, 0.95), (74, 1.08), (88, 1.12), (103, 1.0), (118, 1.1), (131, 0.92))])
