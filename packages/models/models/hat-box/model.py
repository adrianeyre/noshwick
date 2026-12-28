"""A round hat box in blossom and cream stripes, tied up with a red ribbon."""

import math

from bedroom import bands
from kit import paint, plain
from shop import HERE, put, spot


def build(kit):
    ribbon = plain("barn red", 0.5, 50.0)
    put(kit, HERE, kit.rod(0.46, 0.55, 64, 0.02), plain("cream", 0.6), (0, 0, 0.275), tint=0.6)
    for i in range(12):
        turn = 30 * i
        x, y = 0.452 * math.cos(math.radians(turn)), 0.452 * math.sin(math.radians(turn))
        put(kit, HERE, kit.box((0.035, 0.13, 0.53), 0.012, 2), plain("blossom", 0.6), (x, y, 0.27), (0, 0, turn), tint=0.5)
    put(kit, HERE, kit.rod(0.495, 0.15, 64, 0.03), plain("blossom", 0.55), (0, 0, 0.585), tint=0.6)
    put(kit, HERE, kit.ring(0.488, 0.014, 64, 8), paint("cream", 0.5), (0, 0, 0.53), tint=0.6)
    for turn in (0, 90):
        put(kit, HERE, kit.box((0.99, 0.1, 0.02), 0.008, 2), ribbon, (0, 0, 0.665), (0, 0, turn), tint=0.5)
        for way in (0, 180):
            side = spot((0, 0, 0), (0, 0, turn + way))
            put(kit, side, kit.box((0.02, 0.1, 0.16), 0.008, 2), ribbon, (0.492, 0, 0.592), tint=0.5)
            put(kit, side, kit.box((0.03, 0.1, 0.53), 0.008, 2), ribbon, (0.462, 0, 0.268), tint=0.5)
    # The bow.
    for way in (0, 180):
        loop = spot((0, 0, 0.7), (0, 0, 45 + way))
        put(kit, loop, kit.tube([(0.0, 0, 0.0), (0.12, 0, 0.09), (0.25, 0, 0.09), (0.27, 0, 0.02), (0.14, 0, -0.01), (0.0, 0, 0.0)], [0.035, 0.045, 0.05, 0.045, 0.04, 0.03], segments=12, along=24), ribbon, tint=0.6)
        put(kit, spot((0, 0, 0.685), (0, 0, -40 + way)), kit.box((0.26, 0.075, 0.018), 0.008, 2), ribbon, (0.14, 0, 0), (0, 4, 0), tint=0.45)
    put(kit, HERE, kit.ball((0.11, 0.11, 0.09), 20), ribbon, (0, 0, 0.72), tint=0.65)
