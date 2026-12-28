"""A bicycle shelter: a curved blue roof on steel posts over a rack with two bicycles in it."""

import math

from mathutils import Matrix

from kit import metal, paint, plain, rubber
from city import glass, stone
from school import bar, base_plate, lettering, straight


def bicycle(kit, x, colour, turn):
    """A plain bicycle that leans in the rack. The one with every detail is an object of its own."""
    base = Matrix.Translation((x, 0.02, 0)) @ Matrix.Rotation(math.radians(turn), 4, "Z") @ Matrix.Rotation(math.radians(5), 4, "Y")
    look, steel, dark = paint(colour, 0.26), metal("steel", 0.25), plain("charcoal", 0.65)
    radius = 0.31
    for y in (-0.52, 0.52):
        lie = base @ Matrix.Translation((0, y, radius + 0.03)) @ Matrix.Rotation(math.pi / 2, 4, "Y")
        kit.add(kit.ring(radius, kit.pick(0.034, 0.034, 0.04), 44, 10), rubber(), matrix=lie, tint=0.5)
        if kit.detail != "low":
            kit.add(kit.ring(radius - 0.04, 0.013, 36, 6), steel, matrix=lie, tint=0.6)
            kit.add(kit.rod(0.04, 0.09, 14, 0.01), steel, matrix=lie, tint=0.6)
            spoke = kit.add(kit.rod(0.006, radius * 2 - 0.08, 6, 0.0001), steel, matrix=lie @ Matrix.Rotation(math.pi / 2, 4, "X"), density=0.4)
            kit.repeat(spoke, [lie @ Matrix.Rotation(math.pi * i / 6, 4, "Z") @ lie.inverted() for i in range(1, 6)])
    seat, crank, head, rear, front = (0, 0.22, 0.78), (0, 0.08, 0.36), (0, -0.36, 0.8), (0, 0.52, 0.34), (0, -0.52, 0.34)
    for a, b in ((crank, seat), (seat, head), (crank, head), (crank, rear), (seat, rear), (head, front)):
        bar(kit, [a, b], 0.026, look, matrix=base, segments=12)
    bar(kit, [head, (0, -0.32, 0.98)], 0.02, steel, matrix=base, segments=10)
    bar(kit, [(-0.24, -0.22, 0.97), (-0.1, -0.33, 0.99), (0.1, -0.33, 0.99), (0.24, -0.22, 0.97)], 0.019, steel, matrix=base, along=12, segments=10)
    for side in (-0.24, 0.24) if kit.detail != "low" else ():
        kit.add(kit.ball((0.055, 0.13, 0.055), 12), dark, matrix=base @ Matrix.Translation((side, -0.19, 0.965)), tint=0.6)
    bar(kit, [seat, (0, 0.25, 0.9)], 0.019, steel, matrix=base, segments=10)
    kit.add(kit.ball((0.16, 0.29, 0.085), 18), dark, matrix=base @ Matrix.Translation((0, 0.26, 0.92)), tint=0.6)
    kit.add(kit.rod(0.085, 0.02, 22, 0.006), steel, matrix=base @ Matrix.Translation((0.035, 0.08, 0.36)) @ Matrix.Rotation(math.pi / 2, 4, "Y"), tint=0.6)


