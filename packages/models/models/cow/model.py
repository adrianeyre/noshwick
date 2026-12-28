"""A friendly black and white cow with a bell around her neck."""

import math

from mathutils import Matrix, Vector

from creatures import coat, eyes, leg
from kit import metal, plain


def build(kit):
    hide = coat("#f6ead6", "#3b343c", 3.1)
    plain_hide = coat("#f6ead6")
    pink = plain("#f0a79c", 0.55)
    body = [
        ((0, 0.35, 1.06), (0.98, 1.6, 0.9)), ((0, 0.85, 1.1), (0.94, 0.74, 0.88)), ((0, -0.25, 1.08), (0.88, 0.76, 0.9)), ((0, 0.35, 0.95), (0.9, 1.25, 0.8)),
        ((0, -0.55, 1.24), (0.52, 0.56, 0.62)), ((0, -0.72, 1.36), (0.42, 0.4, 0.5)), ((-0.26, 1.04, 1.24), 0.42), ((0.26, 1.04, 1.24), 0.42),
    ]
    kit.add(kit.blob(body, 0.028, smooth=9, triangles=kit.pick(8000, 2600, 700)), hide, tint=0.5, grain=1)

    # The head, with a wide pink muzzle.
    head = kit.blob([((0, -0.88, 1.5), (0.44, 0.44, 0.46)), ((0, -0.98, 1.38), (0.38, 0.36, 0.38)), ((0, -1.08, 1.27), (0.36, 0.28, 0.28))], 0.015, smooth=10, triangles=kit.pick(3000, 1000, 300))
    kit.add(head, coat("#3b343c"), tint=0.5, density=1.6)
    blaze = kit.blob([((0, -1.02, 1.6), (0.13, 0.16, 0.26)), ((0, -1.1, 1.45), (0.13, 0.15, 0.3))], 0.012, smooth=6, triangles=kit.pick(700, 240, 80))
    kit.add(blaze, plain_hide, tint=0.6, density=1.4)
    muzzle = kit.blob([((0, -1.14, 1.23), (0.41, 0.28, 0.27)), ((-0.1, -1.17, 1.25), (0.21, 0.24, 0.23)), ((0.1, -1.17, 1.25), (0.21, 0.24, 0.23))], 0.012, smooth=8, triangles=kit.pick(2200, 760, 220))
    smile = kit.drape(muzzle, [(-0.14, 1.205), (-0.08, 1.168), (0, 1.156), (0.08, 1.168), (0.14, 1.205)], 0.001)
    nostrils = kit.drape(muzzle, [(-0.085, 1.29), (0.085, 1.29)], -0.004)
    kit.add(muzzle, pink, tint=0.55, density=1.5)
    kit.add(kit.tube(smile, [0.006, 0.009, 0.006], segments=8, along=16), plain("#a45454", 0.6), tint=0.5)
    for spot in nostrils:
        kit.add(kit.ball((0.06, 0.02, 0.045), 14), plain("#a45454", 0.7), at=spot, density=1.5, tint=0.4)
    eyes(kit, [((side * 0.165, -1.02, 1.56), (side * 0.5, -1, 0.12)) for side in (-1, 1)], 1.2)

    for side in (-1, 1):
        ear = kit.ball((0.32, 0.07, 0.17), 20)
        inner = kit.ball((0.21, 0.03, 0.1), 14)
        for part in (ear, inner):
            for v in part.vertices:
                v.co.z -= 0.35 * (v.co.x + 0.1) ** 2
        turn = (12, 6, -12) if side > 0 else (12, -6, 192)
        kit.add(ear, coat("#3b343c"), at=(side * 0.34, -0.83, 1.6), turn=turn, tint=0.5)
        kit.add(inner, pink, at=(side * 0.335, -0.862, 1.592), turn=turn if side > 0 else (-12, -6, 192), tint=0.4)
        kit.add(kit.tube([(side * 0.12, -0.84, 1.68), (side * 0.2, -0.85, 1.75), (side * 0.22, -0.88, 1.86)], [0.055, 0.045, 0.016], segments=16, along=10), plain("#e8d3a8", 0.4), tint=0.5)
    tuft = [((x, -0.92 + 0.02 * abs(i), 1.72 - 0.01 * i * i), (0.1, 0.13, 0.14)) for i, x in enumerate((0, 0.05, -0.05, 0.02))]
    kit.add(kit.blob(tuft, 0.01, smooth=3, triangles=kit.pick(500, 180, 60)), plain_hide, tint=0.6)

    for x in (-0.32, 0.32):
        for y in (-0.3, 0.98):
            points = [(x * 0.8, y, 0.95), (x, y + 0.01, 0.55), (x, y, 0.36), (x, y - 0.01, 0.1)]
            leg(kit, points, [0.1, 0.165, 0.112, 0.1], plain_hide, plain("charcoal", 0.42), 0.118, split=True)
    udder = [((0, 0.7, 0.62), (0.4, 0.42, 0.28))] + [((x, y, 0.48), (0.07, 0.07, 0.13)) for x in (-0.09, 0.09) for y in (0.61, 0.79)]
    kit.add(kit.blob(udder, 0.014, smooth=4, triangles=kit.pick(1300, 450, 130)), pink, tint=0.5)

    tail = [(0, 1.2, 1.32), (0.03, 1.29, 1.22), (0.05, 1.29, 0.95), (0.03, 1.25, 0.68)]
    kit.add(kit.tube(tail, [0.045, 0.034, 0.03], segments=12, along=18), plain_hide, tint=0.5)
    kit.add(kit.blob([((0.03, 1.25, 0.64), (0.1, 0.1, 0.18)), ((0.03, 1.25, 0.54), (0.08, 0.08, 0.17))], 0.011, smooth=3, triangles=kit.pick(500, 180, 60)), coat("#3b343c"), tint=0.5)

    # A red collar and a brass bell.
    collar = Matrix.Translation((0, -0.63, 1.27)) @ Matrix.Rotation(math.radians(58), 4, "X") @ Matrix.Diagonal((0.94, 1.12, 1, 1))
    kit.add(kit.lathe([(0.265, -0.045), (0.292, -0.04), (0.296, 0.0), (0.292, 0.04), (0.265, 0.045)], 44, sharp=60), plain("barn red", 0.5), matrix=collar, tint=0.5)
    bell = [(0.0, 0.1), (0.05, 0.095), (0.078, 0.06), (0.09, -0.02), (0.11, -0.075), (0.102, -0.085), (0.08, -0.07), (0.0, -0.05)]
    kit.add(kit.lathe(bell, 28, sharp=60), metal("#e0a93f", 0.26), at=(0, -0.84, 0.99), turn=(8, 0, 0), tint=0.5, density=1.4)
    kit.add(kit.ball((0.05, 0.05, 0.05), 12), metal("charcoal", 0.4), at=(0, -0.835, 0.91))
