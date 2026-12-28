"""A blue enamel saucepan of tomato soup on a gas ring, with a wooden spoon in it."""

import math

from mathutils import Matrix

from kit import paint, plain, wood
from kitchen import ceramic, chrome, enamel, gas_ring, pan_handle


def build(kit):
    blue, cream, steel = enamel("sky"), ceramic(), chrome()
    x, foot = -0.37, 0.2
    gas_ring(kit, x, 0, 0.44, foot)
    side = [(0.0, 0.0), (0.38, 0.0), (0.42, 0.03), (0.43, 0.08), (0.435, 0.45)]
    kit.add(kit.lathe([(r, foot + z) for r, z in side], 64, sharp=50), blue, at=(x, 0, 0), tint=0.5)
    rim = [(0.435, 0.44), (0.455, 0.452), (0.455, 0.47), (0.43, 0.482), (0.405, 0.465), (0.4, 0.3)]
    kit.add(kit.lathe([(r, foot + z) for r, z in rim], 64, sharp=80), cream, at=(x, 0, 0), tint=0.7)
    kit.add(kit.lathe([(0.0, foot + 0.375), (0.402, foot + 0.375)], 48), paint("#e2552b", 0.16, edges=0), at=(x, 0, 0), tint=0.5)
    # A swirl of cream and some leaves float on the soup.
    if kit.detail != "low":
        swirl = [((0.05 + 0.022 * i) * math.cos(i * 0.62) + x, (0.05 + 0.022 * i) * math.sin(i * 0.62), foot + 0.378) for i in range(12)]
        kit.add(kit.tube(swirl, [0.012, 0.024, 0.012], segments=10, along=40), cream, tint=0.7)
        for i in range(5):
            a = 1.3 * i + 0.4
            kit.add(kit.ball((0.09, 0.05, 0.014), 12), plain("leaf", 0.6), at=(x + 0.2 * math.cos(a), 0.22 * math.sin(a), foot + 0.383), turn=(0, 0, 70 * i), tint=0.3 + 0.1 * i, density=0.7)
    # The handle, on a steel bracket with rivets.
    kit.add(kit.box((0.09, 0.16, 0.13), 0.025, 3), steel, at=(x + 0.45, 0, foot + 0.35), tint=0.5)
    for y in (-0.05, 0.05):
        kit.add(kit.ball((0.03, 0.035, 0.035), 12), steel, at=(x + 0.497, y, foot + 0.35), tint=0.7, density=0.7)
    pan_handle(kit, [(x + 0.48, 0, foot + 0.35), (x + 0.68, 0, foot + 0.4), (x + 0.95, 0, foot + 0.44), (x + 1.2, 0, foot + 0.42)], wood("dark oak", roughness=0.42), (x + 1.17, 0, foot + 0.475))
    # The spoon rests on the rim.
    way = Matrix.Translation((x - 0.1, 0.05, foot + 0.37)) @ Matrix.Rotation(math.radians(-58), 4, "Y") @ Matrix.Rotation(math.radians(-16), 4, "X")
    kit.add(kit.tube([(0, 0, -0.1), (0, 0, 0.42)], [0.032, 0.026], segments=14, along=2), wood("oak"), matrix=way, tint=0.6)