def build(kit):
    steel, blue, dark = metal("steel", 0.3), paint("#5fa9e0", 0.18, edges=0.3), paint("#31588f", 0.35)
    kit.add(kit.box((5.1, 2.5, 0.09), 0.03, 2), stone("#cfc6b8"), at=(0, 0, 0.045), tint=0.5)
    # Curved ribs from the back posts over to the front.
    rib = [(1.05, 0.06), (1.06, 1.3), (0.96, 1.95), (0.6, 2.38), (0.05, 2.5), (-0.6, 2.42), (-1.22, 2.18)]
    for x in (-2.42, -0.81, 0.81, 2.42):
        bar(kit, [(x, y, z) for y, z in rib], 0.055, dark, along=30, segments=kit.pick(16, 16, 10))
        base_plate(kit, x, 1.05, 0.15)
        if abs(x) > 2:
            bar(kit, [(x, -0.98, 0.08), (x, -0.98, 2.24)], 0.05, dark, segments=16)
            base_plate(kit, x, -0.98, 0.14)
    # The clear roof, in three bays.
    count = kit.pick(22, 12, 7)
    line = kit.curve([(0, y, z) for y, z in rib[1:]], count)
    for bay in range(3):
        vertices, faces = [], []
        for i, p in enumerate(line):
            way = (line[min(i + 1, count)] - line[max(i - 1, 0)]).normalized()
            for x in (-0.79, 0.79):
                for lift in (0.055, 0.09):
                    vertices.append((x, p.y + way.z * lift, p.z - way.y * lift))
        for i in range(count):
            a, b = i * 4, i * 4 + 4
            faces += [(a, a + 2, b + 2, b), (a + 1, b + 1, b + 3, a + 3), (a, b, b + 1, a + 1), (a + 2, a + 3, b + 3, b + 2)]
        faces += [(0, 1, 3, 2), (count * 4, count * 4 + 2, count * 4 + 3, count * 4 + 1)]
        data = kit.mesh(vertices, faces)
        data.set_sharp_from_angle(angle=math.radians(50))
        kit.add(data, glass("#69b3dc", "#c4e6f3"), at=(-1.61 + bay * 1.61, 0, 0), tint=0.6)
    for y, z in ((-1.24, 2.25), (0.05, 2.58), (1.1, 1.36)):
        kit.add(kit.box((5.04, 0.09, 0.07), 0.025, 2), dark, at=(0, y, z), tint=0.55)
    # A panel along the back, with a sign.
    kit.add(kit.box((4.76, 0.05, 0.86), 0.02, 2), blue, at=(0, 1.05, 0.62), tint=0.5)
    for z in (0.17, 1.07):
        kit.add(kit.box((4.84, 0.08, 0.07), 0.02, 2), dark, at=(0, 1.05, z), tint=0.55)
    kit.add(kit.box((1.5, 0.07, 0.46), 0.04, 3), paint("sunshine", 0.35), at=(0, -1.27, 2.2), tint=0.6)
    for side in (-1, 1):
        # A bicycle drawn in a few lines.
        kit.add(kit.ring(0.1, 0.017, 28, 6), plain("charcoal", 0.6), at=(side * 0.2, -1.315, 2.15), turn=(90, 0, 0), density=0.8)
    if kit.detail != "low":
        straight(kit, [(-0.2, -1.315, 2.15), (-0.1, -1.315, 2.28), (0.12, -1.315, 2.28), (0.0, -1.315, 2.15), (-0.2, -1.315, 2.15)], 0.014, plain("charcoal", 0.6), segments=8)
        straight(kit, [(0.2, -1.315, 2.15), (0.12, -1.315, 2.33), (0.05, -1.315, 2.34)], 0.014, plain("charcoal", 0.6), segments=8)
        straight(kit, [(-0.07, -1.315, 2.24), (-0.11, -1.315, 2.33), (-0.16, -1.315, 2.33)], 0.014, plain("charcoal", 0.6), segments=8)
    # The rack.
    for i in range(6):
        x = -1.9 + i * 0.76
        bar(kit, [(x, -0.62, 0.08), (x, -0.62, 0.68), (x, -0.5, 0.8), (x, 0.12, 0.8), (x, 0.24, 0.68), (x, 0.24, 0.08)], 0.034, steel, along=kit.pick(28, 28, 20), segments=kit.pick(14, 14, 8))
        for y in (-0.62, 0.24) if kit.detail != "low" else ():
            kit.add(kit.rod(0.075, 0.03, 16, 0.01), steel, at=(x, y, 0.1), tint=0.6, density=0.6)
    bicycle(kit, -1.62, "barn red", 1)
    bicycle(kit, -0.02, "leaf", -2)
    bicycle(kit, 1.5, "sunshine", 1)
