"""An old iron anchor, set up on a stone block with its chain."""

import math

from city import stone
from harbour import steelwork, torus
from kit import paint
from mathutils import Matrix, Vector


def build(kit):
    iron = steelwork("#46536e", 0.5)
    kit.add(kit.box((1.7, 0.9, 0.2), 0.05, 3), stone("#cbbfa9"), at=(0, 0, 0.1), tint=0.4)
    kit.add(kit.box((1.36, 0.64, 0.17), 0.045, 3), stone("#dccfb8"), at=(0, 0, 0.27), tint=0.6)
    # The shank, with a crown and two arms that curve up to broad flukes.
    kit.add(kit.tube([(0, 0, 0.34), (0, 0, 1.2), (0, 0, 2.02)], [0.115, 0.095, 0.08], 20, 6), iron, tint=0.5)
    arm = [(0.0, 0.44), (0.3, 0.47), (0.58, 0.62), (0.78, 0.86), (0.86, 1.08)]
    for side in (-1, 1):
        kit.add(kit.tube([(side * x, 0, z) for x, z in arm], [0.135, 0.125, 0.11, 0.085, 0.05], 20, kit.pick(18, 14, 20)), iron, tint=0.5)
        fluke = [(0.0, 0.26), (0.14, 0.08), (0.17, -0.12), (0.07, -0.2), (-0.07, -0.2), (-0.17, -0.12), (-0.14, 0.08)]
        kit.add(kit.plate(fluke, 0.075, 0.025, 3), iron, matrix=Matrix.Translation((side * 0.78, 0, 0.93)) @ Matrix.Rotation(math.radians(side * 26), 4, "Y") @ Matrix.Rotation(math.radians(90), 4, "Z"), tint=0.62)
    kit.add(kit.ball((0.34, 0.27, 0.27), 24), iron, at=(0, 0, 0.44), tint=0.55)
    # The stock, a crossbar with a ball at each end.
    kit.add(kit.box((0.25, 0.25, 0.16), 0.04, 3), iron, at=(0, 0, 1.68), tint=0.6)
    kit.add(kit.tube([(-0.62, 0, 1.68), (0.62, 0, 1.68)], [0.055, 0.055], 16, 2), paint("barn red", 0.4, edges=0.5), tint=0.5)
    for side in (-1, 1):
        kit.add(kit.ball((0.17, 0.17, 0.17), 20), iron, at=(side * 0.64, 0, 1.68), tint=0.6)
    ring = Matrix.Translation((0, 0, 2.12)) @ Matrix.Rotation(math.pi / 2, 4, "X")
    torus(kit, ring, 0.14, 0.038, iron, 36, 12, tint=0.65)
    # The chain hangs from the ring and lies round the foot. Every other link is turned.
    path = kit.curve([(0.06, -0.1, 2.0), (0.17, -0.17, 1.6), (0.21, -0.2, 1.1), (0.16, -0.24, 0.62), (0.02, -0.33, 0.42), (-0.24, -0.39, 0.3), (-0.5, -0.37, 0.26), (-0.72, -0.36, 0.24)], 200)
    length = [0.0]
    for a, b in zip(path, path[1:]):
        length.append(length[-1] + (b - a).length)
    long, thick = kit.pick(0.115, 0.115, 0.16), 0.021
    count = int(length[-1] / long)
    link = [(0.072 * math.cos(a) , (0.05 if math.sin(a) > 0 else -0.05) + 0.04 * math.sin(a)) for a in [2 * math.pi * (i + 0.5) / 12 for i in range(12)]]
    from harbour import loft

    steel = paint("steel", 0.35, 0.55)
    # The middle of a link is narrower than its length.
    first = loft(kit, [(x * 0.72, y, 0) for x, y in link], thick * kit.pick(1, 1, 1.4), steel, 8, closed=True, matrix=Matrix.Translation((0, 0, -40)), tint=0.55)
    first["template"] = True
    back = Matrix.Translation((0, 0, 40))
    places = []
    for i in range(count):
        want = (i + 0.5) * long
        k = next(j for j in range(1, len(length)) if length[j] >= want)
        p, way = path[k], (path[k] - path[k - 1]).normalized()
        side = way.cross(Vector((0.3, 1, 0.2))).normalized()
        turned = Matrix((side, way, side.cross(way))).transposed().to_4x4()
        places.append(Matrix.Translation(p) @ turned @ Matrix.Rotation(math.pi / 2 * (i % 2), 4, "Y") @ back)
    kit.repeat(first, places)
