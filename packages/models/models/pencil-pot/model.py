"""A blue pot full of giant pencils, a paintbrush and a ruler."""

import math

from mathutils import Matrix, Vector

from kit import metal, paint, plain, wood


def pencil(kit, foot, way, long, radius, colour, tint=0.5):
    """A six-sided pencil from a foot along a way, with its point up."""
    base = Matrix.Translation(foot) @ Vector(way).to_track_quat("Z", "Y").to_matrix().to_4x4()
    corners = lambda r, z: [(r * math.cos(math.pi / 3 * i), r * math.sin(math.pi / 3 * i), z) for i in range(6)]
    top = long - radius * 3.2
    data = kit.mesh(corners(radius, 0) + corners(radius, top), [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)] + [tuple(range(6))[::-1], tuple(range(6, 12))], smooth=False)
    kit.add(kit.soften(data, radius * 0.16, 2, 30), paint(colour, 0.34), matrix=base, tint=tint, grain=2)
    kit.add(kit.lathe([(radius * 0.93, top - 0.002), (radius * 0.36, long - radius * 1.1), (0.0, long - radius * 1.1)], 24, sharp=50), wood("straw"), matrix=base, tint=0.6)
    kit.add(kit.lathe([(radius * 0.37, long - radius * 1.12), (radius * 0.1, long - radius * 0.1), (0.0, long)], 20, sharp=50), paint(colour if colour != "sunshine" else "charcoal", 0.5, edges=0), matrix=base, tint=0.4)


def build(kit):
    glaze, trim = paint("sky", 0.2), paint("cream", 0.3)
    pot = [(0.0, 0.05), (0.27, 0.05), (0.27, 0.6), (0.285, 0.66), (0.315, 0.68), (0.345, 0.66), (0.35, 0.62), (0.335, 0.58), (0.35, 0.3), (0.34, 0.06), (0.31, 0.015), (0.28, 0.0), (0.0, 0.0)]
    kit.add(kit.lathe(pot, 56, sharp=60), glaze, tint=0.5)
    kit.add(kit.lathe([(0.0, 0.52), (0.28, 0.52)], 24), plain("charcoal", 0.9), density=0.3)
    # Two raised cream bands with dots between them.
    for z in (0.16, 0.47):
        r = 0.347 - abs(z - 0.3) * 0.02
        kit.add(kit.lathe([(r - 0.012, z - 0.028), (r + 0.011, z - 0.018), (r + 0.011, z + 0.018), (r - 0.012, z + 0.028)], 56, sharp=60), trim, tint=0.6)
    dot = None
    for i in range(kit.pick(10, 10, 0)):
        spot = Matrix.Rotation(2 * math.pi * i / 10, 4, "Z") @ Matrix.Translation((0, -0.348, 0.315)) @ Matrix.Rotation(math.pi / 2, 4, "X")
        if dot is None:
            dot, first = kit.add(kit.rod(0.052, 0.026, 20, 0.01), paint("sunshine", 0.25), matrix=spot, tint=0.6), spot
        else:
            kit.repeat(dot, [spot @ first.inverted()])
    pencil(kit, (0.08, 0.02, 0.2), (0.12, -0.06, 1), 0.98, 0.062, "sunshine")
    pencil(kit, (-0.12, -0.05, 0.2), (-0.16, -0.08, 1), 0.86, 0.058, "barn red", 0.6)
    pencil(kit, (0.02, 0.14, 0.2), (0.02, 0.12, 1), 0.93, 0.058, "leaf", 0.55)
    pencil(kit, (0.15, -0.12, 0.2), (0.17, -0.2, 1), 0.74, 0.052, "pumpkin", 0.6)
    # A paintbrush.
    base = Matrix.Translation((-0.12, 0.12, 0.2)) @ Vector((-0.17, 0.14, 1)).to_track_quat("Z", "Y").to_matrix().to_4x4()
    kit.add(kit.lathe([(0.0, 0.0), (0.03, 0.0), (0.04, 0.4), (0.03, 0.64), (0.0, 0.64)], 20, sharp=60), paint("barn red", 0.25), matrix=base, tint=0.4)
    kit.add(kit.lathe([(0.032, 0.6), (0.046, 0.64), (0.046, 0.74), (0.04, 0.76)], 20, sharp=60), metal("steel", 0.25), matrix=base, tint=0.6)
    kit.add(kit.lathe([(0.041, 0.74), (0.054, 0.8), (0.04, 0.88), (0.0, 0.95)], 20, sharp=60), plain("dark oak", 0.8, 60.0, 0.003), matrix=base, tint=0.5)
    # A ruler leans at the back.
    lean = Matrix.Translation((0.17, 0.13, 0.62)) @ Matrix.Rotation(math.radians(9), 4, "Y") @ Matrix.Rotation(math.radians(-6), 4, "X")
    kit.add(kit.box((0.13, 0.024, 0.86), 0.007, 1), wood("straw"), matrix=lean, tint=0.6)
    if kit.detail != "low":
        for i in range(10):
            kit.add(kit.box((0.06 if i % 2 else 0.035, 0.008, 0.01), 0.002, 1), plain("charcoal", 0.7), matrix=lean @ Matrix.Translation((-0.03 if i % 2 else -0.0425, -0.013, 0.02 + i * 0.04)), density=0.5)
