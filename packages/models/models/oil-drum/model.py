"""A yellow steel drum with rolled ribs, a wide band and two caps in its lid."""

import math

from harbour import steelwork
from kit import metal, paint, plain


def build(kit):
    yellow = steelwork("sunshine", 0.45)
    r = 0.41
    rib = lambda z: [(r, z - 0.035), (r + 0.022, z - 0.018), (r + 0.028, z), (r + 0.022, z + 0.018), (r, z + 0.035)]
    lip = [(r - 0.035, 0.03), (r - 0.012, 0.0), (r + 0.018, 0.0), (r + 0.028, 0.02), (r + 0.018, 0.042), (r, 0.05)]
    profile = [(0.0, 0.03), *lip, *rib(0.4), *rib(0.8), *[(x, 1.2 - z) for x, z in reversed(lip)], (0.0, 1.17)]
    if kit.detail == "low":
        profile = [(0.0, 0.0), (r + 0.02, 0.0), (r, 0.05), (r, 0.365), (r + 0.028, 0.4), (r, 0.435), (r, 0.765), (r + 0.028, 0.8), (r, 0.835), (r, 1.15), (r + 0.02, 1.2), (r - 0.03, 1.2), (r - 0.036, 1.17), (0.0, 1.17)]
    kit.add(kit.lathe(profile, 56, sharp=50), yellow, tint=0.5, grain=2)
    kit.add(kit.lathe([(r - 0.01, 0.455), (r + 0.007, 0.458), (r + 0.007, 0.742), (r - 0.01, 0.745)], 56, sharp=50), plain("#3b3f52", 0.45), tint=0.5)
    # A drop on each side, cut from a disc that follows the curve.
    for turn in (0, 180):
        a = math.radians(turn - 90)
        drop = [(0.0, 0.13), *[(0.082 * math.cos(t), -0.035 + 0.082 * math.sin(t)) for t in [math.radians(28 - 236 * i / 12) for i in range(13)]]]
        at = ((r - 0.004) * math.cos(a), (r - 0.004) * math.sin(a), 0.6)
        kit.add(kit.plate(drop, 0.05, 0.008, 2), paint("cream", 0.35), at=at, turn=(0, 0, turn), tint=0.7)
    cap = [(0.0, 0.035), (0.05, 0.035), (0.06, 0.025), (0.06, 0.012), (0.075, 0.0)]
    kit.add(kit.lathe(cap, 24, sharp=50), metal("steel", 0.35, 0.7), at=(-0.2, -0.12, 1.168), tint=0.6)
    kit.add(kit.lathe([(x * 0.6, z) for x, z in cap], 20, sharp=50), metal("steel", 0.35, 0.7), at=(0.24, 0.13, 1.168), tint=0.6)
    if kit.detail != "low":
        kit.add(kit.box((0.07, 0.018, 0.02), 0.006, 1), metal("steel", 0.35, 0.7), at=(-0.2, -0.12, 1.206), turn=(0, 0, 30), tint=0.7)
        kit.add(kit.ring(0.33, 0.01, 40, 6), yellow, at=(0, 0, 1.17), tint=0.6)
