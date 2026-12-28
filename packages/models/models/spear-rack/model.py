"""Three spears with flint points that lean on a rack, with a hide that dries in a hoop and a bag."""

import math

from harbour import shift
from kit import paint, plain
from shop import HERE, put, spot
from snow import nub
from stoneage import CHALK, RED, YELLOW, hide, lashing, pole, rock


def build(kit):
    for s in (-1, 1):
        pole(kit, (s * 0.8, -0.3, 0), (s * 0.7, 0.06, 1.5), 0.05)
        pole(kit, (s * 0.8, 0.4, 0), (s * 0.7, 0.0, 1.5), 0.05)
        lashing(kit, (s * 0.71, 0.03, 1.38), 0.085)
    pole(kit, (-0.95, 0.03, 1.4), (0.95, 0.03, 1.4), 0.045)
    for i, (x, lean) in enumerate(((-0.46, -3), (0.12, 2), (0.56, 5))):
        b = spot((x, -0.4, 0.0), (-17.5, lean, 0))
        put(kit, b, kit.tube([(0, 0, 0), (0.012, 0, 1.0), (0, 0, 1.92)], [0.032, 0.026], 10, 8), plain("#a9743f", 0.7, 30.0, 0.004), tint=0.4 + 0.15 * i)
        point = [(0, 0.42), (0.085, 0.17), (0.075, 0.08), (0.03, 0.0), (-0.03, 0.0), (-0.075, 0.08), (-0.085, 0.17)]
        put(kit, b, kit.plate(point, 0.055, 0.024, 2), rock("#75828a", "#59656f", mossy=0.0), (0, 0, 1.9), tint=0.6)
        put(kit, b, kit.lathe([(0.0, 1.8), (0.045, 1.8), (0.05, 1.86), (0.045, 1.98), (0.0, 1.98)], 14), plain("#e2c592", 0.9), density=0.7)
        for k in (-1, 1):
            put(kit, b @ spot((k * 0.05, 0, 1.72), (0, k * 8, 0)), nub(kit, (0.055, 0.03, 0.25), 12), paint((RED, YELLOW, CHALK)[i], 0.8), tint=0.5)
    # A small hide, laced into a hoop to dry, leans on the front.
    b = spot((-0.18, -0.4, 0.72), (-14, 0, 0))
    put(kit, b @ spot((0, 0, 0), (90, 0, 0)), kit.lathe([(0.0, 0.1), (0.25, 0.085), (0.46, 0.03), (0.5, 0.0), (0.46, -0.03), (0.0, -0.02)], 44, sharp=60), hide("#c8935c", "#a06a41"), tint=0.6)
    put(kit, b @ spot((0, -0.01, 0), (90, 0, 0)), kit.ring(0.46, 0.045, 44, 8), plain("#8d5c38", 0.8), tint=0.5)
    laces = kit.pick(16, 12, 8)
    for i in range(laces):
        a = 2 * math.pi * i / laces
        put(kit, b @ spot((0.415 * math.sin(a), -0.052, 0.415 * math.cos(a)), (0, math.degrees(a), 0)), kit.box((0.026, 0.03, 0.17), 0.01, 1), plain("#efdcb4", 0.9), density=0.7)
    b = spot((0.6, -0.3, 0.0))
    put(kit, b, kit.blob([((0, 0, 0.2), (0.42, 0.34, 0.4)), ((0, 0, 0.4), (0.24, 0.2, 0.2))], 0.017, 8, kit.pick(900, 340, 90)), hide("#9d6b45", "#7d5236"), tint=0.5)
    put(kit, b, kit.lathe([(0.09, 0.44), (0.12, 0.45), (0.12, 0.48), (0.09, 0.49)], 20), plain("#e2c592", 0.9), density=0.7)
    put(kit, b, kit.lathe([(0.0, 0.46), (0.09, 0.46), (0.16, 0.55), (0.13, 0.55), (0.0, 0.5)], 20, sharp=60), hide("#9d6b45", "#7d5236"), tint=0.6)
    shift(kit, y=0.06)
