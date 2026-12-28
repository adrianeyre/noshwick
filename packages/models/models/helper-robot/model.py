"""A small factory robot on one fat wheel, that holds a spanner and waves."""

import math

from kit import rubber
from robots import BLUE, DARK, RED, TEAL, WHITE, YELLOW, antenna, bellows, block, bolts, face, joint, screen, shell, steel, vents
from shop import HERE, put, spot
from snow import nub


def build(kit):
    yellow, white, dark = shell(YELLOW), shell(WHITE), shell(DARK)
    # A wheel between two forks.
    put(kit, spot((0, 0, 0.3), (0, 90, 0)), kit.lathe([(0.0, -0.13), (0.16, -0.14), (0.24, -0.15), (0.29, -0.1), (0.3, 0.0), (0.29, 0.1), (0.24, 0.15), (0.16, 0.14), (0.0, 0.13)], 40, sharp=60), rubber("#3a3640"), tint=0.4)
    for x in (-1, 1):
        put(kit, HERE, kit.box((0.09, 0.26, 0.52), 0.035, 3), white, (x * 0.24, 0, 0.44), tint=0.5)
        joint(kit, (x * 0.27, 0, 0.3), 0.12, 0.08, shell(RED))
        put(kit, spot((x * 0.42, 0.28, 0.13), (0, 90, 0)), kit.rod(0.13, 0.09, 22, 0.03), rubber("#3a3640"), tint=0.4)
        put(kit, HERE, kit.tube([(x * 0.3, 0.05, 0.5), (x * 0.4, 0.26, 0.16)], [0.036, 0.03], 10, 1), steel(), tint=0.5)
    # The body is an egg with a screen on its chest.
    put(kit, HERE, kit.lathe([(0.0, 0.62), (0.22, 0.62), (0.4, 0.74), (0.46, 0.96), (0.42, 1.2), (0.28, 1.36), (0.0, 1.38)], 44, sharp=60), yellow, tint=0.5)
    put(kit, HERE, kit.lathe([(0.445, 0.86), (0.475, 0.88), (0.475, 0.94), (0.455, 0.96)], 44, sharp=60), white, tint=0.6)
    screen(kit, spot((0, -0.44, 1.1), (-10, 0, 0)), 0.3, 0.16, rim=0.03)
    for i, colour in enumerate((RED, TEAL, WHITE)):
        put(kit, spot((-0.1 + 0.1 * i, -0.475, 1.09)), nub(kit, (0.05, 0.03, 0.05), 12), shell(colour), density=0.8)
    bellows(kit, [(0, 0, 1.34), (0, 0, 1.52)], 0.1, folds=3)
    put(kit, HERE, block(kit, (0.72, 0.54, 0.44), 0.14, 5), yellow, (0, 0, 1.7), tint=0.55)
    face(kit, spot((0, -0.265, 1.71)), 0.5, 0.25, 0.1)
    for x in (-1, 1):
        joint(kit, (x * 0.38, 0, 1.7), 0.1, 0.08, white)
    antenna(kit, (0.18, 0.05, 1.9), 0.17)
    # One arm waves, and the other holds a spanner.
    for x, points in ((-1, [(-0.44, 0, 1.18), (-0.6, -0.04, 1.3), (-0.66, -0.1, 1.55)]), (1, [(0.44, 0, 1.18), (0.62, -0.06, 1.02), (0.6, -0.3, 0.94)])):
        joint(kit, (x * 0.45, 0, 1.18), 0.12, 0.12, white)
        bellows(kit, points, 0.065, folds=6)
        put(kit, spot(points[-1]), nub(kit, (0.17, 0.17, 0.17), 18), white, tint=0.6)
        for k in (-1, 0, 1):
            tip = (points[-1][0] + 0.06 * k, points[-1][1], points[-1][2] + 0.17) if x < 0 else (points[-1][0] + 0.05 * k, points[-1][1] - 0.13, points[-1][2] + 0.05)
            put(kit, HERE, kit.tube([points[-1], tip], [0.034, 0.03], 8, 1), white, tint=0.6)
    put(kit, HERE, kit.tube([(0.6, -0.4, 0.76), (0.6, -0.4, 1.2)], [0.03, 0.03], 8, 1), steel(), tint=0.6)
    jaw = [(0.12 * math.cos(math.radians(a)), 0.12 * math.sin(math.radians(a))) for a in range(130, 411, 28)] + [(0.05 * math.cos(math.radians(a)), 0.05 * math.sin(math.radians(a))) for a in range(410, 129, -56)]
    put(kit, spot((0.6, -0.4, 1.29), (0, 0, 90)), kit.plate(jaw, 0.045, 0.01, 1), steel(), tint=0.6)
