"""A cherry tree in full blossom."""

import math
import random

from mathutils import Vector

from garden import flowers, thatch, undergrowth
from kit import material

CLUMPS = [
    ((0.0, 0.0, 4.95), 1.18),
    ((1.35, -0.4, 4.2), 0.98),
    ((-1.3, -0.5, 4.3), 1.0),
    ((0.25, 1.35, 4.25), 1.0),
    ((-0.1, -1.4, 4.0), 0.98),
    ((1.15, 0.95, 4.75), 0.9),
    ((-1.1, 0.85, 4.75), 0.92),
    ((0.6, -0.75, 5.1), 0.88),
    ((-1.45, 0.4, 3.65), 0.75),
    ((1.45, 0.55, 3.6), 0.75),
    ((0.75, -1.35, 3.6), 0.68),
]


@material
def bark(n):
    """Cherry bark: dark red-brown with pale rings round the trunk."""
    at = n.attribute("local", vector=True)
    rings = n.noise(n.stretch(at, (7.0, 1.0, 1.0)), 1.6, 2.0, 0.4)
    shade = n.mix(n.smooth(rings, 0.4, 0.68), "#6e4236", "#a87560")
    return n.finish(shade, 0.7, height=rings, bump=0.012, edges=0.2, creases=0.5)


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(21)
    trunk = lambda angle, share: 1 + 0.07 * math.sin(3 * angle + 4 * share) + 0.22 * max(0, 0.18 - share) / 0.18 * (1 + math.cos(5 * angle))
    kit.add(kit.tube([(0, 0, 0), (0.04, 0.02, 0.7), (-0.05, 0.0, 1.6), (0.02, 0.0, 2.5), (0, 0, 3.6)], [0.42, 0.34, 0.29, 0.27, 0.2], 24, 18, trunk), bark(), tint=0.5, grain=2)
    for (x, y, z), start in (((1.3, -0.35, 4.0), 1.9), ((-1.25, -0.45, 4.1), 2.1), ((0.2, 1.25, 4.05), 2.3), ((-0.1, -1.3, 3.85), 2.0), ((-1.35, 0.4, 3.6), 1.75), ((1.35, 0.5, 3.5), 1.7), ((0.7, -1.25, 3.5), 1.8)):
        kit.add(kit.tube([(0, 0, start), (x * 0.35, y * 0.35, start + (z - start) * 0.42), (x * 0.75, y * 0.75, start + (z - start) * 0.72), (x, y, z)], [0.2, 0.15, 0.11, 0.07], 12, 9), bark(), tint=0.55, grain=2)
    places, leaves = [], []
    for index, (centre, r) in enumerate(CLUMPS):
        kit.add(kit.ball((r * 1.84,) * 3, 26), undergrowth("#e07f98", "#f6a9b8"), at=centre, density=0.25, tint=0.5, shelter=0.5)
        for way in kit.on_surface(round(kit.pick(72, 68, 84) * r * r), seed=30 + index):
            point = Vector(centre) + way * r * shuffle.uniform(0.95, 1.05)
            if any((point - Vector(other)).length < size * 0.94 for k, (other, size) in enumerate(CLUMPS) if k != index):
                continue
            places.append((point, way + Vector((0, 0, 0.3)), way.z))
            if len(places) % 5 == 0:
                leaves.append((point - way * 0.05, way, 0.6 + 0.3 * way.z))
    # Paler towards the light.
    looks = [("#d95f7e", "#f4a3b5"), ("#e8788f", "#ffc3cd"), ("#f08fa3", "#ffe3e4")]
    groups = [[], [], []]
    for point, way, light in places:
        groups[max(0, min(2, int((light + 1) / 2 * 3 + shuffle.uniform(-0.6, 0.6))))].append((point, way))
    for look, some in zip(looks, groups):
        flowers(kit, shuffle, some, look, 5, kit.pick(0.215, 0.245, 0.25), deep=0.1, heart="sunshine" if kit.detail == "high" else None)
    thatch(kit, shuffle, leaves, kit.pick(0.32, 0.36, 0.4), [("#5d9f3b", "#7ab644"), ("#77b341", "#97c950")], lift=0.9)
    # Fallen blossom round the foot.
    fallen = []
    for i in range(kit.pick(26, 20, 12)):
        a, r = i * 2.4, 0.65 + 1.35 * math.sqrt((i + 0.5) / 26)
        fallen.append(((r * math.cos(a), r * math.sin(a), 0.03), (0, 0, 1)))
    flowers(kit, shuffle, fallen, looks[1], 5, 0.1, deep=0.03, heart=None)
