"""A mound of lavender. Its flowers are blue rather than purple, because purple is the hole's own colour."""

import math
import random

from mathutils import Matrix, Vector

from garden import ball_places, bead, compost, leaf_skin, thatch, stem, undergrowth
from kit import plain
from shop import spot, stock


def bud(kit, size):
    points = [(size / 2, 0, 0), (0, size / 2, 0), (-size / 2, 0, 0), (0, -size / 2, 0), (0, 0, size * 0.8), (0, 0, -size * 0.5)]
    return kit.mesh(points, [(i, (i + 1) % 4, tip) for i in range(4) for tip in (4, 5)])


def spike(kit, base):
    """A stem with rings of small round flowers."""
    kit.add(stem(kit, [(0, 0, 0), (0, 0, 0.3)], 0.008, (4, 3, 3), (1, 1, 1)), leaf_skin("#6c9a55", "#93b56a"), matrix=base, tint=0.5)
    colours = plain("#6f86d8", 0.65), plain("#92a6ea", 0.65)
    if kit.detail != "high":
        kit.add(bead(kit, (0.066, 0.066, 0.24), (6, 6, 4), (2, 2, 2)), colours[0], matrix=base @ spot((0, 0, 0.23)), tint=0.6)
        return
    for ring in range(6):
        size = 0.034 - ring * 0.0028
        for i in range(3):
            angle = math.pi * 2 / 3 * i + ring * 1.05
            r = 0.02 - ring * 0.0023
            kit.add(bud(kit, size * 1.15), colours[(ring + i) % 2], matrix=base @ spot((r * math.cos(angle), r * math.sin(angle), 0.24 + ring * 0.036)), tint=0.4 + 0.05 * ring, density=0.8)


def build(kit):
    shuffle = random.Random(6)
    kit.add(kit.lathe([(0.0, 0.0), (0.4, 0.0), (0.42, 0.03), (0.3, 0.07), (0.0, 0.08)], 32, sharp=80), compost(), density=0.5, tint=0.5)
    centre, radii = Vector((0, 0, 0.25)), Vector((0.385, 0.385, 0.265))
    kit.add(kit.ball((0.74, 0.74, 0.5), 24), undergrowth("#527a48", "#7a9d5e"), at=centre, density=0.35, tint=0.4, shelter=0)
    silver = [("#5c8550", "#7da266"), ("#6f9a5e", "#93b56a"), ("#86ab6b", "#b0c98a")]
    thatch(kit, shuffle, ball_places(centre, radii, kit.pick(230, 120, 46), 3, kit.pick(-0.3, -0.25, -0.2)), kit.pick(0.2, 0.24, 0.27), silver, wide=kit.pick(0.15, 0.18, 0.26), lift=0.7, droop=-0.5)
    matrices = []
    for way in kit.on_surface(kit.pick(92, 84, 76), seed=5):
        if way.z < 0.1:
            continue
        lean = Vector((way.x * 0.85, way.y * 0.85, 0.75 + way.z * 0.4)).normalized()
        point = centre + Vector((way.x * 0.3, way.y * 0.3, way.z * 0.2))
        size = shuffle.uniform(0.85, 1.05) * (0.8 + 0.2 * way.z)
        matrices.append(Matrix.Translation(point) @ lean.to_track_quat("Z", "Y").to_matrix().to_4x4() @ Matrix.Rotation(shuffle.uniform(0, 6), 4, "Z") @ Matrix.Scale(size, 4))
    stock(kit, lambda base: spike(kit, base), matrices)
