"""A white greenhouse on a brick base. Its door is open, and shows tomatoes and potted plants."""

import math
import random

from mathutils import Matrix, Vector

from city import brick, glass
from garden import ball_places, clay_pot, leaf, leaf_skin, thatch, undergrowth
from kit import metal, paint, plain, wood
from shop import put, spot, stock

HALF, DEEP, BASE, EAVES, RIDGE = 1.78, 2.2, 0.72, 2.55, 3.85
DOOR = 0.56


def tomato(kit, base):
    """A plant on a cane, with red tomatoes."""
    clay_pot(kit, base, 0.2, 0.32, segments=24)
    put(kit, base, kit.rod(0.02, 1.7, 8, 0.004), wood("#d9b06a"), (0, 0, 1.05))
    for i in range(kit.pick(22, 16, 9)):
        data, mask = leaf(kit, 0.4, 0.4, 0.2)
        share = i / 22 if kit.detail == "high" else i / kit.pick(22, 16, 9)
        kit.add(data, leaf_skin("#3f8437", "#69aa40"), mask=mask, matrix=base @ spot((0, 0, 0.4 + 1.4 * share), (0, 10, i * 137), 0.36 - 0.1 * share), tint=0.4 + 0.01 * i, shelter=0.3)
    for i in range(kit.pick(9, 7, 2)):
        a = i * 2.4 + 0.6
        put(kit, base, kit.ball((0.12, 0.12, 0.11), 14), paint("barn red" if i % 4 else "sunshine", 0.25, edges=0), (0.17 * math.cos(a), 0.17 * math.sin(a), 0.5 + kit.pick(0.13, 0.17, 0.5) * i), tint=0.6)


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(4)
    walls, white, pane = brick("#cf7a58", "#ecd9bb", 0.4, 0.15), wood("cream", painted=True), glass("#7db3bd", "#cfeaea")
    # The brick base, open at the door.
    for x in (-1, 1):
        kit.add(kit.box((0.2, 2 * DEEP + 0.2, BASE), 0.02, 2), walls, at=(x * HALF, 0, BASE / 2), tint=0.5)
        kit.add(kit.box((HALF - DOOR - 0.1, 0.2, BASE), 0.02, 2), walls, at=(x * (HALF + DOOR - 0.1) / 2, -DEEP, BASE / 2), tint=0.5)
        kit.add(kit.box((0.28, 2 * DEEP + 0.3, 0.09), 0.02, 2), white, at=(x * HALF, 0, BASE + 0.03))
        kit.add(kit.box((HALF - DOOR + 0.1, 0.28, 0.09), 0.02, 2), white, at=(x * (HALF + DOOR) / 2, -DEEP, BASE + 0.031))
    kit.add(kit.box((2 * HALF - 0.2, 0.2, BASE), 0.02, 2), walls, at=(0, DEEP, BASE / 2), tint=0.5)
    kit.add(kit.box((2 * HALF + 0.1, 0.28, 0.09), 0.02, 2), white, at=(0, DEEP, BASE + 0.031))
    kit.add(kit.box((2 * HALF - 0.1, 2 * DEEP - 0.1, 0.06), 0.01, 1), plain("#c9b08c", 0.9), at=(0, 0, 0.03), density=0.4)
    # Side windows.
    high = EAVES - BASE
    for x in (-1, 1):
        kit.add(kit.box((0.03, 2 * DEEP - 0.06, high), 0.004, 1), pane, at=(x * HALF, 0, BASE + high / 2), tint=0.6, density=0.6)
        for i in range(6):
            kit.add(kit.box((0.11 if i in (0, 5) else 0.08, 0.11 if i in (0, 5) else 0.07, high), 0.016, 2), white, at=(x * HALF, -DEEP + 2 * DEEP * i / 5, BASE + high / 2))
        kit.add(kit.box((0.14, 2 * DEEP + 0.16, 0.12), 0.024), white, at=(x * HALF, 0, EAVES))
        kit.add(kit.box((0.06, 2 * DEEP, 0.05), 0.012, 1), white, at=(x * HALF, 0, BASE + high * 0.62))
    # The gables: glass with bars that follow the roof.
    pitch = math.atan2(RIDGE - EAVES, HALF)
    top = lambda x: RIDGE - (RIDGE - EAVES) * abs(x) / HALF
    for y in (-DEEP, DEEP):
        front = y < 0
        if front:
            for x in (-1, 1):
                outline = [(x * DOOR, BASE), (x * HALF, BASE), (x * HALF, EAVES), (x * DOOR, top(DOOR))]
                kit.add(kit.plate(outline, 0.03, 0.004, 1), pane, at=(0, y, 0), tint=0.6, density=0.6)
            kit.add(kit.plate([(-DOOR, 2.5), (DOOR, 2.5), (DOOR, top(DOOR)), (0, RIDGE), (-DOOR, top(DOOR))], 0.03, 0.004, 1), pane, at=(0, y, 0), tint=0.6, density=0.6)
            kit.add(kit.box((2 * DOOR + 0.1, 0.12, 0.12), 0.022), white, at=(0, y, 2.48))
        else:
            kit.add(kit.plate([(-HALF, BASE), (HALF, BASE), (HALF, EAVES), (0, RIDGE), (-HALF, EAVES)], 0.03, 0.004, 1), pane, at=(0, y, 0), tint=0.6, density=0.6)
        for x in (-HALF, -1.17, -DOOR, 0, DOOR, 1.17, HALF):
            foot = 2.5 if front and x == 0 else 0.03 if front and abs(x) == DOOR else BASE
            tall = top(x) - foot
            kit.add(kit.box((0.09 if abs(x) == DOOR else 0.07, 0.1, tall), 0.016, 2), white, at=(x, y, foot + tall / 2))
        kit.add(kit.box((2 * HALF, 0.07, 0.07), 0.014, 1), white, at=(0, y, EAVES))
        for x in (-1, 1):
            long = math.hypot(HALF, RIDGE - EAVES) + 0.16
            kit.add(kit.box((long, 0.13, 0.13), 0.024), white, at=(x * HALF / 2 * 1.03, y * 1.02, (EAVES + RIDGE) / 2 - 0.02), turn=(0, x * math.degrees(pitch), 0))
    # The roof, with a window propped open on each side.
    long = math.hypot(HALF, RIDGE - EAVES) + 0.1
    for x in (-1, 1):
        slope = Matrix.Translation((0, 0, RIDGE)) @ (Matrix.Identity(4) if x > 0 else Matrix.Rotation(math.pi, 4, "Z")) @ Matrix.Rotation(pitch, 4, "Y")
        kit.add(kit.box((long, 2 * DEEP + 0.04, 0.03), 0.004, 1), pane, matrix=slope @ Matrix.Translation((long / 2, 0, 0.0)), tint=0.65, density=0.6)
        for i in range(6):
            kit.add(kit.box((long, 0.075, 0.09), 0.016, 2), white, matrix=slope @ Matrix.Translation((long / 2, -DEEP + 2 * DEEP * i / 5, 0.015)))
        kit.add(kit.box((0.06, 2 * DEEP, 0.07), 0.012, 1), white, matrix=slope @ Matrix.Translation((long * 0.55, 0, 0.012)))
        vent = slope @ Matrix.Translation((0.12, x * 0.44 * 2, 0.07)) @ Matrix.Rotation(math.radians(-24), 4, "Y")
        kit.add(kit.box((0.86, 0.8, 0.025), 0.004, 1), pane, matrix=vent @ Matrix.Translation((0.46, 0, 0)), tint=0.7, density=0.6)
        for y in (-0.42, 0.42):
            kit.add(kit.box((0.95, 0.075, 0.06), 0.014, 2), white, matrix=vent @ Matrix.Translation((0.46, y, 0)))
        for k in (0.03, 0.9):
            kit.add(kit.box((0.075, 0.8, 0.055), 0.014, 2), white, matrix=vent @ Matrix.Translation((k, 0, 0)))
    kit.add(kit.box((0.2, 2 * DEEP + 0.24, 0.13), 0.04, 3), white, at=(0, 0, RIDGE + 0.05))
    for y in (-1, 1):
        kit.add(kit.lathe([(0.0, 0.0), (0.06, 0.0), (0.045, 0.06), (0.09, 0.13), (0.06, 0.2), (0.0, 0.29)], 18, sharp=60), white, at=(0, y * (DEEP + 0.05), RIDGE + 0.1), tint=0.6)
    # The door stands open against the front.
    door = spot((-DOOR - 0.02, -DEEP - 0.07, 0.05), (0, 0, 188))
    put(kit, door, kit.box((0.98, 0.03, 1.5), 0.004, 1), pane, (0.54, 0, 1.55), tint=0.6, density=0.6)
    put(kit, door, kit.box((0.98, 0.05, 0.72), 0.012, 1), paint("duck egg", 0.4), (0.54, 0, 0.42))
    for x in (0.045, 1.035):
        put(kit, door, kit.box((0.1, 0.075, 2.36), 0.018, 2), white, (x, 0, 1.18))
    for z in (0.06, 0.82, 1.56, 2.31):
        put(kit, door, kit.box((0.98, 0.07, 0.1), 0.018, 2), white, (0.54, 0, z))
    put(kit, door, kit.rod(0.035, 0.14, 14, 0.01), metal("#dba63f", 0.3, 0.7), (0.99, 0.08, 1.1))
    # What grows inside, and beside the door.
    stock(kit, lambda base: tomato(kit, base), [spot((x, y, 0.06), (0, 0, y * 90), 1.1) for x, y in ((-0.36, -1.75), (0.4, -1.55), (-0.3, -0.9), (0.42, -0.7))])
    for x, y in ((1.15, -2.32),):
        clay_pot(kit, spot((x, y + 0.02, 0)), 0.2, 0.32, segments=28)
        centre = Vector((x, y + 0.02, 0.5))
        kit.add(kit.ball((0.4, 0.34, 0.4), 18), undergrowth(), at=centre, density=0.3, shelter=0)
        thatch(kit, shuffle, ball_places(centre, (0.23, 0.2, 0.23), kit.pick(110, 60, 30), 3), kit.pick(0.14, 0.18, 0.23), lift=0.4)
