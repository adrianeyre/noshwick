"""A round park bin with wooden slats, a domed metal lid and rubbish showing in its opening."""

import math

from mathutils import Matrix

from city import dome
from kit import metal, paint, plain, wood


def build(kit):
    green = paint("deep leaf", roughness=0.4)
    kit.add(kit.rod(0.335, 0.08, 48, 0.02), green, at=(0, 0, 0.05), tint=0.4)
    kit.add(kit.rod(0.32, 0.72, 48), plain("charcoal", 0.8), at=(0, 0, 0.45), density=0.25)
    slats = kit.pick(18, 18, 16)
    slat = [kit.add(kit.box((0.108, 0.034, 0.68), 0.012, 2, bend=0.002), wood("oak"), at=(0, 0, 0), tint=i / 3, grain=2) for i in range(4)]
    for i in range(slats):
        turn = Matrix.Rotation(2 * math.pi * i / slats, 4, "Z") @ Matrix.Translation((0, -0.345, 0.46))
        if i < 4:
            slat[i].matrix_world = turn
        else:
            kit.repeat(slat[(i * 3) % 4], [turn])
    for z in (0.2, 0.72):
        kit.add(kit.lathe([(0.358, -0.03), (0.376, -0.026), (0.376, 0.026), (0.358, 0.03)], 64, sharp=50), metal(), at=(0, 0, z), tint=0.6)
    kit.add(kit.lathe([(0.3, 0.8), (0.385, 0.8), (0.392, 0.82), (0.385, 0.85), (0.3, 0.87)], 64, sharp=60), green, tint=0.6)

    # Four posts hold the lid above the opening.
    for i in range(4):
        angle = math.pi / 4 + i * math.pi / 2
        kit.add(kit.rod(0.024, 0.2, 12), green, at=(0.32 * math.cos(angle), 0.32 * math.sin(angle), 0.93), tint=0.5)
    kit.add(kit.lathe([(0.0, 1.0), (0.37, 1.0), (0.388, 1.012), *dome(0.388, 1.03, 0.0, 1.182, kit.pick(14, 7, 4))], 64, sharp=50), green, tint=0.6)
    kit.add(kit.ball((0.075, 0.075, 0.06), 20), metal(), at=(0, 0, 1.19), tint=0.6)

    if kit.detail == "low":
        return
    # A paper cup, a crumpled ball and a drinks can.
    kit.add(kit.rod(0.29, 0.03, 32), plain("#3a3440", 0.9), at=(0, 0, 0.83), density=0.4)
    kit.add(kit.lathe([(0.0, -0.08), (0.045, -0.08), (0.062, 0.07), (0.07, 0.075), (0.066, 0.09), (0.0, 0.09)], 24), paint("cream", 0.5), at=(-0.13, -0.17, 0.9), turn=(38, 24, 0), tint=0.8)
    kit.add(kit.blob([((0, 0, 0), 0.13), ((0.05, 0.01, 0.03), 0.09), ((-0.04, 0.04, 0.02), 0.09)], 0.012, 2, kit.pick(500, 200, 60)), plain("sky", 0.7), at=(0.08, -0.14, 0.89))
    kit.add(kit.rod(0.042, 0.13, 20, 0.012), paint("barn red", 0.25, 0.3), at=(0.02, 0.16, 0.9), turn=(70, 0, 30), tint=0.6)
