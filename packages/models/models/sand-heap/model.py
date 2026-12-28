"""A heap of builder's sand with a spade stuck in it and tracks where some was taken."""

import math
import random

from mathutils import Matrix, Vector, noise

from building_site import sand
from kit import metal, paint, wood
from shop import put, spot


def build(kit):
    rings, around = kit.steps(34, 11), kit.steps(96, 30)
    vertices, faces = [(0.05, 0.0, 1.27)], []
    for i in range(1, rings + 1):
        share = i / rings
        for k in range(around):
            a = 2 * math.pi * k / around
            c, s = math.cos(a), math.sin(a)
            reach = 1.5 * (1 + 0.05 * math.sin(3 * a + 0.6) + 0.03 * math.sin(5 * a)) / 1.05
            r = reach * share
            z = 1.27 * (0.5 + 0.5 * math.cos(math.pi * share**0.9)) ** 1.05
            place = Vector((r * c, r * s, 0))
            # Ridges where it has slid, and a bite out of the front.
            z += (0.05 * noise.noise(place * 2.2) + 0.022 * noise.noise(place * 6.0)) * min(1, (1 - share) * 5)
            bite = math.exp(-(((place.x - 0.5) / 0.42) ** 2 + ((place.y + 0.72) / 0.34) ** 2))
            z -= 0.24 * bite * min(1, (1 - share) * 4)
            vertices.append((r * c + 0.05 * (1 - share), r * s, max(0.1 * (1 - share), z) if i < rings else -0.01))
    faces += [(0, 1 + k, 1 + (k + 1) % around) for k in range(around)]
    for i in range(rings - 1):
        for k in range(around):
            a, b = 1 + i * around + k, 1 + i * around + (k + 1) % around
            faces.append((a, a + around, b + around, b))
    kit.add(kit.triangulated(kit.mesh(vertices, faces)), sand(), tint=0.5)
    # Small lumps that have rolled down.
    shuffle = random.Random(3)
    for i in range(kit.pick(22, 14, 0)):
        a, r = shuffle.uniform(0, 2 * math.pi), shuffle.uniform(1.12, 1.4)
        size = shuffle.uniform(0.05, 0.12)
        kit.add(kit.ball((size * 1.2, size, size * 0.8), 10), sand(), at=(r * math.cos(a), r * math.sin(a), 0.06 * (1.45 - r) + size * 0.2), turn=(0, 0, shuffle.uniform(0, 180)), tint=0.55, density=0.8)
    # The spade stands in the side of the heap. It leans back, so its handle stays over the sand.
    lie = spot((-0.52, -0.5, 0.62), (-13, -9, 20))
    put(kit, lie, kit.box((0.27, 0.035, 0.42), 0.02, 3), metal("steel", 0.28), (0, 0, 0.0), tint=0.5)
    put(kit, lie, kit.rod(0.035, 0.18, 16, 0.01), metal("steel", 0.3), (0, 0, 0.26), tint=0.6)
    put(kit, lie, kit.rod(0.03, 0.46, 18, 0.008), wood("oak"), (0, 0, 0.5), tint=0.6)
    put(kit, lie, kit.rod(0.032, 0.2, 18, 0.012), paint("barn red", 0.35), (0, 0, 0.78), (0, 90, 0), tint=0.5)
    for side in (-1, 1):
        put(kit, lie, kit.rod(0.02, 0.13, 12, 0.006), paint("barn red", 0.35), (side * 0.045, 0, 0.725), (0, side * 38, 0), tint=0.5)
