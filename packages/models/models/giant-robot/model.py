"""The Giant robot: as tall as the factory, in red, cream and blue, with a smile, a dial on its chest and a wave."""

import math

from harbour import railing
from kit import metal, paint
from robots import BLUE, DARK, RED, TEAL, WHITE, YELLOW, bellows, block, bolts, cog, face, glow, hazard, joint, screen, shell, steel, vents
from shop import HERE, put, spot
from snow import nub


def build(kit):
    red, white, blue, dark, yellow = shell(RED), shell(WHITE), shell(BLUE), shell(DARK), shell(YELLOW)
    brass = metal("#e0a63e", 0.3, 0.75)
    # Feet and legs.
    for x in (-1, 1):
        put(kit, HERE, block(kit, (1.6, 2.7, 0.66), 0.22, 5), blue, (x * 1.12, -0.2, 0.36), tint=0.5)
        put(kit, HERE, kit.box((1.64, 2.74, 0.16), 0.06, 3), dark, (x * 1.12, -0.2, 0.08), tint=0.4)
        put(kit, HERE, kit.box((1.2, 0.5, 0.4), 0.14, 4), white, (x * 1.12, -1.2, 0.62), tint=0.55)
        joint(kit, (x * 1.12, 0.2, 0.86), 0.36, 1.1, dark)
        put(kit, HERE, kit.lathe([(0.0, 0.0), (0.56, 0.0), (0.62, 0.1), (0.52, 1.06), (0.46, 1.14), (0.0, 1.14)], 40, sharp=50), white, (x * 1.12, 0.2, 0.96), tint=0.5)
        put(kit, spot((x * 1.12, 0.2, 1.24)), kit.lathe([(0.58, -0.09), (0.66, -0.07), (0.64, 0.09), (0.56, 0.11)], 40, sharp=50), yellow, tint=0.5)
        joint(kit, (x * 1.12, 0.2, 2.26), 0.46, 1.06, red)
        bellows(kit, [(x * 1.1, 0.2, 2.5), (x * 1.0, 0.2, 3.3)], 0.4, folds=6)
    put(kit, HERE, block(kit, (3.1, 1.86, 0.74), 0.26, 5), blue, (0, 0.2, 3.36), tint=0.5)
    put(kit, HERE, kit.box((3.16, 1.92, 0.2), 0.08, 3), yellow, (0, 0.2, 3.56), tint=0.5)
    put(kit, spot((0, -0.78, 3.42), (90, 0, 0)), kit.lathe([(0.0, 0.1), (0.24, 0.09), (0.32, 0.0), (0.0, 0.0)], 32, sharp=50), brass, tint=0.6)
    # The body: a great rounded box with a dial, cogs behind a window, and buttons.
    put(kit, HERE, block(kit, (3.9, 2.5, 2.7), 0.5, 7), red, (0, 0.2, 5.02), tint=0.55)
    put(kit, HERE, kit.box((2.9, 0.16, 1.7), 0.07, 4), white, (0, -1.04, 5.06), tint=0.55)
    b = spot((-0.62, -1.13, 5.12), (90, 0, 0))
    put(kit, b, kit.lathe([(0.0, 0.05), (0.52, 0.05), (0.58, 0.1), (0.64, 0.1), (0.66, 0.0), (0.0, 0.0)], 48, sharp=50), dark, tint=0.4)
    cog(kit, b @ spot((-0.12, 0.1, 0.05)), 0.32, 0.08, brass, 10)
    cog(kit, b @ spot((0.24, -0.2, 0.05), (0, 0, 14)), 0.24, 0.08, steel(), 8)
    screen(kit, spot((0.68, -1.13, 5.42)), 0.9, 0.56)
    put(kit, HERE, kit.tube([(0.3 + 0.076 * i, -1.175, 5.42 + 0.14 * h) for i, h in enumerate((0, 0.1, -0.1, 1, -0.9, 0.5, 0, 0.2, -0.3, 0.1, 0))], [0.02, 0.02], 6, 40), glow(), shelter=0.1)
    for i, colour in enumerate((RED, YELLOW, BLUE)):
        put(kit, spot((0.36 + 0.32 * i, -1.12, 4.72), (90, 0, 0)), kit.lathe([(0.0, 0.1), (0.09, 0.09), (0.12, 0.05), (0.13, 0.0), (0.0, 0.0)], 26, sharp=60), shell(colour), tint=0.6)
    hazard(kit, spot((0, -1.06, 4.05)), 2.5, 0.2, 0.05)
    bolts(kit, spot((0, -1.125, 5.06)), [(sx * 1.32, sz * 0.72) for sx in (-1, 1) for sz in (-1, 1)], 0.075)
    vents(kit, spot((0, 1.46, 5.4), (0, 0, 180)), 1.8, 0.9, 6)
    put(kit, HERE, block(kit, (2.0, 0.5, 1.1), 0.2, 4), blue, (0, 1.5, 4.4), tint=0.5)
    for x in (-0.6, 0.6):
        put(kit, HERE, kit.tube([(x, 1.6, 4.8), (x, 1.66, 6.4)], [0.17, 0.17], 18, 1), steel(), tint=0.5)
        put(kit, spot((x, 1.66, 6.4)), kit.lathe([(0.0, 0.05), (0.15, 0.05), (0.22, 0.12), (0.23, -0.06), (0.0, -0.06)], 22, sharp=50), dark, tint=0.5)
    # The neck and the head.
    bellows(kit, [(0, 0.15, 6.3), (0, 0.15, 6.86)], 0.5, folds=4)
    put(kit, HERE, block(kit, (2.5, 1.9, 1.62), 0.42, 7), white, (0, 0.1, 7.52), tint=0.55)
    face(kit, spot((0, -0.86, 7.56)), 1.9, 0.86, 0.34)
    put(kit, HERE, kit.box((1.5, 1.3, 0.26), 0.1, 4), red, (0, 0.1, 8.36), tint=0.5)
    for x in (-1, 1):
        joint(kit, (x * 1.32, 0.1, 7.52), 0.42, 0.26, red)
        put(kit, spot((x * 1.46, 0.1, 7.52), (0, x * 90, 0)), kit.lathe([(0.0, 0.2), (0.05, 0.18), (0.17, 0.0), (0.0, 0.0)], 22), brass, tint=0.5)
    put(kit, HERE, kit.tube([(0, 0.1, 8.44), (0, 0.1, 8.9)], [0.07, 0.05], 12, 1), steel(), tint=0.5)
    put(kit, HERE, nub(kit, (0.34, 0.34, 0.34), 26), glow("#f5b13a", 0.15), (0, 0.1, 9.0), tint=0.6)
    # The left arm waves. The right holds a great spanner.
    for x in (-1, 1):
        joint(kit, (x * 2.12, 0.2, 5.76), 0.62, 0.62, blue)
        put(kit, spot((x * 2.42, 0.2, 5.76), (0, x * 90, 0)), kit.lathe([(0.0, 0.08), (0.26, 0.06), (0.34, 0.0), (0.0, 0.0)], 30, sharp=50), brass, tint=0.6)
    arms = {-1: [(-2.3, 0.1, 5.7), (-2.72, -0.05, 6.1), (-2.74, -0.2, 6.6)], 1: [(2.3, 0.1, 5.5), (2.66, -0.05, 4.8), (2.6, -0.5, 4.2)]}
    for x, line in arms.items():
        bellows(kit, line, 0.3, folds=7)
        end = line[-1]
        if x < 0:
            put(kit, spot(end, (0, 0, 0)), kit.lathe([(0.0, -0.1), (0.36, -0.1), (0.42, 0.0), (0.4, 0.5), (0.3, 0.6), (0.0, 0.6)], 32, sharp=50), white, tint=0.5)
            palm = (end[0], end[1], end[2] + 0.82)
            put(kit, HERE, block(kit, (0.7, 0.4, 0.62), 0.16, 5), blue, palm, tint=0.55)
            for k in range(3):
                put(kit, HERE, kit.tube([(palm[0] - 0.23 + 0.23 * k, palm[1], palm[2] + 0.2), (palm[0] - 0.29 + 0.29 * k, palm[1], palm[2] + 0.68)], [0.11, 0.1], 14, 1), blue, tint=0.6)
            put(kit, HERE, kit.tube([(palm[0] + 0.24, palm[1], palm[2] - 0.1), (palm[0] + 0.52, palm[1] - 0.05, palm[2] + 0.2)], [0.11, 0.1], 14, 1), blue, tint=0.6)
        else:
            put(kit, spot(end, (26, 0, 0)), kit.lathe([(0.0, 0.2), (0.3, 0.2), (0.4, 0.1), (0.42, -0.4), (0.36, -0.5), (0.0, -0.5)], 32, sharp=50), white, tint=0.5)
            hand = (end[0] - 0.02, end[1] - 0.3, end[2] - 0.72)
            put(kit, HERE, block(kit, (0.52, 0.7, 0.62), 0.16, 5), blue, hand, tint=0.55)
            put(kit, HERE, kit.tube([(hand[0], hand[1] - 0.05, hand[2] - 1.35), (hand[0], hand[1] - 0.05, hand[2] + 1.0)], [0.13, 0.13], 14, 1), steel(), tint=0.6)
            for z, turn in ((hand[2] + 1.22, 0), (hand[2] - 1.55, 180)):
                jaw = [(0.42 * math.cos(math.radians(a)), 0.42 * math.sin(math.radians(a))) for a in range(125, 416, 29)] + [(0.18 * math.cos(math.radians(a)), 0.18 * math.sin(math.radians(a))) for a in range(415, 124, -58)]
                put(kit, spot((hand[0], hand[1] - 0.05, z), (0, turn, 0)) @ spot(turn=(0, 0, 90)), kit.plate(jaw, 0.17, 0.035, 2), steel(), tint=0.6)
