"""A round red post box with a black foot, a domed cap and a slot for letters."""

import math

from mathutils import Matrix

from city import dome
from kit import metal, paint, plain


def around(kit, radius, z0, z1, half_angle, thickness, material, tint=0.5, turn=0.0):
    """A curved panel that hugs a round body, facing -y unless turned."""
    count = kit.steps(14, 5)
    vertices, faces = [], []
    for i in range(count + 1):
        angle = -math.pi / 2 + turn + half_angle * (2 * i / count - 1)
        for r in (radius, radius + thickness):
            for z in (z0, z1):
                vertices.append((r * math.cos(angle), r * math.sin(angle), z))
    for i in range(count):
        a, b = 4 * i, 4 * i + 4
        faces += [(a, a + 1, b + 1, b), (a + 2, b + 2, b + 3, a + 3), (a, b, b + 2, a + 2), (a + 1, a + 3, b + 3, b + 1)]
    faces += [(0, 2, 3, 1), (4 * count, 4 * count + 1, 4 * count + 3, 4 * count + 2)]
    return kit.add(kit.soften(kit.mesh(vertices, faces, smooth=False), 0.008, 2, 40), material, tint=tint)


def build(kit):
    red = paint("barn red", roughness=0.3, edges=0.5)
    black = paint("charcoal", roughness=0.4)
    kit.add(kit.lathe([(0.0, 0.0), (0.44, 0.0), (0.45, 0.015), (0.45, 0.2), (0.44, 0.22), (0.4, 0.235), (0.0, 0.235)], 80, sharp=45), black, tint=0.5)
    kit.add(kit.lathe([(0.395, 0.22), (0.395, 1.5), (0.41, 1.515), (0.41, 1.55), (0.395, 1.565), (0.39, 1.6)], 80, sharp=45), red, tint=0.5, grain=2, density=1.1)
    top = [(0.39, 1.6), (0.45, 1.605), (0.468, 1.62), (0.47, 1.65), (0.46, 1.675), *dome(0.435, 1.69, 0.0, 1.87, kit.pick(14, 8, 4))]
    kit.add(kit.lathe(top, 80, sharp=45), red, tint=0.6)
    kit.add(kit.lathe([(0.0, 1.905), (0.05, 1.9), (0.07, 1.885), (0.075, 1.86), (0.0, 1.85)], 28), red, tint=0.7)
    # Small teeth under the cap.
    if kit.detail != "low":
        tooth = kit.add(kit.box((0.05, 0.03, 0.035), 0.007, 1), red, at=(0, -0.428, 1.592), tint=0.7, density=0.8)
        kit.repeat(tooth, [Matrix.Rotation(2 * math.pi * i / 28, 4, "Z") for i in range(1, 28)])

    # The slot, with a hood over it.
    around(kit, 0.392, 1.2, 1.46, 0.52, 0.028, red, 0.65)
    around(kit, 0.418, 1.3, 1.365, 0.4, 0.008, plain("#1f1a24", 0.9), 0.3)
    around(kit, 0.416, 1.37, 1.41, 0.45, 0.05, red, 0.75)
    # A cream plate with times on it, in a frame.
    around(kit, 0.392, 0.84, 1.12, 0.34, 0.02, metal("sunshine", 0.35), 0.5)
    around(kit, 0.41, 0.865, 1.095, 0.29, 0.007, plain("cream", 0.5), 0.8)
    for i, half in enumerate((0.2, 0.15, 0.2, 0.12)):
        around(kit, 0.4165, 1.045 - i * 0.045, 1.06 - i * 0.045, half, 0.003, plain("charcoal", 0.6), 0.5)
    # The door, its hinges and its lock.
    around(kit, 0.392, 0.32, 0.8, 0.5, 0.018, red, 0.42)
    for z in (0.42, 0.7):
        around(kit, 0.4, z - 0.03, z + 0.03, 0.09, 0.03, red, 0.8, turn=0.5)
    kit.add(kit.rod(0.036, 0.03, 24, 0.008), metal("sunshine", 0.3), at=(-0.13, -0.395, 0.58), turn=(90, 0, -18), tint=0.6)
    kit.add(kit.box((0.012, 0.01, 0.03), 0.003, 1), plain("#1f1a24", 0.9), at=(-0.136, -0.412, 0.578), turn=(0, 0, -18))
    # Letters stick out of the slot.
    kit.add(kit.box((0.2, 0.16, 0.012), 0.004, 1), plain("cream", 0.6), at=(-0.04, -0.41, 1.335), turn=(-12, 4, 10), tint=0.8)
    kit.add(kit.box((0.16, 0.14, 0.01), 0.004, 1), plain("sky", 0.6), at=(0.07, -0.4, 1.325), turn=(-6, -3, -8), tint=0.7)
