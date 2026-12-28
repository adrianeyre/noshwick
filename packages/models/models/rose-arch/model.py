"""A white wooden arch covered in climbing roses."""

import math
import random

from mathutils import Matrix, Vector

from garden import petal, thatch
from kit import wood
from shop import stock

POST, SPRING, RISE = 1.22, 2.0, 1.05


def along(share):
    """A point on the middle of the arch and the way out of it. share goes from 0 at one foot to 1 at the other."""
    side, over = 2 * SPRING, math.pi * (POST + RISE) / 2
    way = share * (side + over)
    if way < SPRING:
        return Vector((-POST, 0, way)), Vector((-1, 0, 0))
    if way > SPRING + over:
        return Vector((POST, 0, side + over - way)), Vector((1, 0, 0))
    a = math.pi * (way - SPRING) / over
    return Vector((-POST * math.cos(a), 0, SPRING + RISE * math.sin(a))), Vector((-math.cos(a) * RISE, 0, math.sin(a) * POST)).normalized()


def rose(kit, base, colours):
    """Rings of petals around a bud, closed in the middle and open outside."""
    kit.double_sided = True
    for ring, (count, r, high, lean) in enumerate(kit.pick(((3, 0.03, 0.085, 0.1), (4, 0.055, 0.085, 0.35), (5, 0.085, 0.07, 0.8), (6, 0.115, 0.045, 1.25)), ((4, 0.045, 0.085, 0.2), (6, 0.11, 0.05, 1.1)), ((5, 0.11, 0.07, 0.8),))):
        n = kit.pick(4, 3, 2)
        for i in range(count):
            vertices, mask = [], []
            for row in range(3):
                share = row / 2
                for k in range(n + 1):
                    u = 2 * k / n - 1
                    a = 2 * math.pi * i / count + ring * 0.6 + u * math.pi / count * 1.35
                    reach = r * (0.35 + 0.65 * share) + lean * 0.022 * share * share
                    vertices.append((reach * math.cos(a), reach * math.sin(a), high * share * (1 - 0.28 * u * u) - 0.02 * lean * share + 0.012))
                    mask.append(min(1, 0.25 * ring + 0.35 * share))
            faces = [(j * (n + 1) + k, j * (n + 1) + k + 1, (j + 1) * (n + 1) + k + 1, (j + 1) * (n + 1) + k) for j in range(2) for k in range(n)]
            data = kit.mesh(vertices, faces)
            if sum(f.normal.z for f in data.polygons) < 0:
                data.flip_normals()
            values = [mask[min(range(len(vertices)), key=lambda m: (Vector(vertices[m]) - v.co).length_squared)] for v in data.vertices]
            kit.add(data, petal(*colours, 0.0, 0.9), mask=values, matrix=base, tint=0.35 + 0.1 * ring, density=1.6)


def build(kit):
    shuffle = random.Random(11)
    white = wood("cream", painted=True)
    for y in (-0.42, 0.42):
        for x in (-1, 1):
            kit.add(kit.box((0.13, 0.13, SPRING), 0.022), white, at=(x * POST, y, SPRING / 2), tint=0.5)
        steps = kit.pick(22, 14, 8)
        outer = [((POST + 0.065) * math.cos(math.pi * i / steps), SPRING - 0.01 + (RISE + 0.065) * math.sin(math.pi * i / steps)) for i in range(steps + 1)]
        inner = [((POST - 0.065) * math.cos(math.pi * i / steps), SPRING - 0.01 + (RISE - 0.065) * math.sin(math.pi * i / steps)) for i in range(steps, -1, -1)]
        for i in range(steps):
            a, b = outer[i], outer[i + 1]
            c, d = inner[steps - i - 1], inner[steps - i]
            kit.add(kit.plate([a, b, c, d], 0.1, 0.006, 1), white, at=(0, y, 0), tint=0.5, density=0.7)
    # Rungs across, and lattice on the sides.
    for i in range(23):
        at, out = along(0.05 + 0.9 * i / 22)
        turn = math.degrees(math.atan2(out.x, out.z))
        kit.add(kit.box((0.06, 0.84, 0.035), 0.008, 1), white, at=at, turn=(0, turn, 0), density=0.6)
    for x in (-1, 1):
        for y in (-0.21, 0, 0.21):
            kit.add(kit.box((0.03, 0.04, SPRING - 0.1), 0.006, 1), white, at=(x * POST, y, SPRING / 2), density=0.6)
    # Climbing leaves, thicker towards the top.
    places = []
    count = kit.pick(1150, 430, 190)
    for i in range(count):
        share = (i + shuffle.random()) / count
        thick = 0.35 + 0.65 * math.sin(math.pi * share)
        if shuffle.random() > 0.35 + thick * 0.75:
            continue
        at, out = along(min(1, max(0, 0.02 + 0.96 * share)))
        a = shuffle.uniform(-1.9, 1.9) if shuffle.random() < 0.85 else shuffle.uniform(1.9, 4.38)
        side = Vector((0, math.sin(a), 0)) + out * math.cos(a)
        point = at + Vector((0, math.sin(a) * 0.5, 0)) + out * (math.cos(a) * (0.1 + 0.08 * thick) + 0.03)
        if point.z < 0.12:
            continue
        places.append((point, side, 0.25 + 0.4 * max(0, side.z) + 0.25 * point.z / 3.2))
    thatch(kit, shuffle, places, kit.pick(0.19, 0.27, 0.36), wide=0.38, lift=0.6, droop=0.9)
    heads = [[], [], []]
    count = kit.pick(92, 86, 58)
    for i in range(count):
        share = 0.05 + 0.9 * (i + shuffle.random()) / count
        at, out = along(share)
        a = ((i * 0.618) % 1 * 2 - 1) * 1.75
        side = (Vector((0, math.sin(a), 0)) + out * math.cos(a)).normalized()
        point = at + Vector((0, math.sin(a) * 0.53, 0)) + out * (math.cos(a) * 0.18 + 0.05)
        turn = (side + Vector((0, 0, 0.25))).to_track_quat("Z", "Y").to_matrix().to_4x4()
        heads[i % 3].append(Matrix.Translation(point) @ turn @ Matrix.Rotation(shuffle.uniform(0, 6), 4, "Z") @ Matrix.Scale(shuffle.uniform(0.85, 1.2), 4))
    for look, some in zip((("#b8232f", "#e8545a"), ("#e8748c", "#ffc4cc"), ("#f0c890", "#fff3df")), heads):
        stock(kit, lambda base, look=look: rose(kit, base, look), some)
