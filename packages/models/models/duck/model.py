"""A mallard with a glossy green head."""

import math

from mathutils import Matrix

from creatures import eyes, feather, plumage
from kit import paint


def build(kit):
    grey, brown, green = plumage("#cfc2ae", "#f0e6d4"), plumage("#8a5a3c", "#b98458", 15.0), plumage("#1f7a4d", "#3fa565", 24.0)
    body = [((0, 0.08, 0.34), (0.48, 0.74, 0.4)), ((0, 0.3, 0.4), (0.32, 0.36, 0.26)), ((0, 0.42, 0.47), (0.18, 0.2, 0.14))]
    kit.add(kit.blob(body, 0.013, smooth=8, triangles=kit.pick(2300, 1000, 130)), grey, tint=0.6, grain=1)
    chest = [((0, -0.17, 0.37), (0.42, 0.34, 0.37)), ((0, -0.22, 0.47), (0.25, 0.23, 0.26))]
    kit.add(kit.blob(chest, 0.012, smooth=6, triangles=kit.pick(1300, 500, 60)), brown, tint=0.5, grain=2)
    kit.add(kit.lathe([(0.09, -0.022), (0.121, -0.016), (0.124, 0.0), (0.118, 0.016), (0.09, 0.022)], 28, sharp=180), plumage("#f6eddc", "#ffffff"), at=(0, -0.235, 0.575), turn=(8, 0, 0), tint=0.6)
    head = [((0, -0.24, 0.62), (0.2, 0.2, 0.18)), ((0, -0.265, 0.72), (0.255, 0.28, 0.255))]
    kit.add(kit.blob(head, 0.01, smooth=6, triangles=kit.pick(1700, 640, 90)), green, tint=0.5, density=1.5, grain=1)

    # A broad flat bill with a slight smile.
    bill = kit.ball((0.15, 0.24, 0.07), 24)
    for v in bill.vertices:
        ahead = 0.5 - v.co.y / 0.24
        v.co.x *= 0.72 + 0.42 * ahead
        v.co.z += 0.03 * (1 - ahead) + 0.018 * max(0, ahead - 0.6)
    kit.add(bill, paint("#f2a531", 0.35, edges=0), at=(0, -0.43, 0.685), turn=(4, 0, 0), density=1.6, tint=0.5)
    for x in kit.pick((-0.022, 0.022), (-0.022, 0.022), ()):
        kit.add(kit.ball((0.01, 0.022, 0.008), 8), paint("charcoal", 0.6, edges=0), at=(x, -0.42, 0.73), turn=(18, 0, 0))
    eyes(kit, [((side * 0.09, -0.352, 0.772), (side * 0.62, -1, 0.12)) for side in (-1, 1)], 0.68)

    for side in (-1, 1):
        wing = kit.ball((0.08, 0.5, 0.25), 22)
        for v in wing.vertices:
            v.co.z *= 1.0 - 0.8 * max(0, v.co.y)
        kit.add(wing, grey, at=(side * 0.228, 0.1, 0.39), turn=(8, side * 12, side * -5), tint=0.35)
        for i, tone in enumerate((("#3d6fb0", "#6d9ad0"), ("#f6eddc", "#ffffff"), ("#8a5a3c", "#b98458"))[: kit.pick(3, 3, 0)]):
            matrix = Matrix.Translation((side * 0.255, 0.1 + 0.05 * i, 0.44 - 0.05 * i)) @ Matrix.Rotation(math.radians(90 + side * 4), 4, "Z") @ Matrix.Rotation(math.radians(-6), 4, "Y") @ Matrix.Rotation(math.radians(90), 4, "X")
            kit.add(feather(kit, 0.3 - 0.02 * i, 0.085), plumage(*tone), matrix=matrix, tint=0.5, grain=0)
    for i in kit.pick(range(3), range(3), ()):
        side = i - 1
        matrix = Matrix.Translation((0.03 * side, 0.36, 0.47)) @ Matrix.Rotation(math.radians(90 - 20 * side), 4, "Z") @ Matrix.Rotation(math.radians(-22), 4, "Y")
        kit.add(feather(kit, 0.19, 0.1), plumage("#4a3f42", "#6b5e60"), matrix=matrix, tint=0.4 + 0.1 * i, grain=0)
    kit.add(kit.tube([(0, 0.42, 0.5), (0, 0.49, 0.56), (0, 0.46, 0.62), (0, 0.41, 0.6)], [0.026, 0.02, 0.008], segments=10, along=14), plumage("#4a3f42", "#6b5e60"), tint=0.5)

    foot = paint("#ef8f2b", 0.5, edges=0)
    for side in (-1, 1):
        x = side * 0.115
        kit.add(kit.tube([(x, 0.03, 0.22), (x, 0.03, 0.1), (x, 0.02, 0.025)], [0.036, 0.024, 0.028], segments=10, along=4), foot, tint=0.5)
        web = [(-0.028, -0.045), (-0.085, 0.13), (-0.045, 0.118), (0.0, 0.155), (0.045, 0.118), (0.085, 0.13), (0.028, -0.045)]
        kit.add(kit.plate(web, 0.024, 0.01), foot, at=(x, 0.0, 0.013), turn=(90, 0, 0), tint=0.5)
