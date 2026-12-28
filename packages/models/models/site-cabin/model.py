"""The site office: a ribbed blue cabin with wide windows, a yellow door, steps and a sign with a hard hat."""

import math

from mathutils import Matrix

from building_site import flag_board, iron
from city import dome, glass, spread, window
from city_buildings import cooler, door, facing
from kit import metal, paint, plain, wood
from shop import put, spot

WIDE, DEEP = 5.1, 2.2
BACK = 0.2
FOOT, TOP = 0.36, 2.72


def build(kit):
    blue, cream, dark = paint("#5a93b8", 0.42, edges=0.5), paint("cream", 0.36, edges=0.45), plain("charcoal", 0.7)
    front, back = BACK - DEEP / 2, BACK + DEEP / 2
    # Blocks to stand on, and a frame with pockets for a forklift.
    for x in (-2.2, 0, 2.2):
        for y in (front + 0.3, back - 0.3):
            kit.add(kit.box((0.42, 0.42, 0.22), 0.025, 2), plain("#b9b2a6", 0.9), at=(x, y, 0.11), tint=0.5)
    kit.add(kit.box((WIDE + 0.12, DEEP + 0.12, 0.2), 0.04, 3), cream, at=(0, BACK, FOOT - 0.04), tint=0.5)
    for x in (-0.8, 0.8):
        kit.add(kit.box((0.42, DEEP + 0.14, 0.1), 0.012, 1), dark, at=(x, BACK, FOOT - 0.04), tint=0.4)
    kit.add(kit.box((WIDE, DEEP, TOP - FOOT), 0.02, 1), blue, at=(0, BACK, (TOP + FOOT) / 2), tint=0.45, density=0.8)
    # Pressed ribs, which leave room for the windows and the door.
    step = kit.pick(0.17, 0.17, 0.34)
    rib = kit.box((step * 0.55, 0.05, TOP - FOOT - 0.12), 0.018, 2)
    middle = (TOP + FOOT) / 2
    taken = [(-2.0, -0.32), (0.86, 2.0)]
    count = int(WIDE / step)
    ribs = []
    for i in range(count):
        x = -WIDE / 2 + step * (i + 0.5)
        if not any(low - 0.09 < x < high + 0.09 for low, high in taken):
            ribs.append(facing(0, x, middle, -front))
        if not -0.95 < x < 0.95:
            ribs.append(facing(180, x, middle, back))
    side = int(DEEP / step)
    for i in range(side):
        y = -DEEP / 2 + step * (i + 0.5)
        ribs += [Matrix.Translation((0, BACK, 0)) @ facing(90, y, middle, WIDE / 2), Matrix.Translation((0, BACK, 0)) @ facing(270, y, middle, WIDE / 2)]
    first = kit.add(rib, blue, matrix=ribs[0], tint=0.6)
    undo = ribs[0].inverted()
    kit.repeat(first, [each @ undo for each in ribs[1:]])
    for x in (-1, 1):
        for y in (front, back):
            kit.add(kit.box((0.17, 0.17, TOP - FOOT + 0.06), 0.035, 3), cream, at=(x * WIDE / 2, y, middle), tint=0.6)
    # The roof: a pale lid with a rim, a cooler and a pipe.
    kit.add(kit.box((WIDE + 0.24, DEEP + 0.24, 0.18), 0.05, 4), cream, at=(0, BACK, TOP + 0.05), tint=0.55)
    kit.add(kit.box((WIDE - 0.1, DEEP - 0.1, 0.06), 0.02, 2), plain("#8fa3ae", 0.85), at=(0, BACK, TOP + 0.13), tint=0.5)
    cooler(kit, (1.5, BACK + 0.2, TOP + 0.12), 0.5, 0)
    # Windows with wire guards.
    glazed = window(kit, 1.56, 0.98, bars=(3, 1), frame="cream")
    spread(kit, glazed, [facing(0, -1.16, 1.78, -front + 0.03), facing(180, 0, 1.78, back + 0.03)])
    door(kit, (1.42, front - 0.04, FOOT + 0.08), 0, 0.9, 1.84, "sunshine")
    # Steps with a rail.
    deck = wood("oak")
    for i, (z, y) in enumerate(((0.3, -0.24), (0.14, -0.46))):
        kit.add(kit.box((1.16, 0.3, 0.08), 0.018, 2), deck, at=(1.42, front + y, z), tint=0.45 + 0.1 * i)
        for x in (0.95, 1.89):
            kit.add(kit.box((0.09, 0.26, z), 0.014, 1), iron(), at=(x, front + y, z / 2), tint=0.5)
    for x in (0.88, 1.96):
        kit.add(kit.tube([(x, front - 0.06, 1.3), (x, front - 0.3, 1.28), (x, front - 0.46, 1.1), (x, front - 0.5, 0.06)], [0.026, 0.026], segments=10, along=18), paint("sunshine", 0.35), tint=0.5)
    # The sign: a hard hat on a sky blue board, and a board of notices beside the door.
    sign = Matrix.Translation((0.3, front - 0.07, 2.02))
    put(kit, sign, kit.rod(0.34, 0.05, 44, 0.014), cream, turn=(90, 0, 0), tint=0.6)
    put(kit, sign, kit.rod(0.295, 0.066, 40, 0.012), paint("sky", 0.35), turn=(90, 0, 0), tint=0.5)
    count = kit.pick(16, 9, 6)
    hat = [(0.17 * math.cos(math.pi * i / count), 0.18 * math.sin(math.pi * i / count) - 0.03) for i in range(count + 1)]
    put(kit, sign, kit.plate(hat, 0.1, 0.02, 2), paint("sunshine", 0.3), tint=0.6)
    put(kit, sign, kit.box((0.46, 0.11, 0.055), 0.024, 3), paint("sunshine", 0.3), (0, 0, -0.05), tint=0.6)
    put(kit, sign, kit.box((0.05, 0.12, 0.17), 0.02, 2), paint("sunshine", 0.3), (0, 0, 0.09), tint=0.7)
    flag_board(kit, Matrix.Translation((0.3, front - 0.06, 1.26)), 0.62, 0.5, "#e9d3a4", "dark oak")
    if kit.detail != "low":
        for i, (x, z, colour) in enumerate(((-0.14, 0.06, "#fbf6ea"), (0.06, 0.09, "sunshine"), (0.17, -0.07, "blossom"), (-0.07, -0.11, "#fbf6ea"))):
            put(kit, Matrix.Translation((0.3, front - 0.1, 1.26)), kit.box((0.14, 0.014, 0.17), 0.004, 1), plain(colour, 0.8), (x, 0, z), (0, 6 * (-1) ** i, 0), tint=0.6)
