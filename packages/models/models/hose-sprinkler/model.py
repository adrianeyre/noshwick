"""A coiled garden hose that rears up to spray water to the front."""

import math

from mathutils import Matrix, Vector

from garden import brass
from kit import material, paint, plain
from shop import put, spot


@material
def hose_skin(n, colour="leaf", stripe="#f6e27a"):
    """The mask is the way round the hose."""
    way = n.attribute("mask")
    line = n.smooth(n.math("ABSOLUTE", n.math("SUBTRACT", n.math("PINGPONG", n.math("MULTIPLY", way, 2.0), 1.0), 0.5)), 0.12, 0.17)
    return n.finish(n.mix(line, stripe, colour), 0.42, creases=0.6)


def hose(kit, points, radius, along, around):
    """A hose along a line of points, with stripes that follow it."""
    count, n = kit.pick(*along), kit.pick(*around)
    path = kit.curve(points, count)
    vertices, side = [], None
    mask = []
    for i, p in enumerate(path):
        heading = (path[min(i + 1, count)] - path[max(i - 1, 0)]).normalized()
        side = heading.orthogonal().normalized() if side is None else side
        side = (side - heading * side.dot(heading)).normalized()
        other = heading.cross(side)
        for k in range(n):
            a = 2 * math.pi * k / n
            vertices.append(tuple(p + side * radius * math.cos(a) + other * radius * math.sin(a)))
            mask.append(2 * min(k, n - k) / n)
    faces = [(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(count) for k in range(n)]
    data = kit.mesh(vertices, faces)
    # The points keep their order, because none of them meet.
    kit.add(data, hose_skin(), mask=mask, tint=0.5, density=0.8, grain=0)


def build(kit):
    gold, r = brass(), 0.105
    points = []
    # Two flat turns, a smaller one on top of them, then up through the middle.
    for i in range(40):
        a = math.radians(-60 + 30 * i)
        share = i / 36
        out = 0.87 - 0.2 * min(1, max(0, (share - 0.18) / 0.14)) - 0.24 * max(0, (share - 0.52) / 0.48)
        up = r + 0.19 * min(1, max(0, (share - 0.52) / 0.12)) + max(0, i - 33) * 0.02 + max(0, i - 33) ** 2 * 0.0066
        points.append((out * math.cos(a), out * math.sin(a), up))
    points += [(0.2, 0.34, 0.83), (0.07, 0.36, 1.0), (0.0, 0.29, 1.16), (0.0, 0.16, 1.29), (0.0, 0.0, 1.38), (0.0, -0.17, 1.43), (0.0, -0.34, 1.45)]
    hose(kit, points, r, (230, 110, 64), (18, 10, 6))
    # The nozzle points to the front and a little up.
    base = spot((0, -0.32, 1.445), (98, 0, 0))
    put(kit, base, kit.lathe([(0.0, -0.06), (0.125, -0.06), (0.14, -0.04), (0.14, 0.05), (0.12, 0.07), (0.0, 0.07)], 32, sharp=45), gold, tint=0.5)
    put(kit, base, kit.lathe([(0.0, 0.06), (0.1, 0.06), (0.115, 0.12), (0.1, 0.3), (0.12, 0.38), (0.15, 0.42), (0.15, 0.47), (0.13, 0.49), (0.095, 0.49), (0.08, 0.44), (0.0, 0.44)], 36, sharp=45), paint("barn red", 0.3, edges=0.5), tint=0.6)
    if kit.detail != "low":
        ridge = put(kit, base, kit.box((0.025, 0.03, 0.17), 0.01, 2), paint("barn red", 0.3, edges=0.5), (0, 0.108, 0.21), tint=0.8)
        kit.repeat(ridge, [base @ Matrix.Rotation(2 * math.pi * i / 10, 4, "Z") @ base.inverted() for i in range(1, 10)])
    # The other end has a brass tap fitting.
    start, onward = Vector(points[0]), Vector(points[1])
    way = (start - onward).normalized().to_track_quat("Z", "Y").to_matrix().to_4x4()
    kit.add(kit.lathe([(0.0, -0.09), (0.12, -0.09), (0.13, -0.07), (0.13, 0.0), (0.1, 0.03), (0.1, 0.1), (0.07, 0.11), (0.0, 0.11)], 28, sharp=45), gold, matrix=Matrix.Translation(start) @ way, tint=0.6)
