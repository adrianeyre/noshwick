"""A snow house of cut blocks that spiral up to its top, with a low tunnel for a door."""

import math

from kit import paint, plain
from mathutils import Matrix, Vector
from shop import HERE, put, spot
from snow import drift, snow


def course(kit, radius, low, high, count, start, skip=lambda a: False, seed=0, copies=None):
    """One ring of blocks. Each is a curved, softened piece of the dome."""
    looks = snow()
    for i in range(count):
        a0, a1 = start + 2 * math.pi * i / count, start + 2 * math.pi * (i + 1) / count
        middle = (a0 + a1) / 2
        if skip(middle):
            continue
        gap = 0.018 / max(0.2, math.cos(high))
        n = kit.pick(5, 3, 2)
        vertices, faces = [], []
        out = 0.03 * math.sin(i * 7.3 + seed)
        for r in (radius + out, radius - 0.2):
            for t in (low + 0.012, high - 0.012):
                for k in range(n + 1):
                    a = a0 + gap + (a1 - a0 - 2 * gap) * k / n
                    vertices.append((r * math.cos(t) * math.cos(a), r * math.cos(t) * math.sin(a), r * math.sin(t) * 0.98))
        m = n + 1
        for k in range(n):
            faces += [(k, k + 1, m + k + 1, m + k), (2 * m + k + 1, 2 * m + k, 3 * m + k, 3 * m + k + 1), (m + k, m + k + 1, 3 * m + k + 1, 3 * m + k), (k + 1, k, 2 * m + k, 2 * m + k + 1)]
        faces += [(0, m, 3 * m, 2 * m), (m + n, n, 2 * m + n, 3 * m + n)]
        block = kit.mesh(vertices, faces)
        kit.add(kit.soften(block, 0.035, kit.pick(2, 1, 1), 40), looks, tint=0.35 + 0.35 * ((i * 5 + seed) % 7) / 7, grain=0)


def build(kit):
    r = 1.92
    # Under the blocks is the shade between them.
    put(kit, HERE, kit.lathe([((r - 0.075) * math.cos(t), (r - 0.075) * math.sin(t) * 0.98) for t in [math.pi / 2 * i / 12 for i in range(13)]], 40), plain("#a9cadd", 0.8), tint=0.3)
    levels = [0.0, 0.19, 0.38, 0.57, 0.77, 0.98, 1.2]
    counts = [16, 16, 14, 12, 10, 7]
    for j, count in enumerate(counts):
        door = lambda a, j=j: j < 2 and abs((a + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) < 0.3
        course(kit, r, levels[j], levels[j + 1], count, 0.37 * j, door, j)
    top = kit.lathe([(0.0, r * 0.98), (r * math.cos(1.22) * 0.6, r * 0.965), (r * math.cos(1.23), r * math.sin(1.23) * 0.98), (r * math.cos(1.23) - 0.04, 1.6), (0, 1.6)], 24, sharp=60)
    put(kit, HERE, top, snow(), tint=0.6)
    # The tunnel is three arches of blocks.
    for ring in range(3):
        y = -1.72 - 0.26 * ring
        count = kit.pick(7, 7, 5)
        for i in range(count):
            a0, a1 = math.pi * i / count + 0.02, math.pi * (i + 1) / count - 0.02
            outer, inner = 0.74, 0.5
            shape = [(outer * math.cos(a0 + (a1 - a0) * k / 3), outer * math.sin(a0 + (a1 - a0) * k / 3)) for k in range(4)] + [(inner * math.cos(a1 - (a1 - a0) * k / 3), inner * math.sin(a1 - (a1 - a0) * k / 3)) for k in range(4)]
            kit.add(kit.plate(shape, 0.245, 0.03, kit.pick(2, 1, 1)), snow(), at=(0, y, 0), tint=0.35 + 0.4 * ((i * 3 + ring) % 5) / 5)
    kit.add(kit.plate([(0.52 * math.cos(math.pi * i / 14), 0.52 * math.sin(math.pi * i / 14)) for i in range(15)], 0.05, 0.005, 1), plain("#46607a", 0.95), at=(0, -1.75, 0), tint=0.2)
    lumps = [((1.84 * math.cos(a), 1.84 * math.sin(a), 0.0), (0.5 + 0.12 * math.sin(i * 1.9), 0.5 + 0.12 * math.sin(i * 1.9), 0.34)) for i, a in enumerate([2 * math.pi * i / 26 for i in range(26)]) if abs((a + math.pi / 2 + math.pi) % (2 * math.pi) - math.pi) > 0.42]
    lumps += [((side * 0.76, -2.0 + 0.24 * k, 0.0), (0.34, 0.42, 0.26)) for side in (-1, 1) for k in range(2)]
    drift(kit, HERE, lumps, (2600, 900, 260), 0.045, smooth=12)
