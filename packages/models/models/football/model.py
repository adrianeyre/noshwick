"""A leather football of twenty cream hexagons and twelve orange pentagons, each a padded panel of its own."""

import itertools
import math

from mathutils import Vector

from kit import material

GOLDEN = (1 + math.sqrt(5)) / 2
RADIUS = 0.45
# A football is an icosahedron with its corners cut off.
CORNERS = [Vector(p) for a in (-1, 1) for b in (-GOLDEN, GOLDEN) for p in ((0, a, b), (a, b, 0), (b, 0, a))]


@material
def leather(n, colour):
    at = n.attribute("local", vector=True)
    seam = n.attribute("mask")
    grain = n.noise(at, 55.0, 3.0)
    shade = n.mix(n.smooth(n.noise(at, 3.0, 3.0), 0.45, 0.75, 0.0, 0.25), colour, n.darker(colour, 0.75))
    shade = n.mix(n.smooth(seam, 0.8, 1.0, 0.0, 0.8), shade, n.darker(shade, 0.4))
    return n.finish(shade, 0.48, height=grain, bump=0.001, creases=0.0)


def around(points):
    """The points of a flat shape in order round its middle, and that middle."""
    middle = sum(points, Vector()) / len(points)
    first = (points[0] - middle).normalized()
    second = middle.normalized().cross(first)
    return middle, sorted(points, key=lambda p: math.atan2((p - middle).dot(second), (p - middle).dot(first)))


def panel(kit, points):
    """A padded panel on the ball, and how near to its seam each of its points is."""
    middle, outline = around(points)
    rings, parts = kit.pick(7, 4, 1), kit.pick(5, 3, 1)
    edge = [a.lerp(b, i / parts) for a, b in zip(outline, outline[1:] + outline[:1]) for i in range(parts)]
    # Closer together towards the seam, where the panel turns down.
    shares = [1 - (1 - ring / rings) ** 1.6 for ring in range(1, rings + 1)]
    vertices, seam = [middle.normalized() * RADIUS], [0.0]
    for share in shares:
        for p in edge:
            sink = 0.022 * max(0.0, (share - 0.62) / 0.38) ** 2.4
            vertices.append(middle.lerp(p, share).normalized() * (RADIUS - sink))
            seam.append(share)
    count = len(edge)
    faces = [(0, 1 + i, 1 + (i + 1) % count) for i in range(count)]
    for ring in range(rings - 1):
        a, b = 1 + ring * count, 1 + (ring + 1) * count
        faces += [(a + i, b + i, b + (i + 1) % count, a + (i + 1) % count) for i in range(count)]
    data = kit.mesh([tuple(v) for v in vertices], faces)
    if data.vertices[0].normal.dot(middle) < 0:
        data.flip_normals()
    return data, seam


def build(kit):
    near = lambda a, b: abs((a - b).length - 2) < 0.01
    pentagons = [[(2 * p + q) / 3 for q in CORNERS if near(p, q)] for p in CORNERS]
    sides = [each for each in itertools.combinations(CORNERS, 3) if all(near(a, b) for a, b in itertools.combinations(each, 2))]
    hexagons = [[(2 * a + b) / 3 for a, b in itertools.permutations(each, 2)] for each in sides]
    # The top panel is tilted a little to the front, as a ball that has rolled to a stop would be.
    for index, points in enumerate(pentagons + hexagons):
        data, seam = panel(kit, points)
        kit.add(data, leather("pumpkin" if index < 12 else "cream"), at=(0, 0, RADIUS), turn=(14, 9, 0), tint=0.4 + 0.2 * (index % 3) / 2, mask=seam)
