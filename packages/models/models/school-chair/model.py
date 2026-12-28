"""A school chair: a moulded orange seat and back on bent steel legs."""

import math

from kit import metal, plain, paint
from school import bar, bolt, rubber_foot
from mathutils import Matrix


def curved(kit, wide, points, thick):
    """A moulded board: a line of (y, z) points given a width, which dips in the middle."""
    across, along = kit.pick(12, 6, 4), kit.pick(24, 12, 7)
    path = kit.curve([(0, y, z) for y, z in points], along)
    vertices, faces = [], []
    for sheet in (0, 1):
        for i, p in enumerate(path):
            way = (path[min(i + 1, along)] - path[max(i - 1, 0)]).normalized()
            out_y, out_z = -way.z, way.y
            share = i / along
            # Rounded corners at both ends.
            half = wide / 2 * (1 - 0.32 * (1 - min(1, share / 0.13, (1 - share) / 0.13)) ** 2.2)
            for j in range(across + 1):
                x = -1 + 2 * j / across
                dip = 0.03 * x * x + sheet * thick
                vertices.append((x * half, p.y + out_y * dip, p.z + out_z * dip))
    row, under = across + 1, (along + 1) * (across + 1)
    for i in range(along):
        for j in range(across):
            a = i * row + j
            faces += [(a, a + 1, a + row + 1, a + row), (under + a, under + a + row, under + a + row + 1, under + a + 1)]
    rim = list(range(row)) + [i * row + across for i in range(1, along + 1)] + [along * row + j for j in range(across - 1, -1, -1)] + [i * row for i in range(along - 1, 0, -1)]
    faces += [(a, under + a, under + b, b) for a, b in zip(rim, rim[1:] + rim[:1])]
    data = kit.mesh(vertices, faces)
    return kit.soften(data, thick * 0.4, 2, 50)


def build(kit):
    shell, steel = paint("pumpkin", 0.36), metal("steel", 0.25)
    kit.add(curved(kit, 0.72, [(-0.36, 0.5), (-0.33, 0.545), (-0.15, 0.545), (0.1, 0.525), (0.24, 0.55)], 0.032), shell, tint=0.5)
    kit.add(curved(kit, 0.72, [(0.285, 0.72), (0.3, 0.85), (0.33, 1.0), (0.37, 1.17)], 0.032), shell, tint=0.6)
    for x in (-0.3, 0.3):
        side = x / abs(x)
        # One pipe is the front leg, the seat's side and the back.
        bar(kit, [(x * 1.18, -0.36, 0.03), (x * 1.06, -0.32, 0.4), (x, -0.27, 0.475), (x, 0.0, 0.485), (x, 0.24, 0.5), (x, 0.32, 0.62), (x, 0.345, 0.8), (x, 0.4, 1.08)], 0.027, steel, along=36, tint=0.5)
        bar(kit, [(x * 1.18, 0.37, 0.03), (x * 1.08, 0.24, 0.36), (x, 0.17, 0.485)], 0.027, steel, along=10, tint=0.55)
        for y in (-0.36, 0.37):
            rubber_foot(kit, (x * 1.18, y, 0.0), 0.042, 0.075)
        bolt(kit, [Matrix.Translation((x * 0.86, y, 0.553 + 0.012 * (y > 0) + 0.006)) for y in (-0.2, 0.06)] + [Matrix.Translation((x * 0.86, 0.302 + (z - 0.8) * 0.21, z)) @ Matrix.Rotation(math.radians(78), 4, "X") for z in (0.82, 1.04)], 0.022)
    for y, z in ((-0.24, 0.47), (0.2, 0.47)):
        bar(kit, [(-0.3, y, z), (0.3, y, z)], 0.02, steel, tint=0.5)
    # The slot that every one of these has, to carry it by.
    kit.add(kit.box((0.24, 0.035, 0.06), 0.017, 3), plain("#8f4710", 0.7), at=(0, 0.336, 1.06), turn=(-14, 0, 0), density=0.7)
