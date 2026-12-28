"""Buckets of fresh flowers on wooden steps, under a small sign."""

import math
import random

from mathutils import Matrix, Vector

from kit import metal, paint, plain, wood
from plants import blade, greenery
from shop import HERE, globe, put, spot, stock, wrap


def bucket(kit, base):
    outline = [(0.0, 0.02), (0.135, 0.02), (0.14, 0.0), (0.15, 0.01), (0.19, 0.3), (0.205, 0.305), (0.205, 0.33), (0.185, 0.33), (0.18, 0.25), (0.0, 0.25)]
    put(kit, base, kit.lathe(outline if kit.detail != "low" else outline[1::2], kit.pick(26, 24, 32), sharp=40), metal("steel", 0.36, 0.7), tint=0.6)
    if kit.detail == "high":
        for z in (0.1, 0.2):
            put(kit, base, kit.ring(0.153 + 0.13 * z, 0.006, 22, 5), metal("steel", 0.36, 0.7), (0, 0, z), tint=0.7)


def upwards(data):
    """Turns a petal over if it faces down, or it would be baked as dark as its underside."""
    if sum(face.normal.z for face in data.polygons) < 0:
        data.flip_normals()
    return data


def bloom(kit, base, colour, middle, petals):
    """A flower that faces up, about 0.2 m across."""
    count = kit.pick(petals, max(5, petals // 2 + 2), 5)
    if kit.detail == "low":
        put(kit, base, wrap(kit, [(0.0, 0.035), (0.09, 0.012), (0.0, -0.03)], 6, 60), plain(colour, 0.6), tint=0.6)
    else:
        for i in range(count):
            a = 360 * i / count
            half = 0.21 / count
            # Folded along its middle, and lifted towards its tip.
            petal = [(0.015, 0, 0.006), (0.055, -half, 0.026), (0.092, -half * 0.8, 0.03), (0.105, 0, 0.026), (0.092, half * 0.8, 0.03), (0.055, half, 0.026), (0.06, 0, 0.014)]
            put(kit, base @ spot((0, 0, 0), (0, 0, a)), upwards(kit.mesh(petal, [(0, 1, 6), (1, 2, 6), (2, 3, 6), (3, 4, 6), (4, 5, 6), (5, 0, 6)])), plain(colour, 0.6), tint=0.45 + 0.3 * (i % 2), density=1.5)
    dot = kit.ball((0.06, 0.06, 0.045), 10) if kit.detail == "high" else wrap(kit, [(0.0, 0.024), (0.02, 0.018), (0.032, -0.006)], kit.pick(8, 7, 5), 180)
    put(kit, base, dot, plain(middle, 0.7, 60.0, 0.003), (0, 0, 0.022), tint=0.6)


def build(kit):
    kit.double_sided = True
    shuffle = random.Random(4)
    oak = wood("oak")
    # Three steps between two sides.
    steps = [(-0.45, 0.32), (-0.02, 0.62), (0.4, 0.92)]
    for y, z in steps:
        kit.add(kit.box((1.8, 0.44, 0.05), 0.014, 2), oak, at=(0, y, z - 0.025), tint=0.6)
        kit.add(kit.box((1.74, 0.035, 0.27), 0.01, 2), paint("leaf", 0.5), at=(0, y - 0.19, z - 0.18), tint=0.45)
    for x in (-0.84, 0.84):
        for y, z in ((-0.62, 0.3), (0.58, 0.9)):
            kit.add(kit.box((0.07, 0.07, z), 0.014, 2), wood("dark oak"), at=(x, y, z / 2), tint=0.5)
        kit.add(kit.box((0.05, 1.3, 0.07), 0.012, 2), wood("dark oak"), at=(x, 0, 0.1), tint=0.5)
        kit.add(kit.box((0.06, 0.07, 1.86), 0.014, 2), wood("dark oak"), at=(x, 0.63, 0.93), tint=0.55)
    kit.add(kit.box((1.74, 0.03, 0.84), 0.01, 1), oak, at=(0, 0.63, 0.44), tint=0.4)
    # The sign: a board with one big flower.
    kit.add(kit.box((1.84, 0.06, 0.34), 0.02, 3), paint("deep leaf", 0.4, edges=0.6), at=(0, 0.63, 1.68), tint=0.5)
    kit.add(kit.box((1.72, 0.03, 0.24), 0.012, 2), paint("cream", 0.45), at=(0, 0.6, 1.68), tint=0.6)
    for x, colour, middle in ((-0.55, "blossom", "sunshine"), (0.0, "barn red", "sunshine"), (0.55, "sunshine", "pumpkin")):
        bloom(kit, spot((x, 0.585, 1.68), (90, 0, 0), 1.15), colour, middle, 8)

    spots = [(x + (0.0 if level % 2 else 0.02), y, z) for level, (y, z) in enumerate(steps) for x in (-0.63, -0.21, 0.21, 0.63)]
    stock(kit, lambda b: bucket(kit, b), [spot(p, size=0.98) for p in spots])
    sorts = [("barn red", "sunshine", 9), ("sunshine", "#8a5423", 10), ("blossom", "sunshine", 8), ("cream", "sunshine", 10), ("pumpkin", "#7b4a2b", 9), ("#d9718f", "cream", 8)]
    heads = {i: [] for i in range(len(sorts))}
    stems, leaves = [], []
    for index, (x, y, z) in enumerate(spots):
        sort = (index * 5 + index // 4) % len(sorts)
        count = kit.pick(8, 7, 5)
        for i in range(count):
            # One in the middle and a ring around it, which leans out.
            ring = 0.0 if i == 0 else 1.0
            a = 2 * math.pi * i / (count - 1) + index
            out = ring * shuffle.uniform(0.13, 0.175)
            lean = Matrix.Translation((x + out * math.cos(a), y + out * math.sin(a), z + 0.5 + (0.07 if ring == 0 else 0) + shuffle.uniform(-0.03, 0.03)))
            tip = ring * shuffle.uniform(24, 42)
            heads[sort].append(lean @ Matrix.Rotation(a, 4, "Z") @ Matrix.Rotation(math.radians(tip), 4, "Y") @ Matrix.Rotation(shuffle.uniform(0, 6), 4, "Z") @ Matrix.Scale(shuffle.uniform(0.86, 1.05), 4))
        for i in range(kit.pick(7, 5, 3)):
            a = math.degrees(index + 2 * math.pi * i / kit.pick(7, 5, 3))
            leaves.append(spot((x, y, z + 0.26), (0, 0, a)) @ Matrix.Translation((0.05, 0, 0)) @ Matrix.Rotation(-math.radians(shuffle.uniform(42, 62)), 4, "Y"))
    for sort, places in heads.items():
        stock(kit, lambda b, s=sort: bloom(kit, b, *sorts[s]), places)

    def leaf(base):
        data, veins = blade(kit, 0.32, 0.1, 0.12, 0.35, 5, 0.3)
        kit.add(data, greenery(), mask=veins, matrix=base, tint=0.5)

    stock(kit, leaf, leaves)
    stock(kit, lambda b: put(kit, b, globe(kit, (0.34, 0.34, 0.34), 18), greenery("#356b33", "#5c9a3f"), tint=0.4), [spot((x, y, z + 0.32)) for x, y, z in spots])
