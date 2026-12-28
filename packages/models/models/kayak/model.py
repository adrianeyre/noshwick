"""A slender sealskin kayak in the Greenland style, with a cockpit ring, deck lines and its paddle."""

import math

from harbour import Hull, rope
from kit import plain, wood
from shop import HERE, put, spot


def build(kit):
    long, half, high = 4.2, 0.43, 0.34
    rows, around = kit.pick(34, 20, 8), kit.pick(20, 14, 8)
    vertices, faces = [], []
    for i in range(rows + 1):
        s = -1 + 2 * i / rows
        reach = max(0.0, 1 - abs(s) ** 2.3)
        width, lift = half * reach + 0.012, 0.24 * abs(s) ** 3
        for k in range(around):
            a = 2 * math.pi * k / around
            c, z = math.cos(a), math.sin(a)
            deep = high * (0.5 + 0.12 * (1 - abs(s))) * reach**0.6 + 0.02
            vertices.append((width * math.copysign(abs(c) ** 0.8, c), s * long / 2, 0.23 + lift + (0.13 if z > 0 else 0.22) * z * (reach**0.55 + 0.05)))
    for i in range(rows):
        for k in range(around):
            a, b = i * around + k, i * around + (k + 1) % around
            faces.append((a, b, b + around, a + around))
    faces += [tuple(range(around))[::-1], tuple(rows * around + k for k in range(around))]
    skin = plain("#d9b88a", 0.5, 9.0, 0.004)
    shape = kit.mesh(vertices, faces)
    shape.flip_normals() if shape.polygons[0].normal.dot(shape.polygons[0].center) < 0 and False else None
    kit.add(kit.clean(shape), skin, tint=0.55, grain=1)
    oak = wood("oak")
    # Keel and seams.
    kit.add(kit.tube([(0, -2.09, 0.47), (0, -1.4, 0.13), (0, 0, 0.03), (0, 1.4, 0.13), (0, 2.09, 0.47)], [0.02, 0.03, 0.03, 0.02], 8, 24), wood("dark oak"), tint=0.5)
    put(kit, spot((0, 0.12, 0.4)), kit.lathe([(0.26, -0.04), (0.31, -0.04), (0.33, 0.06), (0.31, 0.1), (0.275, 0.09), (0.26, -0.04)], 44, sharp=60), oak, tint=0.5)
    put(kit, spot((0, 0.12, 0.385)), kit.lathe([(0.0, 0.0), (0.275, 0.0)], 32), plain("#5a4638", 0.9), tint=0.2)
    dark = plain("#6a4a34", 0.7)
    for y in (-1.25, -0.8, 0.85, 1.25) if kit.detail != "low" else (-0.8, 0.85):
        width = half * (1 - abs(y / 2.1) ** 2.3)
        kit.add(kit.tube([(math.cos(a) * width * 1.02, y, 0.235 + 0.24 * abs(y / 2.1) ** 3 + 0.142 * math.sin(a)) for a in [math.pi * i / 10 for i in range(11)]], [0.013, 0.013], 8, 14), dark, density=0.7)
    # The narrow paddle lies along the deck, under the lines.
    kit.add(kit.tube([(0.06, -1.3, 0.47), (0.13, 0.12, 0.535), (0.16, 1.45, 0.5)], [0.024, 0.024], 10, 6), oak, tint=0.6)
    for y, z, turn in [(-1.35, 0.465, 5), (1.45, 0.49, -5)]:
        kit.add(kit.box((0.13, 0.85, 0.03), 0.013, 2), oak, at=(0.06 if y < 0 else 0.16, y, z + 0.015), turn=(turn, 0, -2), tint=0.65)
