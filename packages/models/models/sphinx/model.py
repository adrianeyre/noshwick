"""A sphinx: a lion's body lying down with a king's head, and paint still bright on its headcloth."""

import math

from egypt import BLUE, GOLD, RED, figure_face, frieze, gold, sandstone, sign
from kit import paint
from shop import HERE, put, spot


def build(kit):
    stone, skin = sandstone("#e6c489", "#c99c5f"), sandstone("#dfaf74", "#c18a52")
    put(kit, HERE, kit.box((2.6, 5.3, 0.5), 0.06, 3), stone, (0, 0, 0.25), tint=0.4)
    for y, turn, wide in ((-2.66, 0, 2.4), (2.66, 180, 2.4)):
        frieze(kit, spot((0, y, 0.27), (0, 0, turn)), wide, 0.28)
    for side in (-1, 1):
        frieze(kit, spot((side * 1.31, 0, 0.27), (0, 0, 90 * side)), 5.0, 0.28)
    # A long lion's body with broad haunches.
    body = [((0, 0.5, 1.2), (1.34, 2.9, 1.24)), ((0, 1.35, 1.2), (1.5, 1.7, 1.36)), ((0, -0.45, 1.34), (1.36, 1.3, 1.44)), ((0, -0.7, 1.75), (1.1, 0.9, 1.2))]
    for side in (-1, 1):
        body += [((side * 0.72, 1.4, 1.02), (0.66, 1.5, 1.2)), ((side * 0.8, 0.7, 0.7), (0.5, 0.9, 0.5)), ((side * 0.62, -0.75, 1.0), (0.56, 0.9, 1.1))]
    shape = kit.blob(body, 0.05, 16, kit.pick(6000, 2200, 520))
    for v in shape.vertices:
        v.co.z = max(0.49, v.co.z)
    kit.add(shape, stone, tint=0.55, grain=1)
    for side in (-1, 1):
        for x, points in ((0.62, [(-0.6, 0.74), (-1.4, 0.72), (-2.18, 0.7)]), (0.86, [(1.3, 0.72), (0.8, 0.68), (0.3, 0.66)])):
            leg = kit.tube([(side * x, y, z) for y, z in points], [0.29, 0.25, 0.23], 20, 10)
            kit.add(leg, stone, tint=0.5)
            y = points[-1][0]
            paw = kit.ball((0.56, 0.62, 0.46), 22)
            kit.add(paw, stone, at=(side * x, y - 0.1, 0.68), tint=0.6)
            if kit.detail != "low":
                for k in (-1, 0, 1):
                    kit.add(kit.box((0.03, 0.2, 0.26), 0.012, 1), sandstone("#a87a44", "#8f6538"), at=(side * x + k * 0.13, y - 0.36, 0.66), turn=(-18, 0, 0), density=0.6)
        # A few ribs of the ruff.
        kit.add(kit.tube([(side * 0.5, -0.98, 1.0), (side * 0.72, -0.6, 1.35), (side * 0.7, -0.2, 1.75)], [0.05, 0.07, 0.04], 10, 10), stone, tint=0.7)
    kit.add(kit.tube([(0.3, 2.1, 1.0), (0.75, 2.38, 0.72), (1.12, 1.9, 0.64), (1.14, 1.2, 0.64)], [0.12, 0.1, 0.1, 0.11], 14, 20), stone, tint=0.6)
    kit.add(kit.ball((0.26, 0.44, 0.24), 16), stone, at=(1.13, 1.02, 0.64), tint=0.45)
    # A collar, a tablet between the paws, and the head.
    for i, (r, colour) in enumerate(((0.44, GOLD), (0.54, BLUE), (0.64, RED), (0.73, GOLD))):
        kit.add(kit.ring(r, 0.1, 40, 8), gold() if colour == GOLD else paint(colour, 0.5), at=(0, -0.82 - 0.01 * i, 2.32 - 0.075 * i), turn=(26, 0, 0), scale=(1, 0.8, 0.6), tint=0.5)
    put(kit, HERE, kit.box((0.62, 0.2, 1.0), 0.06, 3), sandstone("#d99a80", "#b87a62"), (0, -1.5, 1.0), tint=0.5)
    if kit.detail != "low":
        sign(kit, spot((0, -1.615, 1.24)), "sun", 0.3)
        sign(kit, spot((0, -1.615, 0.86)), "lotus", 0.36)
    figure_face(kit, spot((0, -0.86, 2.52)), 1.12, skin)
