"""A terracotta pot full of red geraniums."""

import random

from mathutils import Vector

from garden import ball_places, clay_pot, flowers, thatch, undergrowth
from shop import HERE


def build(kit):
    shuffle = random.Random(4)
    clay_pot(kit, HERE, 0.36, 0.56)
    centre, radii = Vector((0, 0, 0.74)), Vector((0.36, 0.36, 0.25))
    kit.add(kit.ball((0.6, 0.6, 0.42), 24), undergrowth(), at=centre, density=0.35, tint=0.4, shelter=0)
    thatch(kit, shuffle, ball_places(centre, radii, kit.pick(330, 130, 60), 3, -0.55), kit.pick(0.15, 0.2, 0.26), wide=0.42, lift=0.6, droop=0.8)
    spots = []
    for way in kit.on_surface(kit.pick(120, 100, 46), seed=5):
        if way.z < 0.05:
            continue
        point = centre + Vector((way.x * radii.x, way.y * radii.y, way.z * radii.z)) * 1.15
        spots.append((point + Vector((0, 0, 0.03)), way + Vector((0, 0, 0.45))))
    flowers(kit, shuffle, spots[::2], ("#ffd9a0", "barn red"), 5, 0.066)
    flowers(kit, shuffle, spots[1::2], ("#ffe9d8", "#ee7f6a"), 5, 0.062)
