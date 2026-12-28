"""A thick striped rug, rolled up and tied with two ribbons."""

import math

from mathutils import Matrix

from bedroom import bands
from kit import plain


def build(kit):
    long, thick, turns = 3.62, 0.062, 4.2
    count = kit.steps(170, 40)
    points = []
    for i in range(count + 1):
        share = i / count
        angle = 2 * math.pi * turns * share
        points.append((angle, 0.07 + (0.335 - 0.07) * share))
    # One spiral strip of cloth, as wide as the rug, with its thickness.
    vertices = []
    for angle, r in points:
        c, s = math.cos(angle - 0.9), math.sin(angle - 0.9)
        for x in (-long / 2, long / 2):
            for reach in (r, r + thick):
                vertices.append((x, reach * c, reach * s))
    faces = []
    for i in range(count):
        a, b = i * 4, i * 4 + 4
        faces += [(a + 1, b + 1, b + 3, a + 3), (a, a + 2, b + 2, b), (a, b, b + 1, a + 1), (a + 2, a + 3, b + 3, b + 2)]
    faces += [(0, 1, 3, 2), (count * 4, count * 4 + 2, count * 4 + 3, count * 4 + 1)]
    data = kit.mesh(vertices, faces)
    data.set_sharp_from_angle(angle=math.radians(50))
    kit.add(data, bands("#c9574a", "#f3e2c6", 0.62, 0.42, 0), at=(0, 0, 0.405), tint=0.55, grain=0)
    # The loose edge along the outside, with a tasselled fringe at both ends.
    fringe = plain("cream", 0.9, 30.0, 0.001)
    angle, r = points[-1]
    kit.add(kit.tube([(-long / 2, (r + thick / 2) * math.cos(angle - 0.9), 0.405 + (r + thick / 2) * math.sin(angle - 0.9)), (long / 2, (r + thick / 2) * math.cos(angle - 0.9), 0.405 + (r + thick / 2) * math.sin(angle - 0.9))], [0.036, 0.036], segments=12, along=2), fringe, tint=0.6)
    if kit.detail != "low":
        tassel = kit.tube([(0, 0, 0), (0.05, 0, -0.006), (0.105, 0, -0.03)], [0.016, 0.02, 0.012], segments=7, along=3)
        spots = []
        total = kit.pick(64, 40, 0)
        for i in range(total):
            angle, r = points[round(count * (0.12 + 0.88 * (i / total) ** 0.7))]
            y, z = (r + thick / 2) * math.cos(angle - 0.9), 0.405 + (r + thick / 2) * math.sin(angle - 0.9)
            for side in (-1, 1):
                spots.append(Matrix.Translation((side * (long / 2 - 0.01), y, z)) @ Matrix.Rotation(0 if side > 0 else math.pi, 4, "Z"))
        master = kit.add(tassel, fringe, matrix=spots[0], tint=0.6)
        kit.repeat(master, [spot @ spots[0].inverted() for spot in spots[1:]])
    for x in (-0.95, 0.95):
        ribbon = plain("sky", 0.6)
        kit.add(kit.lathe([(0.39, -0.055), (0.418, -0.05), (0.418, 0.05), (0.39, 0.055)], 56, sharp=50), ribbon, at=(x, 0, 0.412), turn=(0, 90, 0), tint=0.55)
        for way in (-1, 1):
            loop = kit.ball((0.24, 0.16, 0.06), 20)
            for vertex in loop.vertices:
                vertex.co.y *= 0.45 + 0.75 * (vertex.co.x / 0.24 + 0.5)
            kit.add(loop, ribbon, at=(x + way * 0.12, -0.1, 0.815), turn=(14, 0, 0 if way > 0 else 180), tint=0.6)
        kit.add(kit.ball((0.1, 0.1, 0.08), 16), ribbon, at=(x, -0.1, 0.825), tint=0.7)
