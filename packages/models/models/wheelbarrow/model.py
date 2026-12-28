"""A green wheelbarrow, with its wheel at the front and a heap of soil in it."""

import math
import random

from mathutils import Matrix, Vector

from kit import material, metal, paint, rubber


@material
def soil(n):
    at = n.attribute("local", vector=True)
    lumps = n.noise(at, 8.0, 4.0)
    return n.finish(n.mix(n.smooth(lumps, 0.35, 0.65), "#5f3b25", "#93623c"), 0.95, height=lumps, bump=0.035, creases=0.6)


def tray(kit):
    """A pan with sloping sides, made of rings of rounded rectangles that go up the outside and down the inside."""
    def ring(front, back, half, z, corner):
        points = []
        count = kit.pick(8, 4, 2)
        for cx, cy, start in ((half - corner, back - corner, 0), (-half + corner, back - corner, 90), (-half + corner, front + corner, 180), (half - corner, front + corner, 270)):
            for i in range(count + 1):
                angle = math.radians(start + 90 * i / count)
                points.append((cx + corner * math.cos(angle), cy + corner * math.sin(angle), z))
        return points

    rings = [
        ring(-0.36, 0.3, 0.27, 0.46, 0.12), ring(-0.4, 0.33, 0.3, 0.48, 0.14), ring(-0.62, 0.42, 0.47, 0.88, 0.16),
        ring(-0.67, 0.47, 0.52, 0.885, 0.19), ring(-0.68, 0.48, 0.53, 0.9, 0.2), ring(-0.67, 0.47, 0.52, 0.915, 0.19),
        ring(-0.61, 0.41, 0.46, 0.905, 0.15), ring(-0.39, 0.32, 0.29, 0.51, 0.13), ring(-0.35, 0.29, 0.26, 0.495, 0.11),
    ]
    n = len(rings[0])
    vertices = [p for r in rings for p in r]
    faces = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(len(rings) - 1) for j in range(n)]
    faces += [tuple(range(n - 1, -1, -1)), tuple(range((len(rings) - 1) * n, len(rings) * n))]
    data = kit.triangulated(kit.mesh(vertices, faces))
    data.shade_smooth()
    data.set_sharp_from_angle(angle=math.radians(50))
    kit.add(data, paint("leaf", 0.36), tint=0.4)


def build(kit):
    shuffle = random.Random(3)
    tray(kit)
    lumps = [((0, -0.1, 0.78), (0.7, 0.8, 0.26))]
    for _ in range(26):
        x, y = shuffle.uniform(-0.32, 0.32), shuffle.uniform(-0.48, 0.26)
        lumps.append(((x, y, 0.86 - 0.3 * (x * x + (y + 0.1) ** 2)), shuffle.uniform(0.1, 0.22)))
    kit.add(kit.blob(lumps, 0.016, smooth=2, triangles=kit.pick(3600, 1200, 320)), soil(), tint=0.5)

    dark, grey = paint("charcoal", 0.45), metal("steel", 0.35)
    for side in (-1, 1):
        rail = [(side * 0.1, -0.8, 0.27), (side * 0.2, -0.45, 0.42), (side * 0.29, 0.2, 0.46), (side * 0.36, 0.55, 0.6), (side * 0.38, 0.94, 0.7)]
        kit.add(kit.tube(rail, [0.027, 0.027], segments=14, along=26), grey, tint=0.5)
        grip = [(side * 0.374, 0.78, 0.66), (side * 0.38, 0.99, 0.713)]
        kit.add(kit.tube(grip, [0.042, 0.038, 0.042], segments=16, along=6), rubber("barn red"), tint=0.6)
        leg = [(side * 0.27, 0.05, 0.46), (side * 0.33, 0.2, 0.2), (side * 0.34, 0.26, 0.025), (side * 0.33, 0.36, 0.025), (side * 0.3, 0.42, 0.2), (side * 0.32, 0.4, 0.52)]
        kit.add(kit.tube(leg, [0.022, 0.022], segments=12, along=32), dark, tint=0.5)
    kit.add(kit.rod(0.018, 0.64, 12), dark, at=(0, 0.3, 0.14), turn=(0, 90, 0), tint=0.5)
    kit.add(kit.rod(0.025, 0.28, 14), grey, at=(0, -0.76, 0.24), turn=(0, 90, 0), tint=0.4)

    # The wheel.
    lie = Matrix.Translation((0, -0.76, 0.24)) @ Matrix.Rotation(math.pi / 2, 4, "Y")
    kit.add(kit.lathe([(0.15, -0.05), (0.19, -0.062), (0.225, -0.05), (0.24, -0.02), (0.24, 0.02), (0.225, 0.05), (0.19, 0.062), (0.15, 0.05)], 44, sharp=180), rubber(), matrix=lie, tint=0.5)
    if kit.detail == "high":
        lug = kit.add(kit.box((0.012, 0.02, 0.085), 0.005, 1), rubber(), matrix=lie @ Matrix.Translation((0.238, 0, 0)), tint=0.6)
        first = lie @ Matrix.Rotation(0, 4, "Z")
        kit.repeat(lug, [first @ Matrix.Rotation(2 * math.pi * i / 22, 4, "Z") @ first.inverted() for i in range(1, 22)])
    kit.add(kit.lathe([(0.0, 0.05), (0.05, 0.05), (0.055, 0.03), (0.13, 0.015), (0.155, 0.045), (0.16, 0.04), (0.16, -0.04), (0.155, -0.045), (0.13, -0.015), (0.055, -0.03), (0.05, -0.05), (0.0, -0.05)], 36, sharp=50), paint("sunshine", 0.35), matrix=lie, tint=0.5)
