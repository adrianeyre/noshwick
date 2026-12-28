"""A wooden drum on its edge, wound with orange cable."""

import math

from harbour import counted, planks, torus
from kit import metal, paint, wood
from mathutils import Matrix


def build(kit):
    r, half = 0.86, 0.62
    lie = Matrix.Translation((0, 0, r)) @ Matrix.Rotation(math.pi / 2, 4, "Y")
    boards = planks("oak", seam=0.06)
    for side in (-1, 1):
        # A disc of planks with a second, smaller one across it.
        for wide, at, way, thick in ((r, 0.565, 0, 0.09), (r * 0.62, 0.625, 1, 0.05)):
            data = kit.rod(wide, thick, 52, 0.018)
            kit.add(data, boards if way == 0 else planks("#b97a40", seam=0.06), matrix=lie @ Matrix.Translation((0, 0, side * at)), mask=counted(data, lambda p, way=way: (p.x if way else p.y) / 0.19), tint=0.5, grain=1 - way)
        iron = metal("#6d6670", 0.4, 0.55)
        kit.add(kit.lathe([(0.055, 0.0), (0.055, 0.02), (0.15, 0.02), (0.165, 0.0)], 32, sharp=50), iron, matrix=lie @ Matrix.Rotation(0 if side > 0 else math.pi, 4, "X") @ Matrix.Translation((0, 0, 0.65)), tint=0.6)
        kit.add(kit.lathe([(0.0, 0.004), (0.058, 0.004)], 24), paint("#2a2430", 0.9, edges=0), matrix=lie @ Matrix.Rotation(0 if side > 0 else math.pi, 4, "X") @ Matrix.Translation((0, 0, 0.65)), tint=0.3, density=0.4)
        if kit.detail != "low":
            for i in range(8):
                a = 2 * math.pi * (i + 0.5) / 8
                kit.add(kit.ball((0.055, 0.055, 0.03), 10), iron, matrix=lie @ Matrix.Translation((0.72 * math.cos(a), 0.72 * math.sin(a), side * 0.612)), tint=0.7, density=0.6)
    kit.add(kit.rod(0.5, 1.1, 32, 0.01), wood("dark oak"), matrix=lie, tint=0.4, density=0.4)
    # Two layers of cable, the upper one unfinished.
    orange = paint("#f0803a", 0.42, edges=0)
    thick = kit.pick(0.052, 0.052, 0.09)
    count = round(1.04 / (thick * 2))
    for i in range(count):
        torus(kit, lie @ Matrix.Translation((0, 0, -0.52 + thick + i * 1.04 / count)), 0.56, thick, orange, 40, 10, tint=0.35 + 0.3 * (i % 2), density=0.8)
        if 0 < i < count * 0.72:
            torus(kit, lie @ Matrix.Translation((0, 0, -0.52 + i * 1.04 / count)), 0.56 + thick * 1.75, thick, orange, 40, 10, tint=0.4 + 0.3 * (i % 2))
    # The loose end hangs down at the front.
    z = -0.52 + thick * 2 * math.ceil(count * 0.72)
    end = [(z, -0.05, r + 0.655), (z + 0.03, -0.4, r + 0.52), (z + 0.05, -0.645, r + 0.15), (z + 0.03, -0.68, r - 0.25), (z + 0.09, -0.75, r - 0.55)]
    kit.add(kit.tube(end, [0.052, 0.052], 14, 20), orange, tint=0.6)
    kit.add(kit.rod(0.058, 0.09, 16, 0.014), paint("charcoal", 0.5), at=(z + 0.1, -0.757, r - 0.57), turn=(16, 0, 0), tint=0.5)
