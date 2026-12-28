"""A playground slide: a wavy yellow chute, a ladder with red rungs and a small roof."""

import math

from kit import metal, paint, plain, wood
from mathutils import Matrix
from school import bar, base_plate


def build(kit):
    yellow, red, blue, steel = paint("sunshine", 0.28), paint("barn red", 0.32), paint("sky", 0.32), metal("steel", 0.28)
    top = 1.72
    # The chute runs to the front. Its cross-section is a flat bed with a rounded wall on each side.
    path = [(0.62, top), (0.42, top), (0.1, 1.56), (-0.35, 1.18), (-0.72, 0.98), (-1.1, 0.72), (-1.45, 0.38), (-1.72, 0.25), (-1.96, 0.25)]
    along = kit.pick(44, 22, 11)
    line = kit.curve([(0, y, z) for y, z in path], along)
    side = [(0.37, 0.0), (0.42, 0.02), (0.45, 0.08), (0.455, 0.25), (0.475, 0.275), (0.505, 0.275), (0.52, 0.25), (0.515, 0.04), (0.48, -0.03), (0.42, -0.055)]
    if kit.detail == "low":
        side = [side[i] for i in (0, 2, 3, 5, 7, 9)]
    ring = side + [(-x, z) for x, z in reversed(side)]
    vertices, faces = [], []
    for i, p in enumerate(line):
        way = (line[min(i + 1, along)] - line[max(i - 1, 0)]).normalized()
        up_y, up_z = way.z, -way.y
        for x, z in ring:
            vertices.append((x, p.y + up_y * z, p.z + up_z * z))
    count = len(ring)
    for i in range(along):
        faces += [(i * count + a, i * count + (a + 1) % count, (i + 1) * count + (a + 1) % count, (i + 1) * count + a) for a in range(count)]
    faces += [tuple(range(count)), tuple(along * count + a for a in reversed(range(count)))]
    data = kit.triangulated(kit.mesh(vertices, faces))
    data.set_sharp_from_angle(angle=math.radians(50))
    kit.add(data, yellow, tint=0.5, grain=1)
    # The platform, its posts and a small roof.
    kit.add(kit.box((1.2, 0.86, 0.09), 0.03, 3), wood("oak"), at=(0, 0.98, top - 0.06), tint=0.5)
    for x in (-0.6, 0.6):
        for y in (0.58, 1.38):
            bar(kit, [(x, y, 0.02), (x, y, 2.6)], 0.055, blue, segments=20)
            base_plate(kit, x, y, 0.13)
            kit.add(kit.ball((0.13,) * 3, 18), red, at=(x, y, 2.62), tint=0.6)
        # Rails at the sides.
        for z in (2.02, 2.28):
            bar(kit, [(x, 0.58, z), (x, 1.38, z)], 0.03, red)
        bar(kit, [(x, 0.6, 0.5), (x, 1.36, 1.3)], 0.026, steel)
        # The ladder leans out behind.
        s = math.copysign(1, x)
        bar(kit, [(s * 0.4, 1.96, 0.02), (s * 0.4, 1.5, top + 0.06), (s * 0.42, 1.44, 2.1), (s * 0.5, 1.4, 2.28)], 0.036, blue, along=20, segments=16)
    for i in range(6):
        share = (i + 0.7) / 6.4
        bar(kit, [(-0.4, 1.96 - 0.46 * share, 0.04 + top * share), (0.4, 1.96 - 0.46 * share, 0.04 + top * share)], 0.036, red, tint=0.4 + 0.05 * i)
    # A roof like an open book, with cream edges.
    for way in (-1, 1):
        slope = Matrix.Translation((0, 0.98, 2.99)) @ Matrix.Rotation(math.radians(way * 27), 4, "Y")
        kit.add(kit.box((0.83, 1.16, 0.06), 0.024, 3), red, matrix=slope @ Matrix.Translation((way * 0.4, 0, -0.03)), tint=0.55)
        for y in (-0.585, 0.585):
            kit.add(kit.box((0.83, 0.04, 0.09), 0.016, 2), paint("cream", 0.35), matrix=slope @ Matrix.Translation((way * 0.4, y, -0.03)), tint=0.6)
    kit.add(kit.rod(0.05, 1.22, 20, 0.014), paint("cream", 0.35), at=(0, 0.98, 2.98), turn=(90, 0, 0), tint=0.6)
    # Legs below the chute.
    for x in (-0.4, 0.4):
        bar(kit, [(x * 1.12, -0.72, 0.02), (x, -0.66, 0.92)], 0.04, blue)
        base_plate(kit, x * 1.12, -0.72, 0.1)
        bar(kit, [(x, -1.78, 0.02), (x, -1.78, 0.22)], 0.04, blue)
        base_plate(kit, x, -1.78, 0.1)
