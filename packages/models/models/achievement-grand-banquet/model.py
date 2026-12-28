"""An award: a golden dome lifted from a feast, with a crown of stars above it, for clearing Course 100."""

import math

from awards import TOP, baked, cherry, dish, everything, glaze, gold, leaf, leaf_skin, place, plinth, sauce, star
from kit import paint, plain


def dome(kit, group, matrix, radius):
    """A cover for a dish, open below, with a ball on top and beads round its foot."""
    own = type(group)(kit, group.matrix @ matrix)
    shine = gold(0.12)
    steps = kit.pick(22, 12, 6)
    outer = [(radius * math.sin(a) ** 0.92, radius * 0.86 * math.cos(a)) for a in [math.pi / 2 * i / steps for i in range(steps + 1)]]
    inner = [(max(0.0, r - 0.016), max(-0.002, z - 0.016)) for r, z in reversed(outer)]
    own.add(kit.lathe([*outer, (radius + 0.018, -0.006), (radius + 0.018, -0.02), (radius - 0.016, -0.02), *inner], kit.pick(76, 52, 20), sharp=50), shine, tint=0.6)
    own.add(kit.ring(radius + 0.01, 0.014, kit.pick(64, 44, 16), kit.pick(10, 8, 4)), shine, at=(0, 0, -0.012), tint=0.7)
    own.add(kit.ring(radius * 0.8, 0.007, kit.pick(60, 40, 14), kit.pick(8, 6, 3)), shine, at=(0, 0, radius * 0.86 * 0.545), tint=0.75)
    own.add(kit.rod(0.026, 0.05, kit.pick(24, 16, 8), 0.005), shine, at=(0, 0, radius * 0.86 + 0.012), tint=0.6)
    own.add(kit.ball((0.085, 0.085, 0.08), kit.pick(26, 18, 8)), paint("#d3213a", 0.1, edges=0.0), at=(0, 0, radius * 0.86 + 0.066), tint=0.6)
    count = kit.pick(26, 16, 0)
    if count:
        beads = [place(((radius + 0.016) * math.cos(a), (radius + 0.016) * math.sin(a), 0.014)) for a in [2 * math.pi * i / count for i in range(count)]]
        own.copies(kit.ball((0.022, 0.022, 0.022), kit.pick(10, 8, 0)), shine, beads, tint=0.7)


def build(kit):
    plinth(kit, "#5b2a7a")
    group, shine = everything(kit), gold()
    dish(kit, group, 0.44, glaze(), shine, TOP - 0.004)
    z = TOP + 0.02
    # The feast: a golden pie in the middle, with fruit, jellies and buns round it.
    pie = [(0.0, 0.1), (0.1, 0.098), (0.165, 0.08), (0.19, 0.062), (0.2, 0.05), (0.185, 0.036), (0.165, 0.0), (0.0, 0.0)]
    group.add(kit.lathe(pie, kit.pick(48, 28, 14), sharp=60), baked(), at=(0, 0.02, z), tint=0.5)
    crimps = kit.pick(14, 14, 9)
    group.copies(kit.ball((0.05, 0.05, 0.036), kit.pick(14, 10, 5)), baked(), [place((0.186 * math.cos(a), 0.02 + 0.186 * math.sin(a), z + 0.052)) for a in [2 * math.pi * i / crimps for i in range(crimps)]], tint=0.5)
    group.add(kit.plate([(0.07 * math.sin(math.pi / 5 * i) * (1 if i % 2 == 0 else 0.5), 0.07 * math.cos(math.pi / 5 * i) * (1 if i % 2 == 0 else 0.5)) for i in range(10)], 0.014, 0.004, 2), sauce("#c4161f"), at=(0, 0.02, z + 0.102), turn=(-90, 0, 0), tint=0.6)
    around = [(-0.27, -0.12, "#8e3fd0"), (0.27, -0.12, "#1fb36c"), (-0.12, -0.29, "#ff8a1c"), (0.12, -0.29, "#e0294a")]
    for x, y, colour in around:
        jelly = [(0.0, 0.1), (0.032, 0.098), (0.05, 0.08), (0.064, 0.02), (0.07, 0.0), (0.0, 0.0)]
        group.add(kit.lathe(jelly, kit.pick(26, 18, 7), sharp=70), sauce(colour, 0.08), at=(x, y, z + 0.016), tint=0.6)
        cherry(kit, group, (x, y, z + 0.13), 0.042, stem=kit.detail != "low")
    group.copies(kit.ball((0.105, 0.09, 0.075), kit.pick(18, 14, 6)), baked(), [place((x, y, z + 0.045), z=t) for x, y, t in ((-0.29, 0.07, 20), (0.29, 0.07, -20), (0.0, -0.3, 0))], tint=0.5)
    data, veins = leaf(kit, 0.12, 0.06)
    for x, y, turn in ((-0.21, -0.22, 200), (0.21, -0.22, -20), (-0.31, -0.02, 175), (0.31, -0.02, 5)):
        group.add(data.copy(), leaf_skin(), at=(x, y, z + 0.02), turn=(0, 0, turn), mask=veins, tint=0.5)
    # The dome hangs open at the back, on a golden arm that rises from the dish.
    arm = [(0.0, 0.36, z), (0.0, 0.41, z + 0.16), (0.0, 0.38, z + 0.34)]
    group.add(kit.tube(arm, [0.022, 0.018, 0.02], segments=kit.pick(14, 10, 6), along=kit.pick(18, 10, 5)), shine, tint=0.6)
    dome(kit, group, place((0, 0.13, z + 0.4), x=-24), 0.33)
    # A star for each block of ten Courses, in an arc over the dome.
    for index in range(10):
        a = math.pi * (index / 9)
        x, high = 0.47 * math.cos(a), z + 0.47 + 0.4 * math.sin(a)
        size = 0.062 if index in (4, 5) else 0.05
        group.add(star(kit, size, 0.02, soft=0.006), shine, at=(x, 0.1, high), turn=(0, 0, 0), tint=0.75)
