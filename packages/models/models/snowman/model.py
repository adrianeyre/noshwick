"""A snowman with a carrot nose, coal buttons, a hat, a scarf and twig arms."""

import math

from bedroom import bands
from kit import paint, plain, wood
from mathutils import Vector
from shop import HERE, put, spot
from snow import drift, snow


def lump(kit, middle, size, seed, triangles):
    balls = [(middle, size)] + [(Vector(middle) + way * size * 0.385, size * 0.25) for way in kit.on_surface(34, seed)]
    shape = kit.blob(balls, size * 0.018, 9, kit.pick(*triangles))
    for v in shape.vertices:
        v.co.z = max(0.0, v.co.z)
    kit.add(shape, snow(), tint=0.6)


def build(kit):
    lump(kit, (0, 0, 0.62), 1.4, 2, (4200, 1500, 300))
    lump(kit, (0, 0, 1.42), 0.98, 3, (3000, 1100, 220))
    lump(kit, (0, -0.02, 2.02), 0.7, 4, (2200, 800, 170))
    drift(kit, HERE, [((0, 0, 0.0), (1.8, 1.8, 0.34))] + [((0.74 * math.cos(a), 0.74 * math.sin(a), 0.02), (0.42 + 0.1 * (i % 3), 0.42 + 0.1 * (i % 3), 0.2)) for i, a in enumerate([i * math.pi / 5.5 for i in range(11)])], (1600, 600, 140), 0.035, smooth=14)
    coal = plain("charcoal", 0.5)
    for x, z in [(-0.12, 2.12), (0.12, 2.12)]:
        kit.add(kit.ball((0.09, 0.07, 0.1), 14), coal, at=(x, -0.335, z), tint=0.4)
    for x, z in [(-0.17, 1.92), (-0.1, 1.865), (0, 1.845), (0.1, 1.865), (0.17, 1.92)] if kit.detail != "low" else ():
        kit.add(kit.ball((0.055, 0.05, 0.05), 10), coal, at=(x, -0.342 + abs(x) * 0.25, z), tint=0.4)
    for i, z in enumerate((1.6, 1.38, 1.16)):
        kit.add(kit.ball((0.11, 0.07, 0.11), 14), coal, at=(0, -0.475 - 0.02 * (i == 1), z), tint=0.4)
    kit.add(kit.tube([(0, -0.3, 2.02), (0.01, -0.5, 2.0), (0.0, -0.7, 2.01)], [0.075, 0.05, 0.012], 14, 8), plain("pumpkin", 0.5), tint=0.6, density=1.6)
    # A felt hat, set back a little.
    hat = spot((0, 0.03, 2.27), (7, -6, 0))
    felt = plain("#46506b", 0.85, 60.0, 0.002)
    put(kit, hat, kit.lathe([(0.0, 0.0), (0.42, 0.0), (0.45, 0.025), (0.42, 0.055), (0.29, 0.06), (0.27, 0.34), (0.24, 0.38), (0.0, 0.38)], 44, sharp=60, radius=0.012), felt, tint=0.5)
    put(kit, hat, kit.lathe([(0.29, 0.06), (0.3, 0.07), (0.297, 0.14), (0.285, 0.15)], 44, sharp=60), plain("barn red", 0.8), tint=0.6)
    # The scarf goes round and hangs down in front.
    cloth = bands("barn red", "cream", 0.2, 0.5, 0)
    kit.add(kit.lathe([(0.27, 1.7), (0.4, 1.68), (0.43, 1.76), (0.39, 1.85), (0.28, 1.84)], 44, sharp=70), plain("barn red", 0.9, 70.0, 0.002), tint=0.5)
    put(kit, spot((0.2, -0.445, 1.5), (6, 6, 12)), kit.box((0.19, 0.05, 0.52), 0.02, 2), cloth, tint=0.5, grain=2)
    if kit.detail != "low":
        put(kit, spot((0.11, -0.45, 1.56), (6, -12, 6)), kit.box((0.18, 0.045, 0.36), 0.02, 2), cloth, tint=0.4, grain=2)
        for i in range(5):
            put(kit, spot((0.2 + 0.055, -0.475, 1.25)), kit.tube([((i - 2) * 0.038, 0, 0.02), ((i - 2) * 0.04, -0.005, -0.075)], [0.011, 0.008], 6, 1), plain("cream", 0.9), density=0.5)
    bark = wood("dark oak")
    for side in (-1, 1):
        kit.add(kit.tube([(side * 0.42, 0, 1.45), (side * 0.7, -0.05, 1.62), (side * 0.98, -0.08, 1.86)], [0.036, 0.03, 0.018], 10, 8), bark, tint=0.5)
        for dx, dz, y in [(0.06, 0.2, 0), (0.0, 0.17, -0.1), (-0.08, 0.13, 0.05)][: kit.pick(3, 3, 1)]:
            kit.add(kit.tube([(side * 0.86, -0.068, 1.755), (side * (0.88 + dx * 0.6), -0.07 + y, 1.77 + dz)], [0.02, 0.01], 8, 2), bark, tint=0.5)
