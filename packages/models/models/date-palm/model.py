"""A date palm with a ringed trunk, arching leaves and hanging bunches of dates."""

import math
import random

from garden import leaf_skin
from kit import plain, wood
from mathutils import Matrix, Vector
from shop import HERE, put, spot, stock
from snow import nub


def frond(kit, b, long=1.75):
    """A leaf of many narrow leaflets on a bending rib that starts along +x."""
    green = leaf_skin("#3f7f3a", "#79b04a", roughness=0.6)
    curve = lambda t: Vector((long * (t - 0.12 * t * t), 0, long * (0.42 * t - 0.92 * t * t)))
    rows = kit.pick(12, 8, 4)
    put(kit, b, kit.tube([tuple(curve(i / rows)) for i in range(rows + 1)], [0.035, 0.012], 6, rows), plain("#9aa84a", 0.6), tint=0.5)
    pairs = kit.pick(17, 11, 5)
    for i in range(pairs):
        t = 0.14 + 0.86 * i / (pairs - 1)
        root, way = curve(t), (curve(min(1, t + 0.03)) - curve(t - 0.03)).normalized()
        reach = 0.56 * math.sin(math.pi * min(1.0, 0.2 + 0.74 * t)) ** 0.8 + 0.06
        for side in (-1, 1):
            out = (way * 0.72 + Vector((0, side, 0)) * 0.85 + Vector((0, 0, -0.12))).normalized()
            tip = root + out * reach + Vector((0, 0, -0.18 * reach))
            wide = way * long / pairs * kit.pick(0.36, 0.4, 0.55)
            mid = root + out * reach * 0.45 + Vector((0, 0, 0.03))
            data = kit.mesh([tuple(root - wide * 0.6), tuple(root + wide * 0.6), tuple(mid + wide), tuple(mid - wide), tuple(tip)], [(0, 1, 2, 3), (3, 2, 4)])
            if data.polygons[0].normal.z < 0:
                data.flip_normals()
            put(kit, b, data, green, tint=0.35 + 0.4 * ((i * 0.618) % 1), density=0.9)


def build(kit):
    shuffle = random.Random(3)
    kit.double_sided = True
    bark = wood("#a9794a")
    high = 3.9
    lean = lambda z: 0.16 * (z / high) ** 2 * 1.2
    rings = kit.pick(17, 17, 7)
    for i in range(rings):
        z0, step = high * i / rings, high / rings
        r = 0.24 - 0.07 * i / rings + (0.07 * (1 - i / 3) if i < 3 else 0)
        put(kit, spot((lean(z0), 0, z0), (0, 2, i * 37)), kit.lathe([(0.0, 0.0), (r * 0.86, 0.0), (r * 1.13, step * 0.9), (r * 0.95, step * 1.06), (0.0, step * 1.06)], kit.pick(18, 12, 10), sharp=50), bark, tint=0.35 + 0.3 * (i % 2))
    top = Vector((lean(high), 0, high))
    put(kit, spot(tuple(top)), kit.ball((0.42, 0.42, 0.5), 18), bark, (0, 0, 0.05), tint=0.4)
    places = []
    count = kit.pick(17, 15, 10)
    for i in range(count):
        ring = 0 if i < count * 0.42 else 1
        pitch = (-34 if ring == 0 else -2) + shuffle.uniform(-7, 7)
        places.append(Matrix.Translation(top + Vector((0, 0, 0.16 + 0.14 * (1 - ring)))) @ Matrix.Rotation(i * 2.39996, 4, "Z") @ Matrix.Rotation(math.radians(pitch), 4, "Y") @ Matrix.Scale(0.8 if ring == 0 else 0.93, 4))
    stock(kit, lambda b: frond(kit, b), places)
    # Bunches of dates hang from yellow stalks.
    date = plain("#a9532c", 0.35)
    for i in range(kit.pick(4, 4, 3)):
        a = 0.5 + i * 2 * math.pi / kit.pick(4, 4, 3)
        out = Vector((math.cos(a), math.sin(a), 0))
        end = top + out * 0.42 + Vector((0, 0, -0.28))
        put(kit, HERE, kit.tube([tuple(top + out * 0.1 + Vector((0, 0, 0.08))), tuple(top + out * 0.36 + Vector((0, 0, 0.08))), tuple(end)], [0.026, 0.02], 8, 8), plain("sunshine", 0.6), tint=0.5)
        places = [spot(tuple(end + Vector((0.12 * math.cos(k * 2.4) * math.sqrt(k / 22), 0.12 * math.sin(k * 2.4) * math.sqrt(k / 22), -0.42 * ((k * 0.618) % 1) + 0.04))), (0, 0, k * 40)) for k in range(kit.pick(22, 14, 5))]
        stock(kit, lambda b: put(kit, b, nub(kit, (0.085 * kit.pick(1, 1.2, 1.8), 0.085 * kit.pick(1, 1.2, 1.8), 0.13 * kit.pick(1, 1.2, 1.8)), 8), date, tint=0.5), places)
