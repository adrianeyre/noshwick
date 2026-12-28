"""A clump of tulips in red, yellow and pink."""

import math
import random

from mathutils import Matrix, Vector

from garden import blade_leaf, compost, leaf_skin, outwards, stem
from kit import material
from shop import spot, stock


@material
def silk(n, colour, base):
    """The mask is 0 where a petal joins the stem."""
    shade = n.mix(n.smooth(n.attribute("mask"), 0.05, 0.4), base, colour)
    return n.finish(shade, 0.45, creases=0.35)


def bloom(kit, base, colours):
    """Six petals in two rings that make a cup."""
    if kit.detail == "low":
        rings = [(0.03, 0.0, 0.0), (0.09, 0.09, 0.5), (0.06, 0.2, 1.0)]
        vertices = [(r * math.cos(a), r * math.sin(a), z) for r, z, _ in rings for a in [math.pi / 3 * i for i in range(6)]]
        faces = [(k * 6 + i, k * 6 + (i + 1) % 6, k * 6 + 6 + (i + 1) % 6, k * 6 + 6 + i) for k in range(2) for i in range(6)]
        data = outwards(kit.mesh(vertices, faces))
        kit.add(data, silk(*colours), mask=[v.co.z / 0.2 for v in data.vertices], matrix=base, tint=0.5, density=1.6)
        return
    rows, across = kit.pick(6, 4, 3), kit.pick(4, 2, 2)
    for ring in range(2):
        for i in range(3):
            vertices, faces, mask = [], [], []
            for row in range(rows + 1):
                share = row / rows
                reach = (0.095 if ring else 0.082) * math.sin(math.pi * (0.1 + 0.6 * share)) + 0.004
                spread = 1.2 * math.sin(math.pi * min(1, 0.22 + 0.78 * share**0.9)) ** 0.6 if row < rows else 0.0
                for k in range(across + 1):
                    angle = spread * (k / across - 0.5) * 1.35
                    vertices.append((reach * math.cos(angle), reach * math.sin(angle), 0.21 * share + (0.008 if ring else 0)))
                    mask.append(share)
            for row in range(rows):
                for k in range(across):
                    a = row * (across + 1) + k
                    faces.append((a, a + 1, a + across + 2, a + across + 1))
            data = kit.mesh(vertices, faces)
            # Outwards.
            if sum(f.normal.x for f in data.polygons) < 0:
                data.flip_normals()
            values = [mask[min(range(len(vertices)), key=lambda j: (Vector(vertices[j]) - v.co).length_squared)] for v in data.vertices]
            kit.add(data, silk(*colours), mask=values, matrix=base @ spot(turn=(0, 0, i * 120 + ring * 60)), tint=0.35 + 0.3 * ring, density=1.6)


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(9)
    kit.add(kit.lathe([(0.0, 0.0), (0.42, 0.0), (0.44, 0.025), (0.36, 0.075), (0.18, 0.1), (0.0, 0.105)], 36, sharp=80), compost(), density=0.6, tint=0.5)
    places = [(0.0, 0.0), *[(0.17 * math.cos(a), 0.17 * math.sin(a)) for a in [i * 2 * math.pi / 5 + 0.3 for i in range(5)]], *[(0.32 * math.cos(a), 0.32 * math.sin(a)) for a in [i * 2 * math.pi / 9 for i in range(9)]]]
    looks = [("barn red", "#ffd36b"), ("sunshine", "#f08a2c"), ("blossom", "#fff0dc")]
    heads = [[], [], []]
    for i, (x, y) in enumerate(places):
        out = math.hypot(x, y)
        tall = 0.87 - out * 0.7 + shuffle.uniform(-0.04, 0.04)
        top = Vector((x * 1.16, y * 1.16, tall))
        kit.add(stem(kit, [(x * 0.8, y * 0.8, 0.05), (x * 0.95, y * 0.95, tall * 0.55), top], 0.018, (8, 5, 3), (6, 3, 2)), leaf_skin("#4f9139", "#7ab644"), tint=0.5, density=0.7)
        lean = Matrix.Rotation(shuffle.uniform(0, 6.28), 4, "Z")
        tilt = Vector((x * 0.55, y * 0.55, 1)).to_track_quat("Z", "Y").to_matrix().to_4x4()
        heads[i % 3].append(Matrix.Translation(top - Vector((0, 0, 0.012))) @ tilt @ lean)
    for look, matrices in zip(looks, heads):
        stock(kit, lambda base, look=look: bloom(kit, base, look), matrices)
    leaves = [[], []]
    for i in range(kit.pick(34, 26, 18)):
        angle, out = i * 2.4, 0.08 + 0.25 * math.sqrt(i / 34)
        leaves[i % 2].append(Matrix.Translation((out * math.cos(angle), out * math.sin(angle), 0.05)) @ Matrix.Rotation(angle + shuffle.uniform(-0.5, 0.5), 4, "Z") @ Matrix.Scale(shuffle.uniform(0.8, 1.08) * (1 - 0.35 * out), 4))
    for colours, bend, matrices in zip((("#3b7a35", "#5d9f3b"), ("#4a8b38", "#7ab644")), (0.28, 0.42), leaves):
        stock(kit, lambda base, colours=colours, bend=bend: blade_leaf(kit, base, 0.56, 0.12, colours, bend), matrices)
