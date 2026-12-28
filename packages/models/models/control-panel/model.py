"""A sloping control panel with a screen, dials, levers and big buttons."""

import math

from kit import metal, paint
from robots import BLUE, DARK, RED, TEAL, WHITE, YELLOW, block, bolts, glow, hazard, screen, shell, steel, vents
from shop import HERE, put, spot
from snow import nub


def build(kit):
    teal, dark, white = shell(TEAL), shell(DARK), shell(WHITE)
    side = [(-0.5, 0.0), (0.5, 0.0), (0.5, 1.12), (0.2, 1.12), (-0.5, 0.78)]
    put(kit, spot(turn=(0, 0, 90)), kit.plate(side, 2.1, 0.05, 3), teal, tint=0.5)
    put(kit, HERE, kit.box((2.16, 1.06, 0.12), 0.03, 2), dark, (0, 0, 0.06), tint=0.4)
    hazard(kit, spot((0, -0.505, 0.62)), 1.9, 0.16)
    vents(kit, spot((-0.55, -0.505, 0.34)), 0.6, 0.24, 4)
    vents(kit, spot((0.55, -0.505, 0.34)), 0.6, 0.24, 4)
    tilt = math.degrees(math.atan2(0.34, 0.7))
    top = spot((0, -0.15, 0.95), (tilt, 0, 0))
    put(kit, top, kit.box((1.96, 0.68, 0.05), 0.02, 2), white, (0, 0, 0.012), tint=0.5)
    for i, (x, colour) in enumerate(((-0.8, RED), (-0.6, YELLOW), (-0.8, BLUE), (-0.6, TEAL))):
        b = top @ spot((x, 0.14 - 0.24 * (i // 2), 0.035))
        put(kit, b, kit.lathe([(0.0, 0.0), (0.085, 0.0), (0.085, 0.025), (0.0, 0.025)], 26, sharp=50), dark, tint=0.5)
        put(kit, b, kit.lathe([(0.0, 0.07), (0.05, 0.065), (0.064, 0.045), (0.064, 0.02), (0.0, 0.02)], 26, sharp=60), shell(colour), tint=0.6)
    for x, turn in ((-0.3, 40), (-0.02, -30)):
        b = top @ spot((x, 0.1, 0.04))
        put(kit, b, kit.lathe([(0.0, 0.02), (0.11, 0.02), (0.13, 0.0), (0.0, 0.0)], 32, sharp=50), paint("cream", 0.3), tint=0.6)
        put(kit, b @ spot((0, 0, 0.026), (0, 0, turn)), kit.box((0.016, 0.1, 0.01), 0.003, 1), shell(RED), (0, 0.03, 0), density=0.8)
        for k in range(5) if kit.detail != "low" else ():
            a = math.radians(-60 + 30 * k)
            put(kit, b, kit.box((0.014, 0.014, 0.008), 0.002, 1), dark, (0.088 * math.sin(a), 0.088 * math.cos(a), 0.024), density=0.6)
    for x in (-0.34, -0.18, -0.02, 0.14) if kit.detail != "low" else ():
        put(kit, top, kit.box((0.05, 0.17, 0.02), 0.006, 1), dark, (x, -0.17, 0.04), density=0.7)
        put(kit, top, kit.box((0.09, 0.05, 0.05), 0.014, 2), steel(), (x, -0.17 + 0.05 * math.sin(x * 9), 0.06), tint=0.6)
    for x, lean in ((0.44, 24), (0.66, -18), (0.88, 12)):
        b = top @ spot((x, -0.05, 0.03), (lean, 0, 0))
        put(kit, top @ spot((x, -0.05, 0.035)), kit.box((0.12, 0.34, 0.03), 0.012, 2), dark, tint=0.4)
        put(kit, b, kit.tube([(0, 0, 0), (0, 0, 0.26)], [0.02, 0.018], 8, 1), steel(), tint=0.6)
        put(kit, b, nub(kit, (0.1, 0.1, 0.1), 16), shell(RED if lean > 20 else YELLOW), (0, 0, 0.28), tint=0.6)
    # The screen stands up at the back.
    for x in (-0.62, 0.62):
        put(kit, HERE, kit.box((0.1, 0.12, 0.3), 0.03, 2), dark, (x, 0.38, 1.18), tint=0.5)
    put(kit, HERE, block(kit, (1.86, 0.2, 0.62), 0.07, 4), teal, (0, 0.38, 1.5), tint=0.55)
    screen(kit, spot((0, 0.275, 1.5)), 1.6, 0.4, rim=0.04)
    line = [(-0.72 + 0.12 * i, 0.238, 1.5 + 0.11 * h) for i, h in enumerate((0, 0.2, -0.2, 0.9, -0.8, 0.5, 0, 0.1, 0.0, 0.7, -0.6, 0.2, 0.0))]
    put(kit, HERE, kit.tube(line, [0.014, 0.014], 6, 48), glow(), shelter=0.1, tint=0.6)
    put(kit, spot((0.78, 0.38, 1.8)), kit.lathe([(0.0, 0.12), (0.06, 0.1), (0.08, 0.04), (0.08, 0.0), (0.0, 0.0)], 22, sharp=60), shell(RED, 0.15), tint=0.6)
