"""An award: a red apple with a big bite out of it."""

import math

from awards import TOP, carved, crumb, everything, fruit, leaf, leaf_skin, plinth
from kit import plain


def build(kit):
    plinth(kit, "leaf")
    group = everything(kit)
    rows = kit.pick(56, 30, 14)
    line = []
    for i in range(rows + 1):
        a = math.pi * i / rows
        # A round shape with a deep hollow at the top and a small one below.
        r = 0.41 * math.sin(a) ** 0.82 * (1 + 0.1 * math.cos(a))
        z = 0.375 * math.cos(a) - 0.13 * math.exp(-((r / 0.13) ** 2)) * (1 if a < math.pi / 2 else -0.75)
        line.append((max(r, 0.0) if 0 < i < rows else 0.0, z))
    apple = kit.lathe(line, 96, sharp=180)
    for v in apple.vertices:
        # Five soft shoulders, which are strongest at the foot.
        turn = math.atan2(v.co.y, v.co.x)
        swell = 1 + 0.028 * math.cos(5 * turn + 0.6) * (0.6 - v.co.z)
        v.co.x, v.co.y = v.co.x * swell, v.co.y * swell
    middle = TOP + 0.365
    bites = [((0.42, -0.02, 0.17), 0.17), ((0.4, -0.04, -0.02), 0.2), ((0.4, -0.03, -0.2), 0.14), ((0.33, -0.2, 0.12), 0.15), ((0.34, -0.2, -0.07), 0.145)]
    skin, flesh = carved(kit, apple, bites)
    pale = [max(0.0, min(1.0, (v.co.z - 0.2) * 3.2)) * 0.75 for v in skin.vertices]
    group.add(skin, fruit("#c9202a", "#f0a63c"), at=(0, 0, middle), tint=0.55, mask=pale, grain=2)
    # Each mouthful keeps its edge.
    flesh.set_sharp_from_angle(angle=math.radians(24))
    group.add(flesh, crumb("#fff0bd", "#f0cf7e", 9.0, 0.5), at=(0, 0, middle), tint=0.6)
    group.add(kit.tube([(0, 0, middle + 0.2), (0.0, 0, middle + 0.33), (0.03, 0, middle + 0.43), (0.085, 0, middle + 0.51)], [0.02, 0.018, 0.02, 0.03], segments=18, along=18), plain("#6b4526", 0.7, 40.0, 0.003), tint=0.5)
    for turn, long in ((195, 0.34), (18, 0.2)):
        blade, veins = leaf(kit, long, long * 0.5)
        group.add(blade, leaf_skin(), at=(0.008, 0, middle + 0.345), turn=(0, -14, turn), mask=veins, tint=0.6)
