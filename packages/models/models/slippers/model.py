"""A pair of fluffy pink slippers with bunny faces and ears."""

import math

from mathutils import Matrix

from bedroom import fur, sparing
from kit import paint, plain
from shop import put, spot


def slipper(kit, base, flop):
    pink, cream, lining = fur("#ee9d97", "#f7bdb4"), fur("#f3dfc2", "#fbf1dc"), plain("cream", 0.9, 30.0, 0.002)
    steps = kit.steps(40, 14)
    sole = [(0.19 * math.cos(a) * (1 + 0.1 * math.sin(a)), 0.44 * math.sin(a)) for a in [2 * math.pi * i / steps for i in range(steps)]]
    put(kit, base @ Matrix.Translation((0, 0, 0.045)) @ Matrix.Rotation(math.radians(-90), 4, "X"), kit.plate(sole, 0.09, 0.035, 3), plain("#c9675f", 0.85), tint=0.5)
    put(kit, base @ Matrix.Translation((0, 0.02, 0.095)) @ Matrix.Rotation(math.radians(-90), 4, "X"), kit.plate([(x * 0.86, y * 0.9) for x, y in sole], 0.05, 0.02, 2), lining, tint=0.6)
    # The front covers the toes, and is open towards the heel.
    front = [((0, -0.27, 0.17), (0.4, 0.36, 0.3)), ((0, -0.13, 0.2), (0.42, 0.34, 0.32)), ((0, -0.33, 0.14), (0.36, 0.26, 0.24))]
    put(kit, base, kit.blob(front, 0.0125, 6, kit.pick(2200, 700, 130)), pink, tint=0.55, density=1.2)
    rim = [(-0.2, 0.05, 0.09), (-0.175, 0.045, 0.24), (0, 0.04, 0.345), (0.175, 0.045, 0.24), (0.2, 0.05, 0.09)]
    put(kit, base, kit.tube(rim, [0.036, 0.042, 0.045, 0.042, 0.036], segments=16, along=24), cream, tint=0.6)
    put(kit, base, kit.ball((0.35, 0.05, 0.3), 24), plain("#8d4a4a", 0.95), (0, 0.045, 0.175), tint=0.3, density=0.6)
    # A low cuff around the heel.
    heel = [(-0.19, 0.06, 0.11), (-0.185, 0.24, 0.13), (-0.11, 0.38, 0.15), (0, 0.42, 0.155), (0.11, 0.38, 0.15), (0.185, 0.24, 0.13), (0.19, 0.06, 0.11)]
    put(kit, base, kit.tube(heel, [0.04, 0.045, 0.048, 0.05, 0.048, 0.045, 0.04], segments=16, along=30), pink, tint=0.5)
    # The face.
    put(kit, base, kit.ball((0.23, 0.14, 0.15), 22), cream, (0, -0.42, 0.155), tint=0.65)
    put(kit, base, kit.ball((0.062, 0.04, 0.045), 16), paint("#c9574a", 0.3), (0, -0.488, 0.195), tint=0.6)
    for side in (-1, 1):
        put(kit, base, kit.ball((0.055, 0.045, 0.065), 16), paint("charcoal", 0.12, edges=0), (side * 0.1, -0.392, 0.253), tint=0.4, density=1.5)
        if kit.detail != "low":
            put(kit, base, kit.ball((0.018, 0.012, 0.02), 10), paint("#ffffff", 0.2, edges=0), (side * 0.1 - 0.012, -0.413, 0.268), tint=0.8)
        # Long ears: one stands up and the other flops over.
        droop = flop == side
        ear = [(side * 0.09, -0.12, 0.33), (side * 0.12, -0.1, 0.45), (side * (0.2 if droop else 0.15), -0.1, 0.54 if not droop else 0.5), (side * (0.3 if droop else 0.165), -0.12, 0.62 if not droop else 0.4)]
        sizes = [0.035, 0.062, 0.066, 0.016]
        flat = base @ Matrix.Translation((0, -0.11, 0)) @ Matrix.Diagonal((1, 0.5, 1, 1)) @ Matrix.Translation((0, 0.11, 0))
        put(kit, flat, kit.tube(ear, sizes, segments=18, along=14), pink, tint=0.6)
        if kit.detail == "low":
            continue
        inner = [(x, y - 0.045, z) for x, y, z in ear]
        put(kit, flat, kit.tube(inner[:3] + [tuple((a + b) / 2 for a, b in zip(inner[2], inner[3]))], [0.012, 0.035, 0.036, 0.012], segments=12, along=12), plain("#f7d9c8", 0.9), tint=0.6)


def build(kit):
    sparing(kit, 0.7)
    slipper(kit, spot((-0.24, 0.0, 0), (0, 0, 6), 1.0), -1)
    slipper(kit, spot((0.24, 0.02, 0), (0, 0, -8), 1.0), 1)
