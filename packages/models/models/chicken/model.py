"""A round ginger hen with a red comb."""

import math

from mathutils import Matrix

from creatures import eyes, feather, plumage
from kit import paint, plain


def build(kit):
    ginger, dark = plumage("#d4793a", "#eda968"), plumage("#9c4f2a", "#c67a42", 14.0)
    body = [((0, 0.04, 0.42), (0.5, 0.6, 0.46)), ((0, -0.1, 0.45), (0.42, 0.4, 0.42)), ((0, 0.24, 0.53), (0.3, 0.32, 0.28)), ((0, -0.2, 0.62), (0.25, 0.25, 0.36)), ((0, -0.23, 0.76), (0.25, 0.26, 0.25))]
    kit.add(kit.blob(body, 0.013, smooth=8, triangles=kit.pick(3400, 1300, 170)), ginger, tint=0.55, grain=1)

    # Tail feathers in a fan, and three on each wing.
    for i in kit.pick(range(7), range(7), (2, 4)):
        side = (i - 3) / 3
        turn = Matrix.Translation((0.03 * side, 0.25, 0.54)) @ Matrix.Rotation(math.radians(90 - 40 * side), 4, "Z") @ Matrix.Rotation(math.radians(-52 + 16 * abs(side)), 4, "Y") @ Matrix.Rotation(math.radians(60 * side if i != 3 else 0), 4, "X")
        kit.add(feather(kit, 0.33, 0.12), dark, matrix=turn, tint=0.3 + 0.4 * (i % 2), grain=0)
    for side in (-1, 1):
        wing = kit.ball((0.075, 0.38, 0.26), 22)
        for v in wing.vertices:
            v.co.z *= 1.0 - 0.9 * max(0, v.co.y)
        kit.add(wing, ginger, at=(side * 0.235, 0.05, 0.46), turn=(-12, side * 8, side * -6), tint=0.3)
        for i in range(kit.pick(3, 3, 0)):
            matrix = Matrix.Translation((side * 0.258, 0.06 + 0.03 * i, 0.5 - 0.06 * i)) @ Matrix.Rotation(math.radians(90 - side * 5), 4, "Z") @ Matrix.Rotation(math.radians(8), 4, "Y") @ Matrix.Rotation(math.radians(90), 4, "X")
            kit.add(feather(kit, 0.25 - 0.02 * i, 0.09), dark, matrix=matrix, tint=0.3 + 0.2 * i, grain=0)

    red = plain("#d5352b", 0.45, creases=0.5)
    comb = [((0, y, z), (0.05, 0.09, size)) for y, z, size in ((-0.31, 0.87, 0.1), (-0.25, 0.895, 0.13), (-0.185, 0.89, 0.12), (-0.13, 0.86, 0.09))]
    kit.add(kit.blob(comb, 0.007, smooth=3, triangles=kit.pick(900, 340, 36)), red, tint=0.5, density=1.5)
    for x in kit.pick((-0.028, 0.028), (-0.028, 0.028), (0,)):
        kit.add(kit.ball((0.045, 0.045, 0.1), 14), red, at=(x, -0.355, 0.655), tint=0.45)
    beak = kit.lathe([(0.0, 0.12), (0.012, 0.105), (0.036, 0.05), (0.05, 0.0), (0.045, -0.03)], 18, sharp=180)
    kit.add(beak, paint("sunshine", 0.35, edges=0), at=(0, -0.345, 0.745), turn=(98, 0, 0), scale=(1, 1, 1), density=1.6, tint=0.5)
    eyes(kit, [((side * 0.088, -0.315, 0.795), (side * 0.62, -1, 0.1)) for side in (-1, 1)], 0.68)

    shin = paint("#eda22c", 0.5, edges=0)
    for side in (-1, 1):
        x = side * 0.105
        kit.add(kit.tube([(x, 0.03, 0.27), (x, 0.035, 0.14), (x, 0.03, 0.02)], [0.036, 0.021, 0.023], segments=10, along=5), shin, tint=0.5)
        for angle in kit.pick((-32, 0, 32, 180), (-32, 0, 32, 180), (0,)):
            reach = 0.075 if angle == 180 else 0.14
            a = math.radians(angle)
            end = (x + reach * math.sin(a), 0.03 - reach * math.cos(a), 0.012)
            kit.add(kit.tube([(x, 0.03, 0.026), ((x + end[0]) / 2, (0.03 + end[1]) / 2, 0.03), end], [0.021, 0.019, 0.009], segments=8, along=4), shin, tint=0.5)
