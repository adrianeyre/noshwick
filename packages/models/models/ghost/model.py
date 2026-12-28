"""A small, round, friendly ghost in a floating sheet, with rosy cheeks and a bow tie."""

import math

from haunted import happy_face
from harbour import shift
from kit import plain
from shop import HERE, put, spot
from snow import nub


def build(kit):
    sheet = plain("#e9f1f2", 0.8, 6.0, 0.004, 0.25)
    rows, around, folds = kit.pick(26, 16, 9), kit.pick(64, 36, 16), 8
    line = [(0.0, 1.62), (0.2, 1.6), (0.36, 1.5), (0.44, 1.32), (0.45, 1.1), (0.44, 0.86), (0.48, 0.6), (0.56, 0.36), (0.62, 0.14)]
    vertices, faces = [], []
    # A smooth line through the points, so that no corners show on the outline.
    smooth = kit.curve([(-0.2, 0.0, 1.6), *((r, 0.0, z) for r, z in line)], 90)[10:]

    def at(t):
        point = smooth[round(t * 80)]
        return max(0.0, point.x), point.z

    for j in range(1, rows + 1):
        r, z = at(j / rows)
        wave = max(0.0, (1.0 - z) / 0.86) ** 1.4
        for i in range(around):
            a = 2 * math.pi * i / around
            c = math.cos(folds * a)
            q = r * (1 + 0.1 * wave * c)
            # The sheet trails behind.
            vertices.append((q * math.cos(a), q * math.sin(a) + 0.12 * wave, z + 0.07 * wave * c))
    vertices.append((0, 0, 1.62))
    for j in range(rows - 1):
        for i in range(around):
            k = (i + 1) % around
            faces.append(((j + 1) * around + i, (j + 1) * around + k, j * around + k, j * around + i))
    faces += [(i, (i + 1) % around, len(vertices) - 1) for i in range(around)]
    # The underside is closed, a little way up.
    low = (rows - 1) * around
    vertices.append((0, 0.1, 0.5))
    faces += [(low + (i + 1) % around, low + i, len(vertices) - 1) for i in range(around)]
    body = kit.mesh(vertices, faces)
    body.set_sharp_from_angle(angle=math.radians(75))
    put(kit, HERE, body, sheet, tint=0.6)
    for s in (-1, 1):
        put(kit, HERE, kit.tube([(s * 0.34, -0.02, 1.02), (s * 0.54, -0.12, 0.98 if s < 0 else 1.08), (s * 0.62, -0.26, 0.9 if s < 0 else 1.26)], [0.13, 0.11, 0.09], kit.pick(16, 11, 6), kit.pick(12, 7, 3)), sheet, tint=0.6)
        put(kit, HERE, nub(kit, (0.2, 0.2, 0.2), 18), sheet, (s * 0.62, -0.26, 0.9 if s < 0 else 1.26), tint=0.65)
    happy_face(kit, spot((0, -0.44, 1.24), (-6, 0, 0)), 0.66, apart=0.5, cheeks="#f0a89a")
    red = plain("#d9573f", 0.7)
    for s in (-1, 1):
        put(kit, spot((s * 0.1, -0.465, 0.93), (0, s * 90, 0)), kit.lathe([(0.0, -0.09), (0.03, -0.09), (0.09, 0.07), (0.07, 0.09), (0.0, 0.09)], kit.pick(16, 11, 7), sharp=60), red, tint=0.5)
    put(kit, HERE, nub(kit, (0.09, 0.09, 0.09), 14), red, (0, -0.49, 0.93), tint=0.7)
    shift(kit, 0, -0.12)
