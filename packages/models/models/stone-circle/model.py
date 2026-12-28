"""The Stone circle: tall stones that carry a ring of lintels, five great pairs inside them, and an altar stone."""

import math

from kit import plain
from shop import HERE, put, spot
from snow import nub
from stoneage import rock, stone_shape


def block(kit, size, seed, segments=None):
    """A squared standing stone, worn at its corners and a little uneven."""
    from mathutils import Vector, noise

    w, d, h = size
    shape = kit.box(size, min(w, d) * 0.2, kit.pick(4, 2, 2))
    if kit.detail != "low":
        shape = kit.modified(shape, ("SUBSURF", {"subdivision_type": "SIMPLE", "levels": 1, "render_levels": 1}))
    for v in shape.vertices:
        p = Vector(v.co)
        push = noise.noise(p * 1.1 + Vector((seed, 3, 5))) * 0.13 + noise.noise(p * 2.7 + Vector((seed, 1, 8))) * 0.045
        v.co.x += push * (1 if p.x > 0 else -1)
        v.co.y += noise.noise(p * 1.2 + Vector((3, seed, 5))) * 0.1 * (1 if p.y > 0 else -1)
        # Narrower towards the top.
        if h > w and h > d:
            v.co.x *= 1.05 - 0.12 * (p.z / h + 0.5)
            v.co.y *= 1.05 - 0.1 * (p.z / h + 0.5)
        v.co.z += h / 2
    return shape


def build(kit):
    grey, warm = rock("#a5a4a6", "#7f7f86", mossy=0.4), rock("#b7aa9a", "#918475", mossy=0.45)
    radius = 3.15
    put(kit, HERE, kit.lathe([(0.0, 0.0), (3.7, 0.0), (3.66, 0.09), (3.45, 0.15), (2.4, 0.12), (0.0, 0.12)], 72, sharp=60), plain("#86a656", 0.95, 26.0, 0.02), tint=0.4)
    put(kit, HERE, kit.lathe([(0.0, 0.1), (1.9, 0.1), (1.7, 0.145), (0.0, 0.15)], 48, sharp=60), plain("#b5986c", 0.95, 26.0, 0.02), tint=0.5)
    count, high = 10, 2.75
    fallen = {6}
    for i in range(count):
        a = 360 / count * (i + 0.5)
        b = spot((0, 0, 0.06), (0, 0, a)) @ spot((0, -radius, 0))
        if i in fallen:
            put(kit, b @ spot((0.2, 0.1, 0.0), (0, 0, 24)), block(kit, (0.86, 0.5, 1.15), i), grey, tint=0.45)
            continue
        put(kit, b @ spot((0, 0, 0), (0, 1.6 * (-1) ** i, 4 * (-1) ** (i // 2))), block(kit, (0.88, 0.54, high + 0.05 * (i % 3)), i * 3.1), grey if i % 3 else warm, tint=0.4 + 0.08 * (i % 3))
    for i in range(count):
        if i in fallen or (i + 1) % count in fallen or i == 2:
            continue
        a = 360 / count * (i + 1)
        b = spot((0, 0, high + 0.12), (0, 0, a)) @ spot((0, -radius * math.cos(math.pi / count), 0))
        put(kit, b, block(kit, (2.0, 0.6, 0.46), i * 5.3 + 40), warm if i % 2 else grey, tint=0.55)
    # The one that fell lies outside its place.
    a = 360 / count * 7.0
    put(kit, spot((0, 0, 0.06), (0, 0, a)) @ spot((0.2, -radius + 1.2, 0.0), (0, 0, 32)), block(kit, (1.5, 0.52, 0.42), 77), warm, tint=0.5)
    # Two pairs inside, taller than the ring, and the altar between them.
    for turn, tall in ((58, 3.35), (-58, 3.35), (180, 3.75)):
        b = spot((0, 0, 0.08), (0, 0, turn)) @ spot((0, -1.72, 0))
        for s in (-1, 1):
            put(kit, b @ spot((s * 0.52, 0, 0), (0, 0, s * 4)), block(kit, (0.74, 0.5, tall - 0.5), turn + s * 9), grey, tint=0.5)
        put(kit, b @ spot((0, 0, tall - 0.5)), block(kit, (1.84, 0.62, 0.46), turn + 3), warm, tint=0.6)
    put(kit, spot((0, -0.35, 0.1), (0, 0, 8)), block(kit, (1.5, 0.72, 0.42), 91), rock("#c4b196", "#a08a6c", mossy=0.2), tint=0.6)
    # Daisies and tufts grow between the stones.
    if kit.detail == "low":
        return
    for i in range(kit.pick(34, 20, 0)):
        a, q = i * 2.39996, 2.0 + 1.55 * ((i * 0.618) % 1)
        x, y = q * math.cos(a), q * math.sin(a)
        if i % 3:
            for k in (-1, 0, 1):
                put(kit, spot((x + k * 0.035, y, 0.1), (0, k * 18, i * 40)), kit.tube([(0, 0, 0), (0.01, 0, 0.13), (0.03, 0, 0.22)], [0.018, 0.012, 0.003], 5, 3), plain("#5f8a3c", 0.8), density=0.5)
        else:
            put(kit, spot((x, y, 0.16)), nub(kit, (0.12, 0.12, 0.045), 10), plain("#fbf3e4", 0.7), density=0.6)
            put(kit, spot((x, y, 0.182)), nub(kit, (0.05, 0.05, 0.03), 8), plain("#f0b83c", 0.7), density=0.6)
