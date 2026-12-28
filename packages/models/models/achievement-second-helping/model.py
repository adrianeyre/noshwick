"""An award: a tall stack of pancakes with syrup, butter and berries."""

import math

from awards import TOP, baked, dish, everything, glaze, gold, leaf, leaf_skin, plinth, sauce
from kit import paint, plain


def build(kit):
    plinth(kit, "barn red")
    group, shine = everything(kit), gold()
    dish(kit, group, 0.42, glaze(), shine, TOP - 0.004)
    z = TOP + 0.02
    cakes = [(0.325, 0.0, 0.0), (0.315, 0.014, -0.008), (0.32, -0.012, 0.01), (0.305, 0.012, 0.008), (0.312, -0.008, -0.01), (0.3, 0.004, 0.0)]
    high = 0.094
    for index, (radius, x, y) in enumerate(cakes):
        soft = high * 0.47
        steps = kit.pick(8, 5, 2)
        edge = [(radius - soft + soft * math.sin(a), high / 2 + (high / 2) * math.cos(a)) for a in [math.pi * i / steps for i in range(steps + 1)]]
        data = kit.lathe([(0.0, high), (radius * 0.45, high), (radius * 0.75, high), *edge, (radius * 0.75, 0.0), (0.0, 0.0)], 72, sharp=180)
        brown = []
        for v in data.vertices:
            turn = math.atan2(v.co.y, v.co.x)
            v.co.x, v.co.y = (c * (1 + 0.018 * math.sin(3 * turn + index * 1.7)) for c in (v.co.x, v.co.y))
            level = abs(v.co.z - high / 2) / (high / 2)
            brown.append(max(0.0, min(1.0, (level - 0.35) * 2.2)))
        group.add(data, baked("#f6d594", "#c37a30", 0.6), at=(x, y, z), mask=brown, tint=0.35 + 0.1 * index)
        z += high - 0.003
    # The syrup lies on top and runs down in tongues of different lengths.
    balls = [((0, 0, z + 0.004), (0.47, 0.47, 0.05))]
    for turn, long in ((-100, 0.3), (-62, 0.14), (-135, 0.17), (-25, 0.24), (170, 0.27), (120, 0.14), (70, 0.24), (25, 0.12)):
        a = math.radians(turn)
        cx, cy = math.cos(a), math.sin(a)
        balls += [((cx * r, cy * r, z + 0.002), (0.13, 0.13, 0.046)) for r in (0.17, 0.21, 0.25, 0.28)]
        drops = max(3, int(long / 0.022))
        balls += [((cx * 0.309, cy * 0.309, z - 0.022 - long * i / drops), (0.062, 0.062, 0.07)) for i in range(drops + 1)]
        balls.append(((cx * 0.316, cy * 0.316, z - 0.022 - long), 0.085))
    group.add(kit.blob(balls, kit.pick(0.009, 0.012, 0.018), 5, kit.pick(9000, 3000, 450)), sauce("#9c4a12", 0.08), tint=0.6)
    group.add(kit.box((0.15, 0.14, 0.06), 0.018, 4), paint("#ffdf6e", 0.3, edges=0.0), at=(-0.05, -0.02, z + 0.055), turn=(3, -4, 24), tint=0.7)
    # Berries beside it.
    for x, y, size in ((0.1, -0.09, 0.09), (0.15, 0.0, 0.082), (0.07, 0.05, 0.086)):
        group.add(kit.ball((size, size, size * 0.92), 26), plain("#33427f", 0.45, 30.0, 0.0004), at=(x, y, z + 0.055), tint=0.5)
        group.add(kit.ring(size * 0.17, size * 0.05, 18, 8), plain("#27325f", 0.6), at=(x, y, z + 0.055 + size * 0.45), tint=0.4, density=0.6)
    for turn in (-20, 60):
        blade, veins = leaf(kit, 0.13, 0.075, 0.3)
        group.add(blade, leaf_skin(), at=(0.1, 0.0, z + 0.09), turn=(0, -12, turn), mask=veins, tint=0.7)
