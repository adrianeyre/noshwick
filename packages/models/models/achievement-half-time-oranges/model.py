"""An award: quarters and halves of orange on a dish, round a gold medal, for clearing Course 50 of 100."""

import math

from awards import TOP, dish, everything, glaze, gold, leaf, leaf_skin, place, plinth, sauce, star
from kit import paint, plain

SEGMENTS = 10


def half_orange(kit, group, matrix, radius):
    """Half an orange that lies on its peel with the cut side up, which is +z."""
    own = type(group)(kit, group.matrix @ matrix)
    steps = kit.pick(16, 9, 5)
    round_side = [(radius * math.sin(a), -radius * math.cos(a)) for a in [math.pi / 2 * i / steps for i in range(steps + 1)]]
    own.add(kit.lathe([*round_side, (radius * 0.955, 0.012), (0.0, 0.012)], kit.pick(56, 32, 16), sharp=60), paint("#ff8a1c", 0.38, edges=0.0), tint=0.55)
    own.add(kit.lathe([(0.0, 0.017), (radius * 0.945, 0.017), (radius * 0.945, 0.004), (0.0, 0.004)], kit.pick(48, 28, 16), sharp=60), plain("#ffe9bd", 0.7), tint=0.4)
    # Each segment is a wedge with round corners, a little proud of the pith.
    gap = 0.075
    line = []
    wide = math.pi / SEGMENTS - gap
    for a in (-wide, -wide * 0.5, 0.0, wide * 0.5, wide):
        line.append((radius * 0.86 * math.cos(a), radius * 0.86 * math.sin(a)))
    line.append((radius * 0.15, 0.0))
    turns = [360 / SEGMENTS * i for i in range(SEGMENTS)]
    own.copies(kit.plate(line[::-1], 0.014, 0.005, kit.pick(3, 2, 1)), sauce("#ffa126", 0.14), [place((0, 0, 0.021), z=t) @ place(x=-90) for t in turns], tint=0.6)


def medal(kit, group, matrix, radius):
    """A gold medal that faces -y, with a star on it and a ribbon behind."""
    own = type(group)(kit, group.matrix @ matrix)
    shine = gold(0.16)
    for side in (-1, 1):
        ribbon = [(side * 0.02, 0.0), (side * 0.11, 0.0), (side * 0.17, 0.3), (side * 0.06, 0.3)]
        own.add(kit.plate(ribbon[::-1] if side > 0 else ribbon, 0.012, 0.003, 2), paint("#d3213a" if side > 0 else "#2467d6", 0.5), at=(0, 0.03 - side * 0.007, radius * 0.72), tint=0.5)
    face = [(0.0, 0.026), (radius * 0.84, 0.026), (radius * 0.88, 0.036), (radius * 0.96, 0.036), (radius, 0.024), (radius, -0.024), (radius * 0.96, -0.036), (0.0, -0.036)]
    own.add(kit.lathe(face, kit.pick(72, 44, 20), sharp=50), shine, turn=(90, 0, 0), tint=0.6)
    own.add(star(kit, radius * 0.62, 0.034), shine, at=(0, -0.026, 0), tint=0.75)


def build(kit):
    plinth(kit, "leaf")
    group, shine = everything(kit), gold()
    dish(kit, group, 0.4, glaze(), shine, TOP - 0.004)
    z = TOP + 0.03
    radius = 0.155
    # Two halves lean outwards at the front, and three lie round the back.
    for x, y, lean, turn in ((-0.19, -0.19, 34, -28), (0.19, -0.19, 34, 28), (-0.25, 0.12, 24, -100), (0.25, 0.12, 24, 100), (0.0, 0.25, 26, 180)):
        half_orange(kit, group, place((x, y, z + radius * 0.93), z=turn) @ place(x=lean), radius)
    medal(kit, group, place((0, 0.015, z + 0.36), x=-7), 0.205)
    # The medal stands on a whole orange with two leaves.
    group.add(kit.ball((0.25, 0.25, 0.24), kit.pick(40, 24, 12)), paint("#ff8a1c", 0.38, edges=0.0), at=(0, 0.02, z + 0.09), tint=0.55)
    data, veins = leaf(kit, 0.2, 0.09)
    for turn in (-52, 232):
        group.add(data.copy(), leaf_skin(), at=(0, -0.02, z + 0.2), turn=(0, 8, turn), mask=veins, tint=0.5)
