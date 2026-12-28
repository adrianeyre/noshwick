"""A raised bed made of sleepers, with carrots, lettuces and a row of beans on canes."""

import math
import random

from mathutils import Matrix, Vector

from garden import compost, leaf, leaf_skin, petal, stem
from kit import paint, wood
from shop import put, spot, stock


def carrot(kit, base):
    put(kit, base, kit.lathe([(0.0, -0.05), (0.07, -0.03), (0.08, 0.03), (0.06, 0.07), (0.0, 0.075)], 16, sharp=80), paint("pumpkin", 0.5, edges=0), tint=0.6)
    for i in range(kit.pick(9, 7, 5)):
        data, mask = leaf(kit, 0.17, 0.35, 0.25)
        kit.add(data, leaf_skin("#4f9139", "#7ab644"), mask=mask, matrix=base @ spot((0, 0, 0.06), (0, -74 + (i % 3) * 14, i * 137), 0.36), tint=0.3 + 0.05 * i, shelter=0.4)


def lettuce(kit, base):
    for ring, (count, tilt, size, look) in enumerate(((7, 22, 0.3, ("#b5483f", "#8fae48")), (6, 46, 0.25, ("#5d9f3b", "#97c950")), (4, 70, 0.18, ("#8fc24d", "#c3de78")))):
        for i in range(count if kit.detail != "low" else 4):
            data, mask = leaf(kit, 0.45, 0.1, 0.3)
            kit.add(data, leaf_skin(*look), mask=mask, matrix=base @ spot((0, 0, 0.02 + 0.03 * ring), (0, -tilt, i * 360 / count + ring * 31), size), tint=0.4 + 0.1 * ring, shelter=0.5)


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(3)
    oak = wood("#c08a50")
    for k in range(2):
        z = 0.115 + 0.225 * k
        for side in (-1, 1):
            kit.add(kit.box((2.84 - 0.3 * k, 0.15, 0.215), 0.026, 3, bend=0.006), oak, at=(0, side * 0.75, z))
            kit.add(kit.box((0.15, 1.34 + 0.3 * k, 0.215), 0.026, 3, bend=0.006), oak, at=(side * 1.345, 0, z))
    kit.add(kit.box((2.6, 1.42, 0.36), 0.03, 1), compost(), at=(0, 0, 0.19), density=0.6)
    for y in (-0.45, 0.02, 0.5):
        kit.add(kit.blob([((x, y, 0.36), (0.55, 0.36, 0.13)) for x in [-1.05 + 0.3 * i for i in range(8)]], 0.04, 3, kit.pick(500, 200, 60)), compost(), density=0.6, tint=0.6)
    xs = [-1.02 + 0.34 * i for i in range(7)]
    stock(kit, lambda base: carrot(kit, base), [spot((x, -0.45 + shuffle.uniform(-0.03, 0.03), 0.42), (0, 0, shuffle.uniform(0, 360)), shuffle.uniform(0.85, 1.1)) for x in xs])
    stock(kit, lambda base: lettuce(kit, base), [spot((x, 0.02, 0.41), (0, 0, shuffle.uniform(0, 360)), shuffle.uniform(0.95, 1.12)) for x in [-0.95, -0.47, 0.0, 0.47, 0.95]])
    # Beans climb crossed canes.
    cane = wood("#d9b06a")
    canes = []
    for i in range(6):
        x = -1.05 + 0.42 * i
        lean = 0.13 * (1 if i % 2 else -1)
        a, b = Vector((x - lean, 0.5, 0.38)), Vector((x + lean, 0.5, 1.18))
        kit.add(kit.tube([a, b], [0.016, 0.015], 8, 1), cane, density=0.6)
        canes.append((a, b))
    kit.add(kit.rod(0.016, 2.44, 8, 0.004), cane, at=(0, 0.5, 1.08), turn=(0, 90, 0), density=0.6)
    leaves, pods, blooms = [], [], []
    per = kit.pick(20, 13, 8)
    for c, (a, b) in enumerate(canes):
        for i in range(per):
            share = (i + 0.4) / per
            angle = i * 2.4 + c
            point = a.lerp(b, share * 0.93) + Vector((0.05 * math.cos(angle), 0.05 * math.sin(angle), 0))
            leaves.append(Matrix.Translation(point) @ Matrix.Rotation(angle, 4, "Z") @ Matrix.Rotation(math.radians(shuffle.uniform(5, 40)), 4, "Y") @ Matrix.Scale(shuffle.uniform(0.17, 0.23) * kit.pick(1, 1.2, 1.45), 4))
            if i % 5 == 2 and kit.detail != "low":
                pods.append(Matrix.Translation(point + Vector((0.09 * math.cos(angle + 1), -0.07, -0.05))) @ Matrix.Rotation(angle, 4, "Z"))
            if i % 4 == 1:
                blooms.append(Matrix.Translation(point + Vector((0.08 * math.cos(angle + 2), -0.1 if i % 8 == 1 else 0.1, 0.02))))

    def one(base):
        data, mask = leaf(kit, 0.44, 0.25, 0.15)
        kit.add(data, leaf_skin("#3f8437", "#69aa40"), mask=mask, matrix=base, tint=0.5)

    stock(kit, one, leaves)
    stock(kit, lambda base: put(kit, base, stem(kit, [(0, 0, 0), (0.012, 0, -0.09), (0.0, 0, -0.19)], 0.017), leaf_skin("#6fae3e", "#97c950"), tint=0.7), pods)
    stock(kit, lambda base: put(kit, base, kit.ball((0.07, 0.07, 0.06), 10), petal("#ff9a7a", "barn red"), mask=0.6, tint=0.6), blooms)
