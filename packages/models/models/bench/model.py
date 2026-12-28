"""A park bench with oak slats and curled iron ends."""

import math

from mathutils import Matrix

from kit import metal, paint, wood


def end(kit, x):
    iron = paint("charcoal", 0.4, edges=0.7)
    bar = lambda points, thick=0.034, along=20: kit.add(kit.tube([(x, y, z) for y, z in points], [thick, thick], segments=14, along=along), iron, tint=0.5)
    # The back leg runs up to hold the back rest.
    bar([(0.44, 0.02), (0.33, 0.2), (0.26, 0.46), (0.33, 0.8), (0.43, 1.06)])
    bar([(-0.42, 0.02), (-0.33, 0.16), (-0.33, 0.34), (-0.36, 0.46), (-0.3, 0.485), (-0.05, 0.45), (0.27, 0.46)])
    # The arm ends in a scroll.
    curl = [(0.29, 0.72), (0.1, 0.77), (-0.2, 0.755), (-0.36, 0.72), (-0.42, 0.65), (-0.38, 0.59), (-0.31, 0.6), (-0.3, 0.655), (-0.34, 0.67)]
    bar(curl, 0.032, 30)
    bar([(-0.3, 0.49), (-0.27, 0.6), (-0.24, 0.74)], 0.022, 8)
    # A ring and a scroll fill the space under the seat.
    kit.add(kit.ring(0.1, 0.02, 36, 10), iron, at=(x, -0.03, 0.31), turn=(0, 90, 0), tint=0.6)
    bar([(-0.33, 0.24), (-0.22, 0.17), (-0.03, 0.19), (0.18, 0.17), (0.29, 0.27)], 0.022, 16)
    for y in (-0.42, 0.44):
        kit.add(kit.rod(0.06, 0.035, 20, 0.01), iron, at=(x, y, 0.02), tint=0.6)


def build(kit):
    for x in (-1.08, 1.08):
        end(kit, x)
    kit.add(kit.box((0.05, 0.04, 0.06), 0.012, 2), paint("charcoal", 0.4), at=(0, 0, 0.42), density=0.5)
    kit.add(kit.box((2.14, 0.035, 0.045), 0.01, 2), paint("charcoal", 0.4, edges=0.7), at=(0, 0.0, 0.43), tint=0.5)
    bolt = None
    seat = [(-0.31, 0.5, 6), (-0.185, 0.487, 2), (-0.06, 0.478, 0), (0.065, 0.478, 0), (0.19, 0.487, -3)]
    rest = [(0.265, 0.6, 78), (0.297, 0.735, 74), (0.335, 0.87, 72), (0.38, 1.005, 71)]
    for index, (y, z, turn) in enumerate(seat + rest):
        base = Matrix.Translation((0, y, z)) @ Matrix.Rotation(math.radians(turn), 4, "X")
        kit.add(kit.box((2.34, 0.108, 0.042), 0.014, 3, bend=0.003), wood("oak"), matrix=base, tint=(index * 0.37) % 1, grain=0)
        for x in (-1.08, 1.08):
            spot = base @ Matrix.Translation((x, 0, 0.022))
            if bolt is None:
                bolt = kit.add(kit.rod(0.018, 0.014, 12, 0.005), metal("sunshine", 0.35), matrix=spot, tint=0.6)
                first = spot
            else:
                kit.repeat(bolt, [spot @ first.inverted()])
    # A small brass plate on the back.
    kit.add(kit.box((0.26, 0.07, 0.01), 0.003, 1), metal("sunshine", 0.3), matrix=Matrix.Translation((0, 0.38, 1.005)) @ Matrix.Rotation(math.radians(71), 4, "X") @ Matrix.Translation((0, 0, 0.024)), tint=0.6)
