"""A huge red casserole on a gas ring, with a lid tilted by the steam, vegetables and a ladle."""

import math

from mathutils import Matrix

from kit import paint, plain
from kitchen import ceramic, chrome, enamel, gas_ring


def build(kit):
    red, cream, steel = enamel("barn red"), ceramic(), chrome()
    foot = 0.26
    gas_ring(kit, 0, 0, 0.94, foot)
    side = [(0.0, 0.0), (0.84, 0.0), (0.93, 0.04), (0.97, 0.14), (1.0, 0.95), (1.015, 1.0)]
    kit.add(kit.lathe([(r, foot + z) for r, z in side], 84, sharp=45), red, tint=0.5)
    rim = [(1.01, 0.985), (1.05, 1.0), (1.055, 1.03), (1.03, 1.055), (0.97, 1.05), (0.95, 1.02), (0.94, 0.8)]
    kit.add(kit.lathe([(r, foot + z) for r, z in rim], 84, sharp=80), cream, tint=0.7)
    kit.add(kit.lathe([(0.0, foot + 0.9), (0.945, foot + 0.9)], 48), paint("#e8952f", 0.15, edges=0), tint=0.5)
    kit.add(kit.lathe([(1.0, 0.28), (1.012, 0.29), (1.012, 0.33), (1.0, 0.34)], 84, sharp=60), cream, at=(0, 0, foot + 0.3), tint=0.6, density=0.8)
    # Two looped handles.
    for way in (-1, 1):
        loop = [(way * 0.96, -0.27, 0.72), (way * 1.17, -0.27, 0.77), (way * 1.27, -0.13, 0.78), (way * 1.27, 0.13, 0.78), (way * 1.17, 0.27, 0.77), (way * 0.96, 0.27, 0.72)]
        kit.add(kit.tube([(x, y, foot + z) for x, y, z in loop], [0.075, 0.066, 0.066, 0.075], segments=20, along=36), red, tint=0.6)
        for y in (-0.27, 0.27):
            kit.add(kit.ball((0.12, 0.22, 0.22), 20), red, at=(way * 0.985, y, foot + 0.72), tint=0.55, density=0.8)
    # The lid leans against the back of the rim, so that the soup can be seen.
    lid = Matrix.Translation((0.1, 0.26, foot + 1.2)) @ Matrix.Rotation(math.radians(11), 4, "X") @ Matrix.Rotation(math.radians(-7), 4, "Y")
    dome = [(1.0, 0.0), (1.02, 0.03), (0.98, 0.07), (0.78, 0.17), (0.42, 0.245), (0.0, 0.27)]
    under = [(0.0, 0.2), (0.42, 0.18), (0.76, 0.1), (0.94, 0.01)]
    kit.add(kit.lathe([(r * 0.8, z) for r, z in [*under, *dome]], 72, sharp=50), red, matrix=lid, tint=0.6)
    kit.add(kit.lathe([(0.06, 0.24), (0.055, 0.3), (0.12, 0.35), (0.13, 0.4), (0.08, 0.44), (0.0, 0.45)], 30, sharp=60), steel, matrix=lid, tint=0.6)
    # Vegetables bob in the soup at the front.
    top = foot + 0.9
    for i, (x, y) in enumerate(((-0.52, -0.42), (-0.22, -0.68), (0.45, -0.55), (0.12, -0.42), (-0.66, -0.1), (0.68, -0.2))):
        if i % 3 == 0:
            kit.add(kit.lathe([(0.0, 0.05), (0.1, 0.05), (0.125, 0.03), (0.125, -0.05)], 28, sharp=50), paint("pumpkin", 0.3, edges=0), at=(x, y, top + 0.02), turn=(9, 6 * i, 0), tint=0.6)
            kit.add(kit.lathe([(0.0, 0.058), (0.045, 0.056), (0.05, 0.045)], 20), paint("sunshine", 0.3, edges=0), at=(x, y, top + 0.02), turn=(9, 6 * i, 0), tint=0.6, density=0.7)
        elif i % 3 == 1:
            kit.add(kit.box((0.2, 0.18, 0.16), 0.05, 4), plain("#f4dc92", 0.5), at=(x, y, top + 0.02), turn=(14, 8, 25 * i), tint=0.6)
        else:
            for k in range(3):
                kit.add(kit.ball((0.1, 0.1, 0.1), 16), paint("leaf", 0.25, edges=0), at=(x + 0.09 * math.cos(2.1 * k), y + 0.09 * math.sin(2.1 * k), top + 0.02), tint=0.4 + 0.15 * k, density=0.8)
    # The ladle hangs over the rim.
    way = Matrix.Translation((-0.78, 0.28, foot + 0.95)) @ Matrix.Rotation(math.radians(155), 4, "Z") @ Matrix.Rotation(math.radians(24), 4, "Y")
    kit.add(kit.tube([(0, 0, -0.2), (0.02, 0, 0.3), (0.02, 0, 0.62), (0.08, 0, 0.7), (0.15, 0, 0.66)], [0.04, 0.034, 0.03, 0.026], segments=14, along=26), steel, matrix=way, tint=0.6)
