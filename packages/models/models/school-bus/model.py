"""The School's Landmark: a huge yellow school bus with a long bonnet, warning lights, a stop sign and black rails."""

import math

from mathutils import Matrix

from city import arch, body, glass, lamp, stripes, wells, wheels
from kit import metal, paint, plain
from school import bar, bolt, lettering

HALF = 1.4
FRONT, SCREEN, BACK = -3.48, -1.72, 3.46


def sign(kit, matrix, size):
    """An eight-sided red stop sign with a white rim. It faces -y."""
    eight = lambda r: [(r * math.cos(math.pi / 8 + math.pi / 4 * i), r * math.sin(math.pi / 8 + math.pi / 4 * i)) for i in range(8)]
    kit.add(kit.plate(eight(size), 0.05, 0.012, 2), paint("cream", 0.35), matrix=matrix, tint=0.7)
    for side in (-1, 1):
        kit.add(kit.plate(eight(size * 0.88), 0.02, 0.008, 1), paint("#d8321f", 0.3), matrix=matrix @ Matrix.Translation((0, side * 0.026, 0)), tint=0.6)
        face = matrix @ Matrix.Rotation(0 if side < 0 else math.pi, 4, "Z") @ Matrix.Translation((0, -0.04, 0))
        lettering(kit, "STOP", face, size * 0.6, paint("cream", 0.35), 0.21, 0.016)


