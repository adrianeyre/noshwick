"""A spare aeroplane wheel, lying on its side: a fat ribbed tyre around a pale hub."""

import math

from mathutils import Matrix

from airport import resized
from kit import paint, plain
from school import bolt
from shop import HERE, put, spot


def build(kit):
    half = 0.3
    tyre = [(0.33, half * 0.7), (0.37, half * 0.95), (0.46, half), (0.56, half * 0.92), (0.625, half * 0.7), (0.65, half * 0.52)]
    grooves = []
    for z in (0.12, 0.0, -0.12) if kit.detail != "low" else ():
        grooves += [(0.65, z + 0.035), (0.628, z + 0.016), (0.628, z - 0.016), (0.65, z - 0.035)]
    profile = [*tyre, *grooves, *[(r, -z) for r, z in reversed(tyre)]]
    put(kit, HERE, kit.lathe(profile, 72, sharp=48), plain("charcoal", 0.8, 60.0), (0, 0, half), tint=0.5)
    put(kit, HERE, kit.ring(0.5, 0.012, 64, 8), plain("cream", 0.6), (0, 0, half * 2 - 0.008), tint=0.6)
    hub = [(0.0, 0.25), (0.1, 0.25), (0.13, 0.2), (0.24, 0.15), (0.29, 0.2), (0.35, 0.265), (0.36, 0.2)]
    # Only the upper side can be seen from far away.
    for turn in (0, 180) if kit.detail != "low" else (0,):
        side = spot((0, 0, half), (turn, 0, 0))
        put(kit, side, kit.lathe(hub, 56, sharp=50), paint("cream", 0.35, edges=0.6), tint=0.55)
        put(kit, side, kit.lathe([(0.0, 0.285), (0.05, 0.28), (0.075, 0.24)], 28), paint("barn red", 0.35), tint=0.6)
        if turn == 0 and kit.detail != "low":
            bolt(kit, [side @ Matrix.Rotation(math.pi / 4 * i, 4, "Z") @ Matrix.Translation((0.185, 0, 0.175)) for i in range(8)], 0.026)
            for i in range(8):
                a = math.pi / 4 * (i + 0.5)
                put(kit, side, kit.rod(0.035, 0.02, 18, 0.004), plain("charcoal", 0.7), (0.265 * math.cos(a), 0.265 * math.sin(a), 0.172), tint=0.3, density=0.6)
    resized(kit, 0.962)
