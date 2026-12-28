"""An upright piano with brass candle arms, a sheet of music, pedals and wheels."""

import math

from kit import metal, paint, plain, rubber, wood
from school import bar


def build(kit):
    case, brass, ivory, ebony = wood("dark oak", roughness=0.38), metal("sunshine", 0.25), paint("cream", 0.25, edges=0), paint("charcoal", 0.25, edges=0.2)
    kit.add(kit.box((1.62, 0.5, 1.28), 0.03, 3), case, at=(0, 0.24, 0.76), tint=0.5, grain=0)
    kit.add(kit.box((1.8, 0.62, 0.07), 0.026, 3), case, at=(0, 0.21, 1.435), tint=0.65, grain=0)
    for x in (-0.83, 0.83):
        side = math.copysign(1, x)
        kit.add(kit.box((0.1, 0.56, 1.33), 0.028, 3), case, at=(x, 0.23, 0.76), tint=0.4, grain=2)
        # The arm that holds the keys up, on a turned leg.
        kit.add(kit.box((0.1, 0.46, 0.2), 0.04, 4), case, at=(x, -0.26, 0.74), tint=0.45, grain=1)
        leg = [(0.045, 0.1), (0.06, 0.13), (0.04, 0.17), (0.052, 0.3), (0.062, 0.46), (0.04, 0.56), (0.065, 0.6), (0.065, 0.66)]
        kit.add(kit.lathe([(0.0, 0.1), *leg, (0.0, 0.66)], 24, sharp=60), case, at=(x, -0.42, 0), tint=0.55)
        kit.add(kit.box((0.12, 1.02, 0.09), 0.03, 3), case, at=(x, 0.02, 0.12), tint=0.5, grain=1)
        for y in (-0.42, 0.44):
            kit.add(kit.rod(0.05, 0.05, 20, 0.012), brass, at=(x, y, 0.05), turn=(0, 90, 0), tint=0.5, density=0.7)
        # A candle on a brass arm.
        bar(kit, [(x * 0.72, -0.01, 1.16), (x * 0.72, -0.1, 1.12), (x * 0.72, -0.17, 1.15)], 0.014, brass, along=8)
        kit.add(kit.lathe([(0.0, 0.0), (0.055, 0.0), (0.065, 0.02), (0.03, 0.025), (0.028, 0.05), (0.0, 0.05)], 20, sharp=50), brass, at=(x * 0.72, -0.17, 1.15), tint=0.6)
        kit.add(kit.rod(0.022, 0.16, 14, 0.006), ivory, at=(x * 0.72, -0.17, 1.27), tint=0.7, density=0.8)
    # The keys.
    kit.add(kit.box((1.58, 0.42, 0.07), 0.018, 2), case, at=(0, -0.24, 0.7), tint=0.5, grain=0)
    kit.add(kit.box((1.58, 0.05, 0.1), 0.016, 2), case, at=(0, -0.47, 0.73), tint=0.6, grain=0)
    count, wide = kit.pick(21, 21, 1), 1.52
    for i in range(count):
        kit.add(kit.box((wide / count - 0.006, 0.3, 0.045), 0.009, 2), ivory, at=(-wide / 2 + wide * (i + 0.5) / count, -0.3, 0.765), tint=0.5 + 0.3 * ((i * 7) % 5) / 5, density=0.8)
    for i in range(20):
        if i % 7 in (2, 6):
            continue
        kit.add(kit.box((0.04, 0.19, 0.05), 0.012, 2), ebony, at=(-wide / 2 + wide * (i + 1) / 21, -0.235, 0.8), tint=0.5, density=0.8)
    kit.add(kit.box((1.54, 0.03, 0.05), 0.012, 2), plain("barn red", 0.9), at=(0, -0.075, 0.8), tint=0.5, density=0.7)
    kit.add(kit.box((1.58, 0.1, 0.06), 0.02, 2), case, at=(0, -0.03, 0.9), tint=0.6, grain=0)
    # Two sunk panels, and music on a ledge.
    for z, high in ((1.17, 0.36), (0.42, 0.42)):
        kit.add(kit.box((1.36, 0.03, high), 0.012, 2), wood("#9a5f35", roughness=0.4), at=(0, -0.012, z), tint=0.6, grain=0)
        for side in (-1, 1):
            kit.add(kit.box((1.44, 0.04, 0.045), 0.014, 2), case, at=(0, -0.018, z + side * high / 2), tint=0.7, grain=0)
            kit.add(kit.box((0.045, 0.04, high), 0.014, 2), case, at=(side * 0.7, -0.018, z), tint=0.7, grain=2)
    kit.add(kit.box((0.8, 0.08, 0.03), 0.01, 2), case, at=(0, -0.055, 1.01), tint=0.6, grain=0)
    for x in (-0.165, 0.165):
        kit.add(kit.box((0.32, 0.014, 0.4), 0.005, 1), plain("#fbf1dc", 0.85), at=(x, -0.06, 1.22), turn=(-7, 0, -math.copysign(5, x)), tint=0.7)
        if kit.detail != "low":
            for line in range(5):
                kit.add(kit.box((0.24, 0.006, 0.01), 0.002, 1), plain("charcoal", 0.8), at=(x, -0.075 + (line - 2) * 0.0085, 1.22 + (line - 2) * 0.07), turn=(-7, 0, -math.copysign(5, x)), density=0.5)
    for i, x in enumerate((-0.11, 0.0, 0.11)):
        kit.add(kit.box((0.05, 0.15, 0.022), 0.01, 2), brass, at=(x, -0.06, 0.14), tint=0.6)
    # A flower pot on top.
    kit.add(kit.lathe([(0.0, 0.0), (0.06, 0.0), (0.085, 0.08), (0.095, 0.085), (0.095, 0.11), (0.0, 0.11)], 22, sharp=50), paint("sky", 0.25), at=(-0.5, 0.2, 1.465), tint=0.6)
