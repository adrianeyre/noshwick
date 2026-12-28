"""A length of scaffolding: three levels of boards on steel tubes, with ladders, yellow rails and green netting."""

import math

from building_site import beam, galvanised, iron, netting, poles
from kit import metal, paint, wood

XS, Y = (-2.45, 0.0, 2.45), 1.05
LEVELS = (1.6, 3.2, 4.2)


def build(kit):
    zinc, yellow, brace = galvanised(), paint("sunshine", 0.35, edges=0.45), paint("sky", 0.38)
    posts = [(x, y) for x in XS for y in (-Y, Y)]
    poles(kit, [((x, y, 0.04), (x, y, 5.12)) for x, y in posts], 0.06, zinc, (16, 9, 5), 0.55)
    for x, y in posts:
        kit.add(kit.box((0.36, 0.36, 0.05), 0.014, 2), wood("dark oak"), at=(x, y, 0.025), tint=0.5)
        kit.add(kit.rod(0.09, 0.08, 18, 0.014), iron(), at=(x, y, 0.09), tint=0.5)
    ledgers = [0.35, 1.5, 3.1]
    poles(kit, [((-2.6, y, z), (2.6, y, z)) for y in (-Y, Y) for z in ledgers], 0.045, zinc, (12, 7, 4), 0.5)
    poles(kit, [((x, -1.22, z + 0.06), (x, 1.22, z + 0.06)) for x in XS for z in ledgers], 0.045, zinc, (12, 7, 4), 0.45)
    poles(kit, [((a, Y + 0.05, low), (a + 2.45, Y + 0.05, low + 1.15)) for a, low in ((-2.45, 0.35), (0.0, 0.35))] + [((-2.45, Y + 0.05, 3.1), (0.0, Y + 0.05, 1.95))], 0.04, brace, (12, 7, 4), 0.5)
    poles(kit, [((-2.45, -Y - 0.05, 0.35), (0.0, -Y - 0.05, 1.5))], 0.04, brace, (12, 7, 4), 0.5)
    if kit.detail != "low":
        for x, y in posts:
            for z in ledgers:
                kit.add(kit.box((0.17, 0.17, 0.12), 0.03, 1), iron(), at=(x, y, z), tint=0.5, density=0.4)
    # Boards on two levels, with a gap in the upper one for the ladder.
    each = 0.3
    for level, z in enumerate((1.62, 3.22)):
        for i in range(7):
            y = -0.9 + each * i
            tone = ("oak", "#cf9a63", "#b57c48")[(i * 2 + level) % 3]
            start = -0.9 if level == 1 and 0 < i < 4 else -2.62
            kit.add(kit.box((2.62 - start, each - 0.018, 0.07), 0.015, 2, 0.002), wood(tone), at=((2.62 + start) / 2, y, z), tint=0.35 + 0.1 * (i * 3 % 4))
            for x in (start + 0.05, 2.57):
                kit.add(kit.box((0.08, each - 0.012, 0.077), 0.015, 2), metal("steel", 0.34, 0.8), at=(x, y, z), tint=0.5, density=0.6)
        for y in (-Y + 0.03, Y - 0.03):
            kit.add(kit.box((5.2, 0.04, 0.2), 0.014, 2), wood("oak"), at=(0, y, z + 0.14), tint=0.6)
    # Yellow rails round the top level, and one on the middle level.
    for z in (3.85, 4.4):
        poles(kit, [((-2.6, y, z), (2.6, y, z)) for y in (-Y, Y)], 0.045, yellow, (12, 7, 4), 0.5)
        poles(kit, [((x, -1.2, z), (x, 1.2, z)) for x in (-2.45, 2.45)], 0.045, yellow, (12, 7, 4), 0.5)
    poles(kit, [((-2.6, -Y, 2.4), (2.6, -Y, 2.4))], 0.045, yellow, (12, 7, 4), 0.5)
    # Netting laced to the back and one end, a little slack between the posts.
    look = netting()
    for x1, x2 in ((-2.45, 0.0), (0.0, 2.45)):
        across, high = kit.pick(12, 7, 4), kit.pick(14, 8, 4)
        vertices = []
        for lift in (0.0, 0.02):
            for i in range(across + 1):
                for k in range(high + 1):
                    u, v = i / across, k / high
                    slack = 0.07 * math.sin(math.pi * u) * (0.6 + 0.4 * math.sin(v * 9 + x1))
                    vertices.append((x1 + (x2 - x1) * u, Y + 0.1 + lift + slack, 1.72 + 3.3 * v - 0.05 * math.sin(math.pi * u) * v))
        row, under = high + 1, (across + 1) * (high + 1)
        faces = []
        for i in range(across):
            for k in range(high):
                a = i * row + k
                faces += [(a, a + 1, a + row + 1, a + row), (under + a, under + a + row, under + a + row + 1, under + a + 1)]
        rim = [i * row for i in range(across)] + [across * row + k for k in range(high)] + [i * row + high for i in range(across, 0, -1)] + list(range(high, 0, -1))
        faces += [(a, b, under + b, under + a) for a, b in zip(rim, rim[1:] + rim[:1])]
        data = kit.triangulated(kit.mesh(vertices, faces))
        data.set_sharp_from_angle(angle=math.radians(50))
        kit.add(data, look, tint=0.5)
    # Ladders.
    for (x1, z1), (x2, z2), y in (((-0.5, 0.05), (-1.15, 2.3), -0.62), ((-1.5, 1.66), (-2.1, 4.1), -0.3)):
        for side in (-0.21, 0.21):
            beam(kit, (x1, y + side, z1), (x2, y + side, z2), 0.045, 0.08, wood("oak"), 0.014, 0.6)
        steps = kit.pick(8, 8, 4)
        poles(kit, [((x1 + (x2 - x1) * (i + 0.5) / steps, y - 0.21, z1 + (z2 - z1) * (i + 0.5) / steps), (x1 + (x2 - x1) * (i + 0.5) / steps, y + 0.21, z1 + (z2 - z1) * (i + 0.5) / steps)) for i in range(steps)], 0.024, wood("dark oak"), (8, 5, 3), 0.5)
    # Things left on the boards: a bucket and some blocks.
    kit.add(kit.lathe([(0.0, 0.0), (0.15, 0.0), (0.2, 0.34), (0.215, 0.345), (0.215, 0.365), (0.185, 0.365), (0.145, 0.04), (0.0, 0.04)], 32, sharp=50), paint("barn red", 0.35), at=(1.7, -0.5, 3.26), tint=0.5)
    for i, (x, y, z, turn) in enumerate(((0.75, -0.2, 3.36, 6), (0.75, 0.22, 3.36, -4), (0.77, 0.02, 3.58, 82), (1.2, 0.1, 1.76, 14))):
        kit.add(kit.box((0.5, 0.26, 0.21), 0.025, 2), paint("#c4644a", 0.85, edges=0.5), at=(x, y, z), turn=(0, 0, turn), tint=0.35 + 0.1 * i)
