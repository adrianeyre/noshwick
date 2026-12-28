"""A climbing frame: a roofed tower with monkey bars, a rope net to climb and a wall of bright holds."""

import math

from mathutils import Matrix

from kit import metal, paint, plain, wood
from school import bar, base_plate, bolt, canvas

LEFT, RIGHT, FAR = -1.92, -0.5, 1.98
DEEP, FLOOR = 0.7, 1.5


def build(kit):
    red, blue, yellow, green = paint("barn red", 0.32), paint("sky", 0.32), paint("sunshine", 0.3), paint("leaf", 0.32)
    oak, steel = wood("oak"), metal("steel", 0.28)
    # The tower: four thick posts, a deck of planks and a roof.
    for x in (LEFT, RIGHT):
        for y in (-DEEP, DEEP):
            kit.add(kit.box((0.15, 0.15, 2.86), 0.035, 3), wood("dark oak"), at=(x, y, 1.45), tint=0.5)
            base_plate(kit, x, y, 0.17)
    for i in range(6):
        kit.add(kit.box((1.6, 0.235, 0.075), 0.02, 2), oak, at=((LEFT + RIGHT) / 2, -0.62 + 0.248 * i, FLOOR - 0.03), tint=0.35 + 0.08 * (i * 3 % 5))
    for y in (-0.6, 0.6):
        kit.add(kit.box((1.5, 0.09, 0.16), 0.02, 2), oak, at=((LEFT + RIGHT) / 2, y, FLOOR - 0.15), tint=0.4)
    middle = (LEFT + RIGHT) / 2
    # Four sloping sides of a roof, each with two bands of colour.
    eaves, top, reach = 2.84, 3.74, 1.0
    slope, long = math.atan2(top - eaves, reach), math.hypot(top - eaves, reach)
    for i in range(4):
        side = Matrix.Translation((middle, 0, 0)) @ Matrix.Rotation(math.pi / 2 * i, 4, "Z") @ Matrix.Translation((0, -reach, eaves)) @ Matrix.Rotation(slope, 4, "X")
        flat = side @ Matrix.Rotation(-math.pi / 2, 4, "X")
        for low, high, look in ((0.0, 0.42, red), (0.42, 0.97, blue if i % 2 else yellow)):
            wide = lambda share: reach * (1 - share) + 0.012
            outline = [(-wide(low), low * long), (wide(low), low * long), (wide(high), high * long), (-wide(high), high * long)]
            kit.add(kit.plate(outline, 0.06, 0.02, 2), look, matrix=flat, tint=0.55)
    kit.add(kit.ball((0.24, 0.24, 0.24), 28), yellow, at=(middle, 0, top), tint=0.6)
    # Rails round the deck, with a panel of noughts and crosses on the far side.
    for y in (-DEEP, DEEP):
        bar(kit, [(LEFT, y, 2.36), (RIGHT, y, 2.36)], 0.036, red, segments=18)
    for y in (-0.42, -0.14, 0.14, 0.42):
        bar(kit, [(LEFT, y, FLOOR), (LEFT, y, 2.3)], 0.026, steel)
    bar(kit, [(LEFT, -DEEP, 2.32), (LEFT, DEEP, 2.32)], 0.036, red, segments=18)
    # Below the deck: nine drums that turn, for noughts and crosses.
    for z in (0.42, 0.72, 1.02):
        bar(kit, [(LEFT, -DEEP, z), (LEFT, DEEP, z)], 0.02, steel)
        for i, y in enumerate((-0.38, 0.0, 0.38)):
            colour = ("sunshine", "sky", "leaf")[(i + round(z / 0.3)) % 3]
            kit.add(kit.rod(0.13, 0.27, 24, 0.025), paint(colour, 0.35), at=(LEFT, y, z), turn=(90, 0, 0), tint=0.6)
    # Monkey bars.
    high = 2.42
    for y in (-0.42, 0.42):
        bar(kit, [(RIGHT, y, high), (FAR, y, high)], 0.05, blue, segments=20)
        bar(kit, [(FAR, y, high), (FAR + 0.12, y * 1.5, 0.02)], 0.055, blue, segments=20)
        kit.add(kit.ball((0.14,) * 3, 18), yellow, at=(FAR, y, high), tint=0.6)
        base_plate(kit, FAR + 0.12, y * 1.5, 0.13)
    for i in range(8):
        x = RIGHT + 0.3 + i * 0.275
        bar(kit, [(x, -0.42, high), (x, 0.42, high)], 0.03, yellow if i % 2 else red, segments=14)
    for z in (0.5, 0.95, 1.4, 1.85):
        share = 1 - z / high
        bar(kit, [(FAR + 0.12 * share, -0.42 * (1 + 0.5 * share), z), (FAR + 0.12 * share, 0.42 * (1 + 0.5 * share), z)], 0.032, yellow, segments=14)
    # Two rings and a knotted rope hang from the bars.
    for x, y in ((0.35, -0.2), (0.35, 0.2)):
        bar(kit, [(x, y, high), (x, y, 1.92)], 0.014, steel, segments=8)
        kit.add(kit.ring(0.11, 0.022, 28, 10), red, at=(x, y, 1.81), turn=(90, 0, 0), tint=0.6)
    rope = canvas("straw", 0.9)
    bar(kit, [(1.35, 0, high), (1.36, 0.01, 1.4), (1.33, -0.01, 0.45)], 0.026, rope, along=8, segments=10)
    for z in (0.5, 0.95, 1.4, 1.85) if kit.detail != "low" else ():
        kit.add(kit.ball((0.12, 0.12, 0.13), 16), rope, at=(1.345, 0, z), tint=0.6)
    # A net to climb up at the front.
    def net(x, share):
        return (x, -DEEP - 1.24 * share, FLOOR - 0.02 - (FLOOR - 0.1) * share)

    for x in (LEFT + 0.12, RIGHT - 0.12):
        bar(kit, [net(x, 0), net(x, 1)], 0.05, green, segments=18)
    bar(kit, [net(LEFT, 1), net(RIGHT, 1)], 0.055, green, segments=18)
    columns, rows = 5, 6
    for i in range(1, columns):
        x = LEFT + 0.12 + (RIGHT - LEFT - 0.24) * i / columns
        bar(kit, [net(x, 0), net(x, 1)], 0.022, rope, segments=8)
    for j in range(rows):
        share = (j + 0.4) / rows
        bar(kit, [net(LEFT + 0.12, share), net(RIGHT - 0.12, share)], 0.022, rope, segments=8)
        if kit.detail == "high":
            for i in range(1, columns):
                kit.add(kit.ball((0.075,) * 3, 10), rope, at=net(LEFT + 0.12 + (RIGHT - LEFT - 0.24) * i / columns, share), tint=0.7, density=0.7)
    # A climbing wall at the back.
    lean = math.atan2(1.24, FLOOR)
    wall = Matrix.Translation((middle, DEEP + 0.66, FLOOR / 2)) @ Matrix.Rotation(lean, 4, "X")
    tall = math.hypot(1.24, FLOOR)
    kit.add(kit.box((1.42, 0.07, tall), 0.022, 3), paint("cream", 0.42), matrix=wall, tint=0.6)
    for side in (-1, 1):
        kit.add(kit.box((0.09, 0.12, tall + 0.03), 0.025, 2), green, matrix=wall @ Matrix.Translation((side * 0.7, 0, 0)), tint=0.55)
    holds = [(-0.45, -0.7), (0.1, -0.74), (0.48, -0.5), (-0.2, -0.36), (-0.5, -0.12), (0.22, -0.1), (0.5, 0.14), (-0.1, 0.22), (-0.44, 0.42), (0.3, 0.48), (0.02, 0.72), (0.5, 0.76), (-0.46, 0.78)]
    for i, (x, z) in enumerate(holds):
        look = (red, blue, yellow, green)[i % 4]
        size = (0.19, 0.13, 0.13) if i % 3 else (0.14, 0.14, 0.17)
        kit.add(kit.ball(size, 16), look, matrix=wall @ Matrix.Translation((x, 0.055, z)) @ Matrix.Rotation(i * 0.8, 4, "Y"), tint=0.55)
    bolt(kit, [Matrix.Translation((x, side * (DEEP + 0.075), z)) @ Matrix.Rotation(side * -math.pi / 2, 4, "X") for x in (LEFT, RIGHT) for side in (-1, 1) for z in (FLOOR - 0.03, 2.36)], 0.032)
    for x in (LEFT, RIGHT):
        kit.add(kit.box((0.16, 0.16, 0.05), 0.015, 1), plain("charcoal", 0.7), at=(x, -DEEP, 0.06), density=0.4)
