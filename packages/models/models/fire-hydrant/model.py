"""A stout red fire hydrant with brass caps and a chain."""

import math

from mathutils import Matrix

from city import dome, place, spread
from kit import metal, paint


def build(kit):
    red = paint("barn red", roughness=0.36, edges=0.6)
    gold = metal("sunshine", 0.3)
    profile = [(0.0, 0.0), (0.33, 0.0), (0.345, 0.02), (0.345, 0.075), (0.33, 0.095), (0.25, 0.1), (0.225, 0.125), (0.215, 0.16), (0.21, 0.66), (0.222, 0.69), (0.285, 0.7), (0.3, 0.72), (0.3, 0.765), (0.285, 0.785), (0.25, 0.79), *dome(0.24, 0.8, 0.0, 1.005, kit.pick(14, 7, 4))]
    kit.add(kit.lathe(profile, 64, sharp=50), red, tint=0.5, grain=2)
    kit.add(kit.rod(0.075, 0.09, 6, 0.012), gold, at=(0, 0, 1.03), tint=0.6)
    if kit.detail != "low":
        for r, z, size in ((0.285, 0.09, 0.027), (0.262, 0.78, 0.023)):
            bolt = kit.add(kit.lathe([(size, 0.0), (size, 0.026), (size * 0.8, 0.034), (0.0, 0.035)], 8, sharp=30), gold, at=(r, 0, z), tint=0.5)
            kit.repeat(bolt, [Matrix.Rotation(2 * math.pi * i / 8, 4, "Z") for i in range(1, 8)])
    for z in (0.24, 0.36) if kit.detail != "low" else ():
        kit.add(kit.ring(0.214, 0.016, kit.pick(48, 36, 36), 8), red, at=(0, 0, z), tint=0.7)

    def outlet(radius, reach, turn, z):
        side = place((0, 0, z), turn)
        neck = [(0.0, 0.0), (radius * 0.82, 0.0), (radius * 0.82, reach - 0.08), (radius * 1.02, reach - 0.075), (radius * 1.02, reach - 0.04), (0.0, reach - 0.04)]
        kit.add(kit.lathe(neck, 28, sharp=50, radius=0.006 if kit.detail == "high" else 0), red, matrix=side @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.55)
        cap = [(0.0, reach + 0.015), (radius * 0.75, reach + 0.01), (radius * 0.93, reach - 0.005), (radius * 0.95, reach - 0.045), (0.0, reach - 0.045)]
        kit.add(kit.lathe(cap, 28, sharp=50), gold, matrix=side @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.6)
        if kit.detail != "low":
            kit.add(kit.lathe([(radius * 0.3, -0.025), (radius * 0.3, 0.018), (radius * 0.22, 0.025), (0.0, 0.025)], 8, sharp=30), gold, matrix=side @ Matrix.Translation((0, -reach - 0.03, 0)) @ Matrix.Rotation(math.pi / 2, 4, "X"), tint=0.7)

    outlet(0.135, 0.335, 0, 0.5)
    outlet(0.1, 0.33, 90, 0.54)
    outlet(0.1, 0.33, -90, 0.54)

    if kit.detail == "low":
        return
    # A chain hangs from the front cap to the collar.
    link = kit.add(kit.ring(0.017, 0.0055, kit.pick(14, 16, 16), 6), metal(), tint=0.6, density=1.4)
    path = kit.curve([(0.11, -0.3, 0.44), (0.2, -0.27, 0.34), (0.235, -0.16, 0.42), (0.225, -0.09, 0.56)], kit.pick(12, 9, 0))
    chain = []
    for i, (a, b) in enumerate(zip(path, path[1:])):
        way = (b - a).normalized()
        chain.append(Matrix.Translation((a + b) / 2) @ way.to_track_quat("X", "Z").to_matrix().to_4x4() @ Matrix.Rotation(math.pi / 2 * (i % 2), 4, "X") @ Matrix.Diagonal((kit.pick(1.35, 1.8, 1), 1, 1, 1)))
    spread(kit, [link], chain)
