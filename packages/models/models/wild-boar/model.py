"""A stout wild boar with a bristly crest and small, curved tusks."""

import math

from mathutils import Vector
from mathutils.bvhtree import BVHTree

from creatures import leg
from garden import small_eyes
from kit import plain
from snow import ear, nub
from stoneage import bone, shaggy


def build(kit):
    fur, dark = shaggy("#7d5742", "#a27555", 4.6), shaggy("#563c33", "#775243", 4.6)
    body = [((0, 0.45, 0.88), (0.86, 1.0, 0.86)), ((0, 0.0, 0.92), (0.92, 1.0, 0.96)), ((0, -0.42, 0.94), (0.8, 0.8, 0.9))]
    trunk = kit.blob(body, 0.03, 16, kit.pick(3800, 1400, 340))
    kit.add(trunk, fur, tint=0.5, grain=1)
    head = [((0, -0.82, 0.84), (0.6, 0.62, 0.62)), ((0, -1.08, 0.74), (0.4, 0.5, 0.4)), ((0, -1.28, 0.68), (0.32, 0.26, 0.32))]
    skull = kit.blob(head, 0.018, 9, kit.pick(2200, 800, 200))
    kit.add(skull, fur, tint=0.6, density=1.3)
    kit.add(kit.ball((0.3, 0.12, 0.27), 24), plain("#c98f80", 0.5), at=(0, -1.385, 0.68), tint=0.6)
    for side in (-1, 1):
        if kit.detail != "low":
            kit.add(kit.ball((0.06, 0.03, 0.08), 12), plain("#4a3036", 0.6), at=(side * 0.065, -1.442, 0.69), density=0.6)
        kit.add(kit.tube([(side * 0.14, -1.2, 0.58), (side * 0.215, -1.27, 0.62), (side * 0.22, -1.3, 0.75)], [0.035, 0.028, 0.008], 10, 8), bone(), tint=0.6)
        ear(kit, (side * 0.24, -0.72, 1.16), (0.2, 0.09, 0.3), fur, "#c08f7c", (-12, side * 24, side * 14), True)
        for y in (-0.42, 0.62):
            leg(kit, [(side * 0.14, y, 0.95), (side * 0.24, y, 0.64), (side * 0.27, y - 0.02, 0.36), (side * 0.27, y, 0.08)], [0.13, 0.145, 0.1, 0.08], dark, plain("#3f3438", 0.6), 0.1, True)
    small_eyes(kit, [((side * 0.2, -1.02, 0.95), (side * 0.8, -1, 0.15)) for side in (-1, 1)], 0.95)
    # The crest follows the back, and is lowest at its ends.
    backs = [BVHTree.FromPolygons([v.co.copy() for v in part.vertices], [tuple(p.vertices) for p in part.polygons]) for part in (trunk, skull)]
    n = kit.pick(16, 13, 9)
    for i in range(n):
        t = i / (n - 1)
        y = -0.84 + 1.4 * t
        top = max(hit.z for hit in (back.ray_cast(Vector((0, y, 9)), Vector((0, 0, -1)))[0] for back in backs) if hit)
        rise = math.sin(math.pi * (0.12 + 0.8 * t))
        kit.add(nub(kit, (0.09, 0.2, 0.18 + 0.08 * rise), 12), dark, at=(0, y, top + 0.05 * rise - 0.01), turn=(-38, 0, 0), tint=0.4 + 0.2 * (i % 2))
    kit.add(kit.tube([(0, 0.92, 1.0), (0.05, 1.05, 0.94), (0, 1.1, 0.78)], [0.035, 0.025, 0.02], 8, 8), fur, tint=0.5)
    kit.add(nub(kit, (0.09, 0.08, 0.16), 12), dark, at=(0, 1.1, 0.7), tint=0.4)
