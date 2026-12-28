"""The tower of the crane that brings loads: a yellow lattice mast on a weighted base. The jib turns on top of it."""

import math

from mathutils import Matrix

from building_site import beam, concrete, iron, lattice, pole, poles, warning
from kit import metal, paint

SIDE, FOOT, HEAD = 1.4, 0.9, 11.3


def build(kit):
    yellow, steel = paint("sunshine", 0.32, edges=0.5), metal("steel", 0.3)
    kit.add(kit.box((3.3, 3.3, 0.34), 0.05, 4), concrete(), at=(0, 0, 0.17), tint=0.5)
    for turn in range(4):
        kit.add(kit.box((3.06, 0.05, 0.2), 0.016, 2), warning(width=0.2), matrix=Matrix.Rotation(turn * math.pi / 2, 4, "Z") @ Matrix.Translation((0, -1.64, 0.18)), tint=0.5)
    for turn in (0, 1):
        kit.add(kit.box((3.1, 0.36, 0.28), 0.04, 3), yellow, at=(0, 0, 0.48), turn=(0, 0, 90 * turn), tint=0.45 + 0.1 * turn)
    for x in (-1, 1):
        for y in (-1, 1):
            for level in range(2):
                kit.add(kit.box((0.74, 0.74, 0.4), 0.06, 4), concrete("#d8d0c2"), at=(x * 1.12, y * 1.12, 0.55 + level * 0.42), tint=0.45 + 0.15 * level)
        beam(kit, (x * 1.4, 0, 0.6), (x * 0.68, 0.0, 2.3), 0.12, 0.12, yellow, 0.03, 0.5)
        beam(kit, (0, x * 1.4, 0.6), (0, x * 0.68, 2.3), 0.12, 0.12, yellow, 0.03, 0.5)
    sections = 7
    high = (HEAD - FOOT + 0.4) / sections
    corners = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    for i in range(sections):
        z = FOOT - 0.4 + high * i
        lattice(kit, Matrix.Translation((0, 0, z)), high, SIDE, 2, 0.09, 0.048, yellow, ((14, 8, 5), (9, 6, 3)), ends=False)
        for a, b in zip(corners, corners[1:] + corners[:1]):
            pole(kit, (a[0] * SIDE / 2, a[1] * SIDE / 2, z), (b[0] * SIDE / 2, b[1] * SIDE / 2, z), 0.055, yellow, (10, 6, 4), 0.45)
        if kit.detail != "low":
            for x, y in corners:
                kit.add(kit.box((0.26, 0.26, 0.13), 0.03, 2), iron(), at=(x * SIDE / 2, y * SIDE / 2, z), tint=0.5, density=0.6)
    for y in (-0.2, 0.2):
        pole(kit, (0, y, FOOT), (0, y, HEAD), 0.028, steel, (8, 5, 3))
    rungs = kit.pick(36, 24, 0)
    poles(kit, [((0, -0.2, FOOT + 0.2 + 10.1 * i / rungs), (0, 0.2, FOOT + 0.2 + 10.1 * i / rungs)) for i in range(rungs)], 0.02, steel, (6, 4, 3), capped=False)
    kit.add(kit.box((1.9, 1.9, 0.16), 0.05, 3), iron(), at=(0, 0, HEAD + 0.06), tint=0.45)
    kit.add(kit.lathe([(0.0, 0.0), (0.88, 0.0), (0.92, 0.03), (0.92, 0.2), (0.84, 0.24), (0.0, 0.24)], 56, sharp=50), steel, at=(0, 0, HEAD + 0.12), tint=0.5)
