"""A ribbed steel water tank with a lid, a ladder and a tap."""

import math

from mathutils import Matrix

from kit import metal, paint, wood


def build(kit):
    steel = metal("#aebcc6", 0.36, metallic=0.5)
    # Rounded ribs all the way up.
    outline = [(0.0, 0.05), (1.2, 0.05), (1.235, 0.07), (1.235, 0.13), (1.205, 0.15)]
    ribs, low, high = 8, 0.16, 1.93
    for i in range(ribs):
        base, step = low + (high - low) * i / ribs, (high - low) / ribs
        count = kit.pick(8, 5, 2)
        for k in range(count):
            share = k / count
            outline.append((1.19 + 0.045 * math.sin(math.pi * share) ** 1.2, base + step * share))
    outline += [(1.19, high), (1.2, 1.945), (1.255, 1.955), (1.27, 1.98), (1.265, 2.01), (1.2, 2.03)]
    roof = [(0.75, 2.17), (0.42, 2.255), (0.33, 2.265)]
    kit.add(kit.lathe([*outline, *roof], 80, sharp=65), steel, tint=0.6)
    kit.add(kit.lathe([(0.33, 2.25), (0.375, 2.262), (0.382, 2.285), (0.37, 2.31), (0.2, 2.345), (0.0, 2.352)], 40, sharp=60), paint("sky", 0.35), tint=0.5)
    kit.add(kit.tube([(-0.09, 0, 2.33), (-0.08, 0, 2.4), (0.08, 0, 2.4), (0.09, 0, 2.33)], [0.018, 0.018], segments=10, along=16), metal("charcoal", 0.4))
    # Seams in the roof, like slices.
    seam = kit.add(kit.tube([(1.2, 0, 2.035), (0.75, 0, 2.175), (0.4, 0, 2.262)], [0.016, 0.016], segments=8, along=6), steel, tint=0.5, density=0.6)
    kit.repeat(seam, [Matrix.Rotation(2 * math.pi * i / 12, 4, "Z") for i in range(1, 12)])
    for z in (0.62, 1.5):
        kit.add(kit.lathe([(1.2, z - 0.045), (1.245, z - 0.035), (1.247, z + 0.035), (1.2, z + 0.045)], 80, sharp=50), paint("sky", 0.4), tint=0.5, density=0.8)

    # A wooden base.
    for i, y in enumerate((-0.8, -0.27, 0.27, 0.8)):
        length = 2 * math.sqrt(1.24**2 - y * y)
        kit.add(kit.box((length, 0.24, 0.1), 0.02), wood("oak"), at=(0, y, 0.05), tint=0.3 + 0.12 * i)

    # The ladder at the side and the tap at the front.
    ladder = Matrix.Rotation(math.radians(48), 4, "Z") @ Matrix.Translation((0, -1.27, 0))
    white = paint("cream", 0.4)
    for x in (-0.17, 0.17):
        kit.add(kit.tube([(x, 0, 0.12), (x, 0, 1.0), (x, 0, 1.95), (x, 0.06, 2.07), (x, 0.18, 2.07)], [0.022, 0.022], segments=12, along=24), white, matrix=ladder, tint=0.5)
    for i in range(7):
        kit.add(kit.rod(0.017, 0.34, 10), white, matrix=ladder @ Matrix.Translation((0, 0, 0.3 + 0.26 * i)) @ Matrix.Rotation(math.pi / 2, 4, "Y"), tint=0.5)
    brass = metal("#d9a441", 0.28)
    kit.add(kit.tube([(0, -1.16, 0.42), (0, -1.28, 0.42), (0, -1.33, 0.4), (0, -1.34, 0.33)], [0.036, 0.034], segments=14, along=12), brass, tint=0.5)
    kit.add(kit.box((0.15, 0.03, 0.03), 0.012), paint("barn red", 0.35), at=(0, -1.26, 0.485), tint=0.5)
    kit.add(kit.rod(0.012, 0.06, 10), brass, at=(0, -1.26, 0.46))
    # A round gauge.
    kit.add(kit.lathe([(0.0, 0.03), (0.1, 0.03)], 28), paint("cream", 0.3, edges=0), at=(-0.4, -1.2, 1.06), turn=(90, 0, -18.5), density=2)
    kit.add(kit.ring(0.105, 0.02, 32, 8), brass, at=(-0.4, -1.215, 1.06), turn=(90, 0, -18.5), density=1.5)
    kit.add(kit.box((0.014, 0.012, 0.09), 0.004, 1), paint("barn red", 0.4), at=(-0.415, -1.232, 1.085), turn=(0, 35, -18.5), density=2)
