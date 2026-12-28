"""A pair of yellow wellington boots. One has a daisy growing in it."""

import math
import random

from mathutils import Matrix, Vector

from garden import compost, flowers, leaf, leaf_skin, stem
from kit import paint, plain, rubber
from shop import put, spot


def boot(kit, base, side):
    yellow, sole, dark = paint("sunshine", 0.3, edges=0.25), rubber("#6b4a36"), plain("#a86f16", 0.8)
    # The foot, then the leg: a hollow tube with a rolled rim.
    foot = [((0, 0.08, 0.17), (0.29, 0.34, 0.26)), ((0, -0.06, 0.15), (0.27, 0.34, 0.2)), ((-side * 0.012, -0.2, 0.135), (0.29, 0.3, 0.17)), ((-side * 0.02, -0.29, 0.13), (0.25, 0.22, 0.15)), ((0, 0.08, 0.3), (0.25, 0.29, 0.34))]
    put(kit, base, kit.blob(foot, 0.018, 7, kit.pick(1700, 560, 110)), yellow, tint=0.6)
    leg = [(0.122, 0.33), (0.128, 0.5), (0.142, 0.68), (0.155, 0.84), (0.168, 0.85), (0.174, 0.865), (0.168, 0.88), (0.15, 0.885), (0.138, 0.87), (0.132, 0.72), (0.0, 0.7)]
    kit.add(kit.lathe(leg, 36, sharp=70), yellow, matrix=base @ Matrix.Translation((0, 0.09, 0)) @ Matrix.Diagonal((0.98, 1.12, 1, 1)), tint=0.6)
    # A band round the ankle covers the join between the foot and the leg.
    band = [(0.11, 0.32), (0.143, 0.325), (0.152, 0.345), (0.154, 0.385), (0.15, 0.425), (0.14, 0.44), (0.11, 0.445)]
    kit.add(kit.lathe(band if kit.detail != "low" else band[::2], 36, sharp=70), paint("#f2a92b", 0.35), matrix=base @ Matrix.Translation((0, 0.09, 0)) @ Matrix.Diagonal((0.98, 1.12, 1, 1)), tint=0.6)
    if side < 0:
        kit.add(kit.lathe([(0.134, 0.74), (0.0, 0.742)], 24), dark, matrix=base @ Matrix.Translation((0, 0.09, 0)) @ Matrix.Diagonal((0.98, 1.12, 1, 1)), density=0.4)
    # A thick sole.
    steps = kit.steps(36, 14)
    outline = []
    for i in range(steps):
        a = 2 * math.pi * i / steps
        y = 0.33 * math.sin(a)
        s = math.sin(a)
        wide = 0.139 - 0.017 * s - 0.022 * (1 - s * s)
        outline.append((wide * math.copysign(abs(math.cos(a)) ** 0.75, math.cos(a)) + side * 0.012 * s, y))
    data = kit.plate(outline, 0.085, 0.016)
    put(kit, base, data, sole, (0, -0.09, 0.043), (90, 0, 0), tint=0.5)
    put(kit, base, kit.box((0.05, 0.03, 0.14), 0.012), paint("#f2a92b", 0.35), (0, 0.238, 0.76), (3, 0, 0))


def build(kit):
    shuffle = random.Random(2)
    left, right = spot((-0.21, 0.09, 0), (0, 0, -9)), spot((0.21, 0.04, 0), (0, 0, 12))
    boot(kit, left, -1)
    boot(kit, right, 1)
    kit.double_sided = True
    top = right @ Vector((0, 0.09, 0.78))
    kit.add(kit.lathe([(0.138, 0.0), (0.09, 0.03), (0.0, 0.04)], 20), compost(), matrix=Matrix.Translation(top) @ Matrix.Diagonal((0.95, 1.1, 1, 1)), density=0.5)
    for i in range(kit.pick(9, 9, 6)):
        data, mask = leaf(kit, 0.32, 0.55, 0.3)
        kit.add(data, leaf_skin("#4a8b38", "#77b341"), mask=mask, matrix=spot((top.x, top.y, top.z + 0.03), (0, -38 - (i % 3) * 12, i * 40), 0.21), tint=0.5, shelter=0.3)
    heads = [((0.02, -0.05, 0.17), (0.1, -0.6, 1)), ((-0.09, 0.04, 0.12), (-0.6, 0.1, 1)), ((0.1, 0.06, 0.13), (0.6, 0.4, 1))]
    for at, _ in heads:
        kit.add(stem(kit, [top + Vector((at[0] * 0.3, at[1] * 0.3, 0.02)), top + Vector((at[0] * 0.8, at[1] * 0.8, at[2] * 0.6)), top + Vector(at)], 0.008), leaf_skin("#5d9f3b", "#97c950"))
    flowers(kit, shuffle, [(top + Vector(at), way) for at, way in heads], ("#fff6e0", "#ffffff"), 8, 0.075)
