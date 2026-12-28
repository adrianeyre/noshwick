"""A white seal pup lying on its front, with its head up and big dark eyes."""

import math

from kit import paint, plain
from mathutils import Euler, Vector
from snow import face, muzzle, pelt, smile, spotted


def flipper(kit, look, at, size, turn):
    shape = kit.ball(size, 22)
    for v in shape.vertices:
        out = v.co.y / size[1] + 0.5
        v.co.x *= 0.65 + 0.6 * out
    kit.add(shape, look, at=at, turn=turn, tint=0.45)


def build(kit):
    fur, grey = spotted("#aeb0bd", "#eef0f0", 0.3), plain("#6f6c7b", 0.65)
    body = [((0, 0.02, 0.35), (0.86, 0.9, 0.68)), ((0, 0.42, 0.29), (0.68, 0.8, 0.52)), ((0, 0.78, 0.2), (0.38, 0.5, 0.32)), ((0, -0.36, 0.44), (0.66, 0.6, 0.62)), ((0, -0.52, 0.62), (0.52, 0.5, 0.5))]
    shape = kit.blob(body, 0.022, 20, kit.pick(3600, 1300, 300))
    for v in shape.vertices:
        v.co.z = max(0.0, v.co.z)
    kit.add(shape, fur, tint=0.55, grain=1)
    head = [((0, -0.62, 0.72), (0.56, 0.52, 0.5)), ((-0.09, -0.86, 0.63), (0.21, 0.2, 0.17)), ((0.09, -0.86, 0.63), (0.21, 0.2, 0.17)), ((0, -0.8, 0.58), (0.24, 0.22, 0.16))]
    skull = kit.blob(head, 0.014, 7, kit.pick(2600, 900, 220))
    smile(kit, skull, [(-0.12, 0.585), (-0.06, 0.56), (0, 0.585), (0.06, 0.56), (0.12, 0.585)], 0.007)
    kit.add(skull, pelt("#b9bbc6", "#eef0f0", 0.62, 0.1), tint=0.65, density=1.6)
    muzzle(kit, (0, -0.945, 0.7), 0.075)
    for side in (-1, 1):
        kit.add(kit.ball((0.15, 0.08, 0.17), 24), paint("#2a2026", 0.06, edges=0), at=(side * 0.155, -0.83, 0.8), turn=(-10, 0, side * 22), density=2.2, shelter=0.2, tint=0.5)
        if kit.detail != "low":
            kit.add(kit.ball((0.04, 0.02, 0.046), 12), paint("#ffffff", 0.1, edges=0), at=(side * 0.155 - 0.025, -0.868, 0.838), density=2, shelter=0)
            kit.add(kit.ball((0.09, 0.03, 0.035), 12), plain("#cbbdb6", 0.8), at=(side * 0.13, -0.815, 0.93), turn=(-24, side * -16, side * 20), tint=0.5)
            for k in range(3):
                for j in (0, 1):
                    kit.add(kit.ball((0.012, 0.012, 0.012), 6), plain("#6b626a", 0.6), at=(side * (0.08 + 0.045 * j), -0.952 + 0.012 * j + 0.004 * k, 0.665 - 0.028 * k), density=0.4)
                kit.add(kit.tube([(side * 0.12, -0.93, 0.66 - 0.028 * k), (side * 0.26, -0.96, 0.67 - 0.05 * k), (side * 0.34, -0.93, 0.65 - 0.07 * k)], [0.0045, 0.0015], 5, 5), plain("#8c8794", 0.6), density=0.4)
        flipper(kit, grey, (side * 0.42, -0.18, 0.12), (0.26, 0.5, 0.12), (0, side * -14, side * 58 + 180))
        flipper(kit, grey, (side * 0.15, 0.98, 0.09), (0.24, 0.4, 0.09), (0, 0, side * -16))
        if kit.detail != "low":
            for k in (-1, 0, 1):
                # In the tip of the flipper, which lies along this turn.
                tip = Euler((0, math.radians(side * -14), math.radians(side * 58 + 180))).to_matrix() @ Vector((0.075 * k, 0.235 - 0.02 * abs(k), 0))
                kit.add(kit.ball((0.035, 0.06, 0.03), 8), plain("#4a4654", 0.5), at=Vector((side * 0.42, -0.18, 0.12)) + tip, turn=(0, 0, side * 58), density=0.5)