def build(kit):
    yellow, dark, black = paint("#f8b11c", 0.2, edges=0.45), plain("charcoal", 0.5), paint("#2b2730", 0.35, edges=0.4)
    chrome, cream, red, amber = metal("steel", 0.18), paint("cream", 0.3), paint("#dd3a24", 0.14, edges=0), paint("#ff9d1c", 0.14, edges=0)
    spots = [(1.2, -2.42), (-1.2, -2.42), (1.2, 2.02), (-1.2, 2.02)]
    # The cabin, and a bonnet that is a little narrower and slopes down.
    cabin = [(SCREEN, 0.56), (SCREEN - 0.06, 1.9), (SCREEN + 0.14, 3.42), (SCREEN + 0.34, 3.88), (SCREEN + 0.7, 4.02), (BACK - 0.5, 4.02), (BACK - 0.14, 3.86), (BACK, 3.4), (BACK, 0.56)]
    skin = body(kit, cabin, HALF, yellow, radius=0.17, taper=0.9, waist=2.2, steps=5, cutters=wells(kit, 0.68, spots[2:], 0.34))
    bonnet = [(FRONT, 0.62), (FRONT - 0.03, 1.5), (FRONT + 0.14, 1.82), (FRONT + 0.5, 1.96), (SCREEN + 0.2, 2.14), (SCREEN + 0.2, 0.62)]
    hood = body(kit, bonnet, 1.12, yellow, radius=0.17, taper=0.86, waist=1.2, steps=5, cutters=wells(kit, 0.68, [(math.copysign(1.0, x), y) for x, y in spots[:2]], 0.34))
    kit.add(kit.box((2.3, 6.5, 0.34), 0.05, 2), dark, at=(0, 0, 0.66), density=0.3)
    wheels(kit, 0.6, 0.42, spots, hub="cream", cap="barn red")
    for x, y in spots[2:]:
        arch(kit, math.copysign(HALF - 0.015, x), y, 0.665, 0.07, 0.12)
    # Round front mudguards with a step behind each.
    for side in (-1, 1):
        steps, across = kit.pick(26, 13, 8), kit.pick(8, 4, 3)
        vertices, faces = [], []
        for i in range(steps + 1):
            a = math.radians(-6 + 196 * i / steps)
            for lift in (0.0, 0.05):
                for j in range(across + 1):
                    t = j / across
                    r = 0.72 - 0.1 * max(0.0, t - 0.55) ** 2 / 0.2 + lift
                    vertices.append((side * (0.98 + 0.45 * t), -2.42 - r * math.cos(a), 0.6 + r * math.sin(a)))
        row = 2 * (across + 1)
        ring = [*range(across + 1), *range(row - 1, across, -1)]
        for i in range(steps):
            faces += [(i * row + a, i * row + b, (i + 1) * row + b, (i + 1) * row + a) for a, b in zip(ring, ring[1:] + ring[:1])]
        faces += [tuple(ring), tuple(steps * row + a for a in reversed(ring))]
        guard = kit.triangulated(kit.mesh(vertices, faces))
        guard.set_sharp_from_angle(angle=math.radians(55))
        kit.add(guard, yellow, tint=0.55, grain=1)
        kit.add(kit.box((0.36, 0.62, 0.08), 0.03, 3), black, at=(side * 1.24, -1.5, 0.52), tint=0.5)

    # The roof: ribs, a hatch, clearance lights and a white patch that keeps the bus cool.
    kit.add(kit.box((1.96, 3.9, 0.05), 0.022, 3), cream, at=(0, 0.92, 4.02), tint=0.7)
    for y in (-0.72, 0.1, 0.92, 1.74, 2.56):
        kit.add(kit.box((2.06, 0.08, 0.05), 0.02, 2), yellow, at=(0, y, 4.045), tint=0.6)
    for y in (0.51, 2.15):
        kit.add(kit.box((0.72, 0.6, 0.09), 0.035, 3), cream, at=(0, y, 4.07), tint=0.8)
        kit.add(kit.box((0.3, 0.05, 0.04), 0.014, 2), dark, at=(0, y - 0.12, 4.125), tint=0.5)
    # A white lamp that flashes on top, near the back.
    kit.add(kit.lathe([(0.0, 0.2), (0.07, 0.19), (0.12, 0.14), (0.14, 0.06), (0.14, 0.0)], 28, sharp=60), paint("#eaf6ff", 0.1, edges=0), at=(0, 2.92, 4.05), tint=0.9)
    kit.add(kit.rod(0.17, 0.05, 28, 0.012), black, at=(0, 2.92, 4.05))

    lean = math.degrees(math.atan2(HALF * 0.1, 1.82))
    side_at = lambda z: HALF * (1 - 0.1 * max(0.0, z - 2.2) / 1.82)
    for side in (-1, 1):
        # Seven tall windows in black frames, each split in two.
        for i in range(7):
            y = -1.02 + i * 0.645
            if side > 0 and i == 0:
                continue
            z = 2.82
            x = side * side_at(z)
            kit.add(kit.box((0.06, 0.59, 0.98), 0.028, 3), black, at=(x, y, z), turn=(0, -side * lean, 0), tint=0.5, density=0.8)
            for part, (drop, high) in enumerate(((0.235, 0.36), (-0.2, 0.44))):
                kit.add(kit.box((0.075 - part * 0.012, 0.49, high), 0.024, 3), glass(), at=(side * (side_at(z + drop) + 0.004), y, z + drop), turn=(0, -side * lean, 0), tint=0.6)
            if kit.detail == "high":
                kit.add(kit.box((0.09, 0.1, 0.03), 0.01, 1), chrome, at=(side * (side_at(z) + 0.012), y, z + 0.045), turn=(0, -side * lean, 0), tint=0.6)
        # Three black rails run along the side.
        for z, high in ((2.16, 0.1), (1.62, 0.09), (0.96, 0.09)):
            for start, end in ((SCREEN + 0.12, BACK - 0.1),) if z > 1.5 else ((SCREEN + 0.12, 1.24), (2.8, BACK - 0.1)):
                if side > 0:
                    start = max(start, -0.66)
                kit.add(kit.box((0.06, end - start, high), 0.026, 3), black, at=(side * (HALF + 0.012), (start + end) / 2, z), tint=0.55)
        turn = Matrix.Rotation(math.radians(90 * side), 4, "Z")
        lettering(kit, "SCHOOL BUS", Matrix.Translation((side * (HALF + 0.012), 1.0 if side > 0 else 0.9, 1.89)) @ turn, 0.34, black, 0.2, 0.03)
        if kit.detail != "low":
            rivets = [Matrix.Translation((side * (HALF + 0.002), -0.5 + i * 0.32, z)) @ Matrix.Rotation(side * math.pi / 2, 4, "Y") for i in range(12) for z in (1.27,)]
            bolt(kit, rivets, 0.022, yellow)
        # Lamps along the bottom edge and at the corners.
        for y in (-0.45, 1.1, 3.1):
            kit.add(kit.box((0.05, 0.14, 0.07), 0.022, 2), amber, at=(side * (HALF + 0.01), y, 0.76), tint=0.7)
        # Headlights in the mudguards' corners, with amber lights above.
        lamp(kit, (side * 0.8, FRONT - 0.04, 1.22), 0.2, turn=(90, 0, 0))
        lamp(kit, (side * 1.18, FRONT + 0.33, 1.42), 0.09, "#ff9d1c", turn=(76, 0, 0))
        # Mirrors on long arms.
        bar(kit, [(side * 1.24, SCREEN - 0.02, 2.9), (side * 1.5, SCREEN - 0.36, 2.96), (side * 1.52, SCREEN - 0.42, 2.75)], 0.028, black, along=16, segments=12)
        kit.add(kit.box((0.26, 0.1, 0.5), 0.05, 4), black, at=(side * 1.52, SCREEN - 0.42, 2.54), turn=(0, 0, side * 10), tint=0.5)
        kit.add(kit.box((0.2, 0.03, 0.42), 0.012, 3), glass("#7fa9bd", "#d4ecf2"), at=(side * (1.52 + 0.009), SCREEN - 0.366, 2.54), turn=(0, 0, side * 10), tint=0.6)
        # Round mirrors on the bonnet, which show who stands in front.
        bar(kit, [(side * 0.92, FRONT + 0.34, 1.86), (side * 1.12, FRONT + 0.08, 2.1), (side * 1.14, FRONT - 0.02, 2.3)], 0.022, black, along=14, segments=10)
        kit.add(kit.ball((0.3, 0.2, 0.34), 26), black, at=(side * 1.14, FRONT + 0.02, 2.4), tint=0.5)
        kit.add(kit.ball((0.25, 0.06, 0.29), 24), glass("#7fa9bd", "#d4ecf2"), at=(side * 1.14, FRONT - 0.07, 2.4), tint=0.6)

    # The front: a chrome grille, a badge, a deep bumper and a wide windscreen.
    kit.add(kit.box((1.12, 0.08, 0.72), 0.07, 4), chrome, at=(0, FRONT - 0.02, 1.3), tint=0.5)
    kit.add(kit.box((0.98, 0.09, 0.58), 0.05, 3), dark, at=(0, FRONT - 0.025, 1.3), tint=0.4)
    for i in range(6):
        kit.add(kit.box((0.96, 0.05, 0.04), 0.014, 2), chrome, at=(0, FRONT - 0.07, 1.08 + i * 0.088), tint=0.6)
    kit.add(kit.box((0.05, 0.06, 0.6), 0.014, 2), chrome, at=(0, FRONT - 0.07, 1.3), tint=0.6)
    kit.add(kit.box((2.5, 0.2, 0.32), 0.07, 4), black, at=(0, FRONT - 0.07, 0.68), tint=0.5)
    kit.add(kit.box((0.56, 0.03, 0.2), 0.014, 2), cream, at=(0, FRONT - 0.18, 0.68), tint=0.8)
    if kit.detail != "low":
        lettering(kit, "ABC 123", Matrix.Translation((0, FRONT - 0.2, 0.68)), 0.08, black, 0.2, 0.012, gap=0.15)
    kit.add(kit.box((0.08, 1.2, 0.05), 0.02, 2), chrome, at=(0, -2.38, 2.045), turn=(7, 0, 0), tint=0.6)
    tilt = -math.degrees(math.atan2(0.2, 1.52))
    kit.add(kit.box((2.3, 0.07, 0.98), 0.12, 5), black, at=(0, SCREEN + 0.0, 2.7), turn=(tilt, 0, 0), tint=0.5)
    for side in (-1, 1):
        kit.add(kit.box((1.06, 0.08, 0.86), 0.1, 5), glass(), at=(side * 0.555, SCREEN - 0.006, 2.7), turn=(tilt, 0, 0), tint=0.6)
        bar(kit, [(side * 0.2, SCREEN - 0.13, 2.26), (side * 0.72, SCREEN - 0.09, 2.62)], 0.017, black, segments=8)
    # Above it: the bus's name between pairs of warning lights.
    for y, z, turn, way in ((SCREEN + 0.185, 3.52, -14, 0), (BACK + 0.015, 3.44, 0, 180)):
        face = Matrix.Translation((0, y, z)) @ Matrix.Rotation(math.radians(way), 4, "Z") @ Matrix.Rotation(math.radians(turn), 4, "X")
        kit.add(kit.box((1.66, 0.08, 0.36), 0.05, 4), cream if way else black, matrix=face, tint=0.6)
        lettering(kit, "SCHOOL BUS", face @ Matrix.Translation((0, -0.05, 0)), 0.178, black if way else paint("sunshine", 0.3), 0.2, 0.026, gap=0.12)
        for side in (-1, 1):
            kit.add(kit.box((0.38, 0.07, 0.22), 0.05, 3), black, matrix=face @ Matrix.Translation((side * 1.03, 0.005, 0)), tint=0.45)
            for x, colour in ((0.945, "#ff9d1c"), (1.12, "#dd3a24")):
                lamp(kit, radius=0.072, colour=colour, rim="charcoal", matrix=face @ Matrix.Translation((side * x, -0.035, 0)) @ Matrix.Rotation(math.pi / 2, 4, "X"))

    # The folding door, with a step below it.
    y = -1.16
    kit.add(kit.box((0.06, 0.92, 2.42), 0.03, 3), black, at=(HALF + 0.004, y, 1.86), tint=0.45)
    for step in (-0.215, 0.215):
        kit.add(kit.box((0.07, 0.38, 2.26), 0.03, 3), yellow, at=(HALF + 0.018, y + step, 1.86), tint=0.55)
        for z, high in ((2.38, 0.98), (1.26, 0.78)):
            kit.add(kit.box((0.08, 0.27, high), 0.03, 3), glass(), at=(HALF + 0.024, y + step, z), tint=0.6)
    kit.add(kit.box((0.32, 0.84, 0.08), 0.03, 3), black, at=(HALF + 0.02, y, 0.52), tint=0.5)

    # The stop sign swings out on its arm from the driver's side.
    kit.add(kit.box((0.08, 0.2, 0.42), 0.03, 3), black, at=(-HALF - 0.02, -0.9, 1.9), tint=0.5)
    sign(kit, Matrix.Translation((-HALF - 0.1, -1.18, 1.9)) @ Matrix.Rotation(math.radians(-68), 4, "Z"), 0.3)
    bar(kit, [(-HALF - 0.05, -0.9, 1.9), (-HALF - 0.09, -1.12, 1.9)], 0.03, chrome, segments=12)

    # The back: an emergency door between two windows, lights and a striped bumper.
    kit.add(kit.box((1.06, 0.06, 2.5), 0.05, 4), black, at=(0, BACK + 0.006, 1.94), tint=0.45)
    kit.add(kit.box((0.96, 0.08, 2.4), 0.045, 4), yellow, at=(0, BACK + 0.012, 1.94), tint=0.55)
    kit.add(kit.box((0.74, 0.09, 0.8), 0.07, 4), glass(), at=(0, BACK + 0.016, 2.62), tint=0.6)
    kit.add(kit.box((0.74, 0.09, 0.46), 0.06, 4), glass(), at=(0, BACK + 0.016, 1.78), tint=0.6)
    bar(kit, [(-0.3, BACK + 0.1, 1.36), (0.05, BACK + 0.1, 1.36), (0.18, BACK + 0.1, 1.3)], 0.026, chrome, along=10, segments=10)
    for side in (-1, 1):
        kit.add(kit.box((0.6, 0.06, 0.84), 0.07, 4), black, at=(side * 0.87, BACK - 0.0, 2.6), tint=0.5)
        kit.add(kit.box((0.5, 0.075, 0.74), 0.06, 4), glass(), at=(side * 0.87, BACK + 0.002, 2.6), tint=0.6)
        for z, size, colour in ((1.86, 0.15, "#dd3a24"), (1.5, 0.12, "#ff9d1c"), (1.2, 0.1, "#fff3c4")):
            lamp(kit, (side * 0.98, BACK + 0.03, z), size, colour, turn=(-90, 0, 0), rim="charcoal")
    kit.add(kit.box((2.72, 0.2, 0.3), 0.06, 4), stripes("#2b2730", "sunshine", 0.3, 0.4), at=(0, BACK + 0.05, 0.72), tint=0.5)
    # An exhaust pipe.
    bar(kit, [(0.7, BACK - 0.5, 0.44), (0.7, BACK + 0.08, 0.42)], 0.07, chrome, segments=20)
    kit.add(kit.rod(0.055, 0.02, 18, 0.004), plain("charcoal", 0.9), at=(0.7, BACK + 0.085, 0.42), turn=(90, 0, 0), density=0.6)
