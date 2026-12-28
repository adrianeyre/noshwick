"""A slatted wooden compost bin, full to the top, with a fork stuck in it."""

import math
import random

from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

from garden import compost, leaf, leaf_skin, stem
from kit import metal, paint, wood
from shop import put, spot, stock


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(7)
    oak, dark = wood("#c99556"), wood("dark oak")
    for x in (-1, 1):
        for y in (-1, 1):
            kit.add(kit.box((0.13, 0.13, 1.12), 0.024), dark, at=(x * 0.735, y * 0.735, 0.56))
    for k in range(5):
        z = 0.15 + 0.205 * k
        for side in (-1, 1):
            if side > 0 or k < 4:
                kit.add(kit.box((1.62, 0.055, 0.165), 0.016, 2, bend=0.006), oak, at=(0, side * 0.81, z), turn=(0, shuffle.uniform(-0.7, 0.7), 0))
            kit.add(kit.box((0.055, 1.5, 0.165), 0.016, 2, bend=0.006), oak, at=(side * 0.81, 0, z), turn=(shuffle.uniform(-0.7, 0.7), 0, 0))
    # The heap.
    heap = [((0, 0, 0.55), (1.52, 1.52, 1.0)), ((0.1, 0.12, 0.9), (1.15, 1.1, 0.5)), ((-0.3, -0.25, 0.86), (0.8, 0.8, 0.42)), ((0.4, -0.3, 0.86), (0.6, 0.6, 0.36))]
    kit.add(kit.box((1.55, 1.55, 0.68), 0.04, 2), compost("#6b452f", "#94694a"), at=(0, 0, 0.39), density=0.6, tint=0.5)
    pile = kit.blob(heap, 0.05, 5, kit.pick(2200, 700, 200))
    pile = kit.add(pile, compost("#6b452f", "#94694a"), density=0.7, tint=0.5)


    tree = BVHTree.FromPolygons([v.co for v in pile.data.vertices], [tuple(p.vertices) for p in pile.data.polygons])

    def ground(x, y):
        point, normal, _, _ = tree.ray_cast(Vector((x, y, 3)), Vector((0, 0, -1)))
        return point, normal

    # Cut leaves, peel and an apple core or two.
    looks = [("#5d9f3b", "#7ab644"), ("#c98a35", "#e8b04e"), ("#4a8b38", "#62a33b"), ("#b5562f", "#d98245")]
    places = [[] for _ in looks]
    for i in range(kit.pick(110, 60, 26)):
        a, r = i * 2.4, 0.64 * math.sqrt((i + 0.5) / kit.pick(110, 60, 26))
        point, normal = ground(r * math.cos(a), r * math.sin(a))
        way = (normal + Vector([shuffle.uniform(-0.3, 0.3) for _ in range(3)])).normalized().to_track_quat("Z", "Y").to_matrix().to_4x4()
        places[i % 4].append(Matrix.Translation(point + normal * 0.02) @ way @ Matrix.Rotation(shuffle.uniform(0, 6), 4, "Z") @ Matrix.Scale(shuffle.uniform(0.16, 0.25), 4))

    def one(base, look):
        data, mask = leaf(kit, 0.34, 0.25, 0.2)
        kit.add(data, leaf_skin(*look), mask=mask, matrix=base, tint=0.5, density=0.7)

    for look, some in zip(looks, places):
        stock(kit, lambda base, look=look: one(base, look), some)
    for x, y, colour in ((-0.32, -0.42, "barn red"), (0.42, -0.36, "sunshine"), (-0.45, 0.3, "pumpkin")):
        point, _ = ground(x, y)
        kit.add(kit.ball((0.19, 0.19, 0.17), 20), paint(colour, 0.35, edges=0), at=point + Vector((0, 0, 0.05)), tint=0.6)
        kit.add(stem(kit, [point + Vector((0, 0, 0.12)), point + Vector((0.02, 0, 0.17))], 0.012), dark)
    # The fork leans on the back.
    fork = spot((0.28, 0.25, 0.98), (-14, 8, 0))
    put(kit, fork, kit.rod(0.034, 0.36, 14), wood("oak"), (0, 0, 0.22))
    put(kit, fork, kit.lathe([(0.04, -0.06), (0.045, 0.06), (0.0, 0.07)], 16), metal("#c4ccd2", 0.34, 0.5), (0, 0, 0.06))
    put(kit, fork, kit.rod(0.036, 0.26, 16), paint("barn red", 0.35), (0, 0, 0.42), (0, 90, 0))
