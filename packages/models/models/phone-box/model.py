"""A red telephone box with small panes on three sides, a domed roof and a telephone inside."""

import math

from mathutils import Matrix

from city import glass, spread, stone
from kit import metal, paint, plain

HALF = 0.62


def side(kit, red, positions):
    """One glazed side that faces -y, with six rows of three panes."""
    parts = []
    y = -HALF
    for x in (-0.44, 0.44):
        parts.append(kit.add(kit.box((0.1, 0.07, 1.9), 0.016, 2), red, at=(x, y, 1.2), tint=0.5))
    for z, high in ((0.3, 0.2), (2.1, 0.12)):
        parts.append(kit.add(kit.box((0.8, 0.07, high), 0.016, 2), red, at=(0, y, z), tint=0.5))
    bottom, top = 0.4, 2.04
    parts.append(kit.add(kit.box((0.8, 0.016, top - bottom), 0.004, 1), glass("#7fb3bd", "#cfe9ea"), at=(0, y + 0.012, (bottom + top) / 2), tint=0.6))
    for x in (-0.24, 0.24):
        parts.append(kit.add(kit.box((0.034, 0.045, top - bottom), 0.01, 2), red, at=(x, y - 0.002, (bottom + top) / 2), tint=0.6, density=0.8))
    for i in range(1, 6):
        parts.append(kit.add(kit.box((0.8, 0.045, 0.034), 0.01, 2), red, at=(0, y - 0.002, bottom + (top - bottom) * i / 6), tint=0.6, density=0.8))
    spread(kit, parts, positions)


def build(kit):
    red = paint("barn red", 0.3, edges=0.5)
    kit.add(kit.box((1.42, 1.42, 0.1), 0.025, 3), stone("#cfc3ae"), at=(0, 0, 0.05), tint=0.5)
    kit.add(kit.box((1.34, 1.34, 0.12), 0.025, 3), red, at=(0, 0, 0.15), tint=0.4)
    for x in (-1, 1):
        for y in (-1, 1):
            kit.add(kit.box((0.18, 0.18, 2.1), 0.03, 3), red, at=(x * 0.57, y * 0.57, 1.2), tint=0.5)
    side(kit, red, [Matrix.Rotation(math.radians(turn), 4, "Z") for turn in (0, 90, -90)])

    # The back is solid, with a telephone on it that shows through the glass.
    kit.add(kit.box((0.98, 0.06, 1.95), 0.012, 1), red, at=(0, HALF - 0.02, 1.2), tint=0.45)
    kit.add(kit.box((0.98, 0.03, 1.85), 0.008, 1), plain("cream", 0.7), at=(0, HALF - 0.07, 1.2), tint=0.6, density=0.5)
    kit.add(kit.box((0.4, 0.14, 0.62), 0.03, 2), paint("charcoal", 0.4), at=(0, HALF - 0.15, 1.35), density=0.6)
    kit.add(kit.box((0.09, 0.1, 0.4), 0.035, 3), paint("sunshine", 0.35), at=(-0.1, HALF - 0.27, 1.38), density=0.6)
    kit.add(kit.box((0.86, 0.86, 0.02), 0.004, 1), plain("#6d6a78", 0.9), at=(0, 0, 0.22), density=0.3)

    # The sign on each side above the panes, and the roof.
    kit.add(kit.box((1.34, 1.34, 0.1), 0.02, 2), red, at=(0, 0, 2.2), tint=0.55)
    kit.add(kit.box((1.22, 1.22, 0.24), 0.02, 2), red, at=(0, 0, 2.34), tint=0.45)
    boards = [kit.add(kit.box((0.92, 0.03, 0.17), 0.012, 2), paint("cream", 0.3), at=(0, -0.62, 2.35), tint=0.8)]
    # A handset for a sign, so that it needs no words.
    dark = paint("charcoal", 0.4)
    boards.append(kit.add(kit.tube([(-0.12, -0.645, 2.36), (0, -0.645, 2.385), (0.12, -0.645, 2.36)], [0.017, 0.015], segments=8, along=8), dark))
    for x in (-0.13, 0.13):
        boards.append(kit.add(kit.box((0.07, 0.026, 0.05), 0.011, 2), dark, at=(x, -0.643, 2.335), turn=(0, 14 if x > 0 else -14, 0)))
    spread(kit, boards, [Matrix.Rotation(math.radians(turn), 4, "Z") for turn in (0, 90, 180, 270)])
    kit.add(kit.box((1.42, 1.42, 0.09), 0.03, 3), red, at=(0, 0, 2.5), tint=0.6)

    # A shallow square dome.
    count, rings = kit.steps(48, 12), kit.pick(9, 5, 3)
    vertices, faces = [], []
    for ring in range(rings):
        t = math.pi / 2 * ring / rings
        size, z = 0.67 * math.cos(t), 2.54 + 0.24 * math.sin(t)
        for i in range(count):
            angle = 2 * math.pi * i / count
            c, s = math.cos(angle), math.sin(angle)
            power = 0.42 + 0.58 * ring / rings
            vertices.append((size * math.copysign(abs(c) ** power, c), size * math.copysign(abs(s) ** power, s), z))
    vertices.append((0, 0, 2.785))
    for ring in range(rings - 1):
        faces += [(ring * count + i, ring * count + (i + 1) % count, (ring + 1) * count + (i + 1) % count, (ring + 1) * count + i) for i in range(count)]
    faces += [((rings - 1) * count + i, (rings - 1) * count + (i + 1) % count, len(vertices) - 1) for i in range(count)]
    kit.add(kit.mesh(vertices, faces), red, tint=0.6)

    # The handle of the door.
    kit.add(kit.box((0.05, 0.05, 0.24), 0.018, 2), metal("sunshine", 0.3), at=(0.44, -HALF - 0.05, 1.2), tint=0.6)
