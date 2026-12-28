"""A dapple-grey rocking horse on red runners. The runners curve around a point 0.9 of its height above the ground."""

import math

from bedroom import fur
from creatures import coat, leg
from kit import metal, paint, plain, wood


def build(kit):
    hide, red, brass = coat("#eee3d2", "#cdbfae", 2.4), wood("barn red", painted=True, roughness=0.45), metal("sunshine", 0.28, 0.85)
    mane, saddle, dark = plain("#6b4a3a", 0.85, 20.0, 0.006), plain("sky", 0.55), paint("charcoal", 0.35)
    radius = 1.89
    # Runners, joined by slats.
    for x in (-0.36, 0.36):
        count = kit.steps(30, 10)
        reach = 0.62
        outer = [(radius * math.sin(a), radius - radius * math.cos(a)) for a in [reach * (2 * i / count - 1) for i in range(count + 1)]]
        inner = [((radius - 0.12) * math.sin(a), radius - (radius - 0.12) * math.cos(a)) for a in [reach * (1 - 2 * i / count) for i in range(count + 1)]]
        kit.add(kit.plate(outer + inner, 0.1, 0.03, 3), red, at=(x, 0, 0), turn=(0, 0, 90), tint=0.5)
    for y in (-0.72, -0.36, 0.36, 0.72):
        z = radius - math.sqrt(radius**2 - y * y) + 0.14
        kit.add(kit.box((0.92, 0.17, 0.05), 0.02, 3), wood("oak", roughness=0.5), at=(0, y, z), turn=(math.degrees(math.asin(y / radius)), 0, 0), tint=0.5, grain=0)
    # The body, neck and head are one smooth skin.
    balls = [
        ((0, 0.0, 1.12), (0.56, 0.98, 0.56)), ((0, 0.33, 1.15), (0.56, 0.5, 0.56)), ((0, -0.3, 1.14), (0.54, 0.46, 0.56)),
        ((0, -0.46, 1.34), (0.4, 0.44, 0.52)), ((0, -0.56, 1.54), (0.32, 0.38, 0.46)), ((0, -0.62, 1.72), (0.3, 0.36, 0.36)),
        ((0, -0.76, 1.7), (0.27, 0.34, 0.28)), ((0, -0.9, 1.62), (0.23, 0.26, 0.22)), ((0, -0.96, 1.59), (0.22, 0.2, 0.2)),
    ]
    skin = kit.blob(balls, 0.022, 9, kit.pick(6500, 2000, 560))
    kit.add(skin, hide, tint=0.55, density=1.1)
    for x in (-1, 1):
        for y, foot in ((-0.3, -0.62), (0.36, 0.64)):
            z = radius - math.sqrt(radius**2 - foot * foot) + 0.17
            points = [(x * 0.17, y, 1.04), (x * 0.23, y + (foot - y) * 0.45, 0.72), (x * 0.3, foot, z + 0.08)]
            kit.add(kit.tube(points, [0.13, 0.085, 0.07], segments=20, along=10), hide, tint=0.5, grain=2)
            kit.add(kit.lathe([(0.0, 0.0), (0.085, 0.0), (0.09, 0.02), (0.072, 0.12), (0.0, 0.13)], 22, sharp=60), dark, at=(x * 0.3, foot, z), tint=0.5)
        kit.add(kit.ball((0.085, 0.06, 0.1), 18), paint("#2f2328", 0.1, edges=0), at=(x * 0.137, -0.735, 1.76), turn=(0, 0, x * 72), tint=0.4, density=1.5)
        kit.add(kit.ball((0.022, 0.014, 0.026), 10), paint("#ffffff", 0.15, edges=0), at=(x * 0.163, -0.755, 1.785), turn=(0, 0, x * 72), tint=0.8)
        kit.add(kit.ball((0.03, 0.02, 0.035), 10), plain("#7a5a55", 0.6), at=(x * 0.075, -1.045, 1.625), tint=0.4)
        ear = kit.lathe([(0.0, 0.0), (0.062, 0.02), (0.058, 0.08), (0.0, 0.2)], 18, sharp=80)
        kit.add(ear, hide, at=(x * 0.1, -0.585, 1.86), turn=(-8, x * 14, 0), tint=0.6)
        # The bridle and stirrups.
        kit.add(kit.tube([(x * 0.115, -0.9, 1.62), (x * 0.158, -0.72, 1.665), (x * 0.17, -0.55, 1.62), (x * 0.22, -0.32, 1.44)], [0.014, 0.014], segments=8, along=18), plain("barn red", 0.6), tint=0.5)
        kit.add(kit.rod(0.036, 0.025, 18, 0.009), brass, at=(x * 0.128, -0.88, 1.625), turn=(0, 90, 0), tint=0.6)
        kit.add(kit.tube([(x * 0.27, 0.02, 1.3), (x * 0.3, 0.0, 1.1), (x * 0.305, 0, 0.92)], [0.02, 0.02], segments=8, along=10), plain("barn red", 0.6), tint=0.5)
        kit.add(kit.ring(0.07, 0.016, 24, 8), brass, at=(x * 0.31, 0, 0.86), turn=(90, 0, 90), tint=0.6)
        kit.add(kit.rod(0.028, 0.3, 16, 0.01), wood("oak", roughness=0.45), at=(x * 0.24, -0.6, 1.5), turn=(0, 90, 0), tint=0.55)
    kit.add(kit.tube([(-0.125, -0.93, 1.6), (0, -1.02, 1.725), (0.125, -0.93, 1.6)], [0.015, 0.015], segments=8, along=16), plain("barn red", 0.6), tint=0.5)
    # A saddle on a cloth.
    kit.add(kit.lathe([(0.293, -0.24), (0.31, -0.235), (0.31, 0.235), (0.293, 0.24)], 48, sharp=50), plain("sunshine", 0.85), at=(0, 0.06, 1.12), turn=(90, 0, 0), tint=0.5)
    kit.add(kit.blob([((0, 0.05, 1.41), (0.42, 0.42, 0.13)), ((0, 0.24, 1.46), (0.4, 0.13, 0.17)), ((0, -0.13, 1.45), (0.2, 0.13, 0.17))], 0.014, 5, kit.pick(1200, 400, 120)), saddle, tint=0.55)
    # The mane and tail are thick locks of wool.
    locks = kit.pick(9, 7, 4)
    for i in range(locks):
        share = i / (locks - 1)
        y, z = -0.62 + 0.4 * share, 1.93 - 0.52 * share**1.3
        kit.add(kit.ball((0.13, 0.18, 0.24), 16), mane, at=(0.03 * (-1) ** i, y + 0.045, z - 0.03), turn=(-35 - 10 * share, 8 * (-1) ** i, 0), tint=0.4 + 0.3 * (i % 2))
    kit.add(kit.ball((0.13, 0.2, 0.12), 16), mane, at=(0, -0.72, 1.9), turn=(24, 0, 0), tint=0.6)
    for x, turn in ((-0.05, 0.0), (0.05, 0.03), (0.0, 0.07)):
        kit.add(kit.tube([(0, 0.52, 1.3), (x, 0.7, 1.32), (x * 1.6, 0.83 + turn, 1.1), (x * 1.4, 0.86 + turn, 0.82)], [0.04, 0.07, 0.085, 0.02], segments=14, along=18), mane, tint=0.45 + turn * 3)
