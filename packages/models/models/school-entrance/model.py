"""The School's main entrance: a red brick front with a clock tower, a bell on top and wide doors that stand open."""

import math

from mathutils import Matrix

from city import brick, glass, spread, stone, window
from city_buildings import door, facing, flat_roof, flower_box
from kit import material, metal, paint, plain, wood
from school import bar, book, lettering

WIDE, DEEP, TALL = 7.2, 3.2, 3.5
# The open doorway, which is wide enough for a crowd.
DOOR, HIGH = 2.6, 2.3


def clock(kit, matrix, radius):
    """A clock that says five to nine. It faces -y."""
    lie = matrix @ Matrix.Rotation(math.pi / 2, 4, "X")
    kit.add(kit.lathe([(0.0, 0.03), (radius * 0.9, 0.03), (radius * 0.92, 0.09), (radius, 0.1), (radius * 1.06, 0.06), (radius * 1.08, -0.05), (0.0, -0.05)], 48, sharp=50), paint("cream", 0.35), matrix=lie, tint=0.75)
    dark = plain("charcoal", 0.5)
    for i in range(12):
        long = 0.2 if i % 3 == 0 else 0.11
        turn = lie @ Matrix.Rotation(math.pi / 6 * i, 4, "Z")
        if kit.detail == "low" and i % 3:
            continue
        kit.add(kit.box((radius * 0.07, radius * long, 0.02), 0.005, 1), dark, matrix=turn @ Matrix.Translation((0, radius * (0.84 - long / 2), 0.036)), density=0.7)
    for angle, long, wide in ((-262, 0.5, 0.1), (30, 0.72, 0.07)):
        turn = lie @ Matrix.Rotation(math.radians(angle), 4, "Z")
        kit.add(kit.box((radius * wide, radius * long, 0.022), 0.007, 1), dark, matrix=turn @ Matrix.Translation((0, radius * long * 0.42, 0.056)), tint=0.4)
    kit.add(kit.rod(radius * 0.08, 0.05, 16, 0.01), paint("barn red", 0.3), matrix=lie @ Matrix.Translation((0, 0, 0.06)))


