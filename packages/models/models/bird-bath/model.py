"""A stone bird bath with a bird that sings on its rim."""

import math

from mathutils import Matrix

from city import stone, water
from creatures import eyes
from kit import paint, plain
from shop import HERE, put, spot


def bird(kit, base):
    blue, belly = plain("#4f97cf", 0.7, 20.0, 0.002), plain("#ffd889", 0.75, 20.0, 0.002)
    put(kit, base, kit.blob([((0, 0, 0.12), (0.18, 0.23, 0.18)), ((0, -0.05, 0.22), (0.155, 0.155, 0.15)), ((0, 0.11, 0.13), (0.11, 0.14, 0.09))], 0.01, 5, kit.pick(1300, 420, 120)), blue, tint=0.6)
    put(kit, base, kit.ball((0.15, 0.17, 0.15), 24), belly, (0, -0.037, 0.105), tint=0.6)
    put(kit, base, kit.box((0.075, 0.17, 0.018), 0.008), plain("#3b7db4", 0.7), (0, 0.21, 0.15), (18, 0, 0))
    put(kit, base, kit.lathe([(0.024, 0.0), (0.018, 0.025), (0.0, 0.06)], 14, sharp=80), paint("pumpkin", 0.35, edges=0), (0, -0.115, 0.215), (90, 0, 0))
    for x in (-1, 1):
        put(kit, base, kit.ball((0.04, 0.17, 0.11), 20), plain("#3b7db4", 0.7), (x * 0.09, 0.02, 0.13), (18, 0, x * 8), tint=0.5)
        put(kit, base, kit.rod(0.008, 0.06, 8, 0.002), paint("pumpkin", 0.4, edges=0), (x * 0.035, 0, 0.025))
    eyes(kit, [(base @ (Matrix.Translation((x * 0.046, -0.107, 0.245)).translation), base.to_3x3() @ Matrix.Translation((x * 0.5, -1, 0)).translation) for x in (-1, 1)], 0.38)


def build(kit):
    look = stone("#dccfb8")
    foot = [(0.0, 0.0), (0.4, 0.0), (0.43, 0.03), (0.42, 0.1), (0.36, 0.13), (0.31, 0.16), (0.27, 0.23), (0.17, 0.29), (0.15, 0.33), (0.18, 0.37), (0.185, 0.4), (0.155, 0.44), (0.13, 0.55), (0.135, 0.7), (0.17, 0.79), (0.21, 0.81), (0.21, 0.85), (0.24, 0.88), (0.0, 0.88)]
    kit.add(kit.lathe(foot if kit.detail != "low" else foot[::2], 44, sharp=60), look, tint=0.45)
    bowl = [(0.0, 0.85), (0.25, 0.86), (0.45, 0.92), (0.62, 1.03), (0.69, 1.11), (0.735, 1.12), (0.745, 1.15), (0.735, 1.185), (0.69, 1.19), (0.655, 1.17), (0.58, 1.08), (0.35, 0.97), (0.0, 0.95)]
    kit.add(kit.lathe(bowl if kit.detail != "low" else [bowl[k] for k in (0, 1, 3, 6, 8, 10, 12)], 56, sharp=70), look, tint=0.6)
    # Shells carved round the bowl.
    if kit.detail != "low":
        shell = kit.add(kit.ball((0.13, 0.1, 0.15), 20), look, matrix=spot((0, -0.545, 1.0), (38, 0, 0)), tint=0.75)
        kit.repeat(shell, [Matrix.Rotation(2 * math.pi * i / 14, 4, "Z") for i in range(1, 14)])
    kit.add(kit.lathe([(0.66, 1.125), (0.3, 1.128), (0.0, 1.128)], 48), water(), tint=0.6, density=1.2)
    for r in (0.13, 0.24):
        kit.add(kit.ring(r, 0.008, 40, 6), paint("#d9f4f8", 0.1, edges=0), at=(-0.22, -0.12, 1.128), tint=0.8, density=0.5)
    bird(kit, spot((0.5, 0.34, 1.18), (0, 0, 22), 1.12))