def build(kit):
    red, cream, trim = brick("#c25a42"), stone("#eadfc8"), paint("cream", 0.36, edges=0.5)
    front, back = -DEEP / 2 + 0.2, DEEP / 2 + 0.2
    middle = (front + back) / 2
    kit.add(kit.box((WIDE + 0.3, DEEP + 0.5, 0.1), 0.03, 2), stone("#cfc3ae"), at=(0, 0.0, 0.05), tint=0.5)
    # Walls to the sides of the doorway, and over it.
    side = (WIDE - DOOR) / 2
    for x in (-1, 1):
        kit.add(kit.box((side, DEEP, TALL), 0.02, 1), red, at=(x * (DOOR + side) / 2, middle, TALL / 2 + 0.05), tint=0.5)
        for z, high in ((0.3, 0.42), (TALL - 0.24, 0.13)):
            kit.add(kit.box((side + 0.08, DEEP + 0.08, high), 0.025, 2), cream, at=(x * ((DOOR + side) / 2), middle, z), tint=0.55)
    kit.add(kit.box((DOOR + 0.1, DEEP - 0.02, TALL - HIGH), 0.01, 1), red, at=(0, middle, (TALL + HIGH) / 2 + 0.05), tint=0.5)
    flat_roof(kit, WIDE + 0.02, DEEP + 0.02, TALL + 0.05, red, high=0.32)
    for part in (*kit.masters[-9:],):
        part.matrix_world = Matrix.Translation((0, middle, 0)) @ part.matrix_world
    # The back is closed, with a plain door in it.
    kit.add(kit.box((DOOR + 0.1, 0.4, HIGH + 0.1), 0.01, 1), red, at=(0, back - 0.21, HIGH / 2 + 0.05), tint=0.5)
    kit.add(kit.box((DOOR + 0.06, 0.12, 0.42), 0.025, 2), cream, at=(0, back - 0.018, 0.3), tint=0.55)
    door(kit, (0, back + 0.02, 0.1), 180, 1.0, 1.9, "#31588f")
    # Inside is a dim hall with a checked floor, a notice board and a lamp.
    hall, floor = plain("#5d4a45", 0.9), plain("#a98c6c", 0.6)
    kit.add(kit.box((DOOR, 0.06, HIGH), 0.004, 1), hall, at=(0, back - 0.5, HIGH / 2 + 0.1), tint=0.3, density=0.7)
    for x in (-1, 1):
        kit.add(kit.box((0.05, DEEP - 0.5, HIGH), 0.004, 1), hall, at=(x * (DOOR / 2 - 0.01), middle - 0.2, HIGH / 2 + 0.1), tint=0.35, density=0.7)
    kit.add(kit.box((DOOR, DEEP - 0.3, 0.05), 0.004, 1), hall, at=(0, middle - 0.1, HIGH + 0.06), tint=0.2, density=0.4)
    kit.add(kit.box((DOOR, DEEP - 0.3, 0.05), 0.004, 1), floor, at=(0, middle - 0.1, 0.1), tint=0.5, density=0.7)
    kit.add(kit.box((1.1, 0.05, 0.7), 0.02, 2), plain("oak", 0.8), at=(0, back - 0.56, 1.35), tint=0.5)
    if kit.detail != "low":
        for i, colour in enumerate(("cream", "sunshine", "sky", "blossom", "leaf")):
            kit.add(kit.box((0.2, 0.02, 0.24), 0.005, 1), plain(colour, 0.8), at=(-0.4 + i * 0.2, back - 0.6, 1.35 + 0.08 * (-1) ** i), turn=(0, 5 * (-1) ** i, 0), tint=0.6)
    # A stone porch: two pillars, a lintel with the School's name and steps.
    for x in (-1, 1):
        kit.add(kit.box((0.34, 0.42, HIGH + 0.06), 0.03, 2), cream, at=(x * (DOOR / 2 + 0.17), front - 0.06, HIGH / 2 + 0.08), tint=0.6)
        kit.add(kit.box((0.44, 0.52, 0.16), 0.04, 2), cream, at=(x * (DOOR / 2 + 0.17), front - 0.06, HIGH + 0.12), tint=0.65)
        kit.add(kit.box((0.44, 0.52, 0.22), 0.04, 2), cream, at=(x * (DOOR / 2 + 0.17), front - 0.06, 0.2), tint=0.5)
    kit.add(kit.box((DOOR + 1.0, 0.5, 0.58), 0.05, 3), cream, at=(0, front - 0.06, HIGH + 0.48), tint=0.65)
    lettering(kit, "SCHOOL", Matrix.Translation((0, front - 0.325, HIGH + 0.48)), 0.38, paint("#31588f", 0.35), 0.21, 0.05)
    # Both doors stand open against the pillars.
    for x in (-1, 1):
        base = Matrix.Translation((x * (DOOR / 2 - 0.05), front + 0.18, 0.12)) @ Matrix.Rotation(math.radians(-x * 82), 4, "Z") @ Matrix.Translation((-x * 0.52, 0, 0))
        kit.add(kit.box((1.04, 0.08, HIGH - 0.1), 0.02, 2), paint("#31588f", 0.32), matrix=base @ Matrix.Translation((0, 0, HIGH / 2 - 0.05)), tint=0.55)
        for way in (-1, 1):
            for z, high in ((1.5, 0.86), (0.52, 0.6)):
                look = glass() if z > 1 else paint("#3f6cab", 0.32)
                kit.add(kit.box((0.76, 0.03, high), 0.03, 2), look, matrix=base @ Matrix.Translation((0, way * 0.04, z)), tint=0.6)
        bar(kit, [(-x * 0.38, -0.1, 0.86), (-x * 0.38, -0.1, 1.22)], 0.025, metal("sunshine", 0.25), matrix=base, segments=10)

    # The clock tower rises over the doors.
    wide, foot, top = 2.3, TALL + 0.1, 5.3
    kit.add(kit.box((wide, 2.0, top - foot), 0.02, 1), red, at=(0, front + 1.02, (top + foot) / 2), tint=0.5)
    for z, more in ((foot + 0.36, 0.1), (top, 0.26)):
        kit.add(kit.box((wide + more, 2.0 + more, 0.15), 0.035, 2), cream, at=(0, front + 1.02, z), tint=0.6)
    tower = Matrix.Translation((0, front + 1.02, 0))
    clock(kit, tower @ Matrix.Translation((0, -1.02, 4.62)), 0.52)
    clock(kit, tower @ Matrix.Rotation(math.pi / 2, 4, "Z") @ Matrix.Translation((0, -wide / 2 - 0.02, 4.62)), 0.46)
    clock(kit, tower @ Matrix.Rotation(-math.pi / 2, 4, "Z") @ Matrix.Translation((0, -wide / 2 - 0.02, 4.62)), 0.46)
    # A bell hangs in an open turret with a green roof.
    for x in (-0.55, 0.55):
        for y in (-0.55, 0.55):
            kit.add(kit.box((0.16, 0.16, 0.96), 0.025, 2), trim, matrix=tower @ Matrix.Translation((x, y, top + 0.52)), tint=0.6)
    kit.add(kit.box((1.5, 1.5, 0.12), 0.03, 2), trim, matrix=tower @ Matrix.Translation((0, 0, top + 0.12)), tint=0.55)
    kit.add(kit.box((1.44, 1.44, 0.12), 0.03, 2), trim, matrix=tower @ Matrix.Translation((0, 0, top + 1.02)), tint=0.65)
    roof = kit.lathe([(1.16, 0.0), (1.1, 0.06), (0.62, 0.46), (0.26, 0.78), (0.0, 0.98)], 48 if kit.detail != "low" else 48, sharp=35)
    kit.add(roof, plain("#4f8d78", 0.6, 14.0, 0.006), matrix=tower @ Matrix.Translation((0, 0, top + 1.06)), tint=0.5)
    kit.add(kit.ball((0.2, 0.2, 0.2), 20), metal("sunshine", 0.2), matrix=tower @ Matrix.Translation((0, 0, top + 2.05)), tint=0.6)
    gold = metal("#e8a92c", 0.25)
    profile = [(0.0, 0.52), (0.13, 0.5), (0.19, 0.42), (0.22, 0.26), (0.27, 0.12), (0.37, 0.0), (0.38, -0.03), (0.33, -0.03), (0.24, 0.1), (0.0, 0.2)]
    kit.add(kit.lathe(profile, 44, sharp=50), gold, matrix=tower @ Matrix.Translation((0, 0, top + 0.36)), tint=0.6)
    kit.add(kit.ball((0.15, 0.15, 0.17), 18), metal("steel", 0.3), matrix=tower @ Matrix.Translation((0, 0, top + 0.34)), tint=0.5)
    kit.add(kit.rod(0.035, 1.1, 14, 0.008), metal("steel", 0.35), matrix=tower @ Matrix.Translation((0, 0, top + 0.9)) @ Matrix.Rotation(math.pi / 2, 4, "Y"))

    # Tall windows on both sides of the doors, round the sides and at the back.
    base = Matrix.Translation((0, middle, 0))
    tall = window(kit, 1.24, 1.6, bars=(2, 3), lintel="#eadfc8")
    places = [facing(0, x, 1.85, -front) for x in (-2.55, 2.55)] + [facing(180, x, 1.85, back) for x in (-2.55, 2.55)]
    places += [base @ facing(turn, 0, 1.85, WIDE / 2) for turn in (90, 270)]
    spread(kit, tall, places)
    if kit.detail != "low":
        flower_box(kit, 1.2, [facing(0, x, 0.92, -front + 0.08) for x in (-2.55, 2.55)], ("sunshine", "barn red", "cream"))
    # A noticeboard with stars by the door, and a flag.
    bar(kit, [(-3.1, front + 0.5, TALL + 0.2), (-3.1, front + 0.5, 5.9)], 0.045, metal("steel", 0.3), segments=14)
    kit.add(kit.ball((0.14,) * 3, 16), metal("sunshine", 0.25), at=(-3.1, front + 0.5, 5.94))
    steps, vertices, faces = kit.pick(16, 8, 5), [], []
    for i in range(steps + 1):
        x = 1.15 * i / steps
        for z in (5.12, 5.8):
            for y in (-0.012, 0.012):
                vertices.append((-3.06 + x, front + 0.5 + 0.09 * math.sin(x * 5.6) * min(1, x * 3) + y, z - 0.06 * x))
    for i in range(steps):
        a, b = i * 4, i * 4 + 4
        faces += [(a, b, b + 2, a + 2), (a + 1, a + 3, b + 3, b + 1), (a, a + 1, b + 1, b), (a + 2, b + 2, b + 3, a + 3)]
    faces += [(0, 2, 3, 1), (steps * 4, steps * 4 + 1, steps * 4 + 3, steps * 4 + 2)]
    kit.add(kit.triangulated(kit.mesh(vertices, faces)), plain("#31588f", 0.75, 40.0), tint=0.55)
