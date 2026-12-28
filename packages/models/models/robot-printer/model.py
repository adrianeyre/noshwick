"""A printer as large as a room that prints robots: a frame, a moving head and a half-finished robot."""

import math

from harbour import rounded
from kit import metal, paint, plain
from robots import BLUE, DARK, RED, TEAL, WHITE, YELLOW, bolts, face, glow, hazard, screen, shell, steel, vents
from shop import HERE, put, spot
from snow import nub


def build(kit):
    blue, dark, white = shell(BLUE), shell(DARK), shell(WHITE)
    put(kit, HERE, kit.box((3.1, 2.7, 0.6), 0.1, 4), blue, (0, 0, 0.32), tint=0.5)
    put(kit, HERE, kit.box((3.16, 2.76, 0.1), 0.03, 2), dark, (0, 0, 0.06), tint=0.4)
    hazard(kit, spot((-0.4, -1.355, 0.36)), 1.9, 0.16)
    screen(kit, spot((1.02, -1.36, 0.36)), 0.6, 0.3)
    for i, colour in enumerate((RED, YELLOW, TEAL)):
        put(kit, spot((0.84 + 0.18 * i, -1.4, 0.36)), nub(kit, (0.1, 0.04, 0.1), 14), shell(colour), density=0.8)
    # Four posts, a top frame and two rails.
    for x in (-1, 1):
        for y in (-1, 1):
            put(kit, HERE, kit.box((0.2, 0.2, 2.7), 0.04, 3), white, (x * 1.36, y * 1.16, 1.9), tint=0.5)
        put(kit, HERE, kit.box((0.26, 2.56, 0.26), 0.06, 3), blue, (x * 1.36, 0, 3.28), tint=0.55)
        put(kit, HERE, kit.tube([(x * 1.36, -1.1, 2.5), (x * 1.36, 1.1, 2.5)], [0.06, 0.06], 14, 1), steel(), tint=0.6)
        put(kit, HERE, kit.box((0.34, 0.4, 0.34), 0.07, 3), dark, (x * 1.36, -0.05, 2.5), tint=0.5)
    for y in (-1, 1):
        put(kit, HERE, kit.box((2.6, 0.22, 0.22), 0.05, 3), blue, (0, y * 1.16, 3.28), tint=0.5)
    for y in (-0.15, 0.05):
        put(kit, HERE, kit.tube([(-1.3, y, 2.5), (1.3, y, 2.5)], [0.05, 0.05], 12, 1), steel(), tint=0.6)
    # The head, its nozzle and the feed that comes from a reel.
    put(kit, HERE, kit.box((0.62, 0.56, 0.56), 0.1, 4), shell(RED), (0.1, -0.05, 2.56), tint=0.55)
    vents(kit, spot((0.1, -0.335, 2.62)), 0.4, 0.24, 3)
    put(kit, spot((0.1, -0.05, 2.0)), kit.lathe([(0.0, 0.0), (0.05, 0.0), (0.16, 0.2), (0.16, 0.32), (0.0, 0.32)], 26, sharp=45), metal("#e0a63e", 0.3, 0.75), tint=0.5)
    put(kit, spot((-0.75, 0.6, 3.72), (0, 90, 0)), kit.lathe([(0.0, -0.18), (0.4, -0.18), (0.4, -0.13), (0.16, -0.13), (0.16, 0.13), (0.4, 0.13), (0.4, 0.18), (0.0, 0.18)], 40, sharp=45), dark, tint=0.5)
    put(kit, spot((-0.75, 0.6, 3.72), (0, 90, 0)), kit.lathe([(0.15, -0.12), (0.33, -0.12), (0.33, 0.12), (0.15, 0.12)], 40, sharp=45), plain("sunshine", 0.5, 60.0, 0.003), tint=0.5)
    put(kit, HERE, kit.box((0.5, 0.3, 0.3), 0.05, 3), white, (-0.75, 0.6, 3.38), tint=0.5)
    put(kit, HERE, kit.tube([(-0.7, 0.32, 3.86), (-0.4, 0.0, 3.6), (0.04, -0.05, 3.1), (0.1, -0.05, 2.8)], [0.026, 0.026], 8, 22), plain("sunshine", 0.5), tint=0.5)
    # On the plate: a robot, printed as far as its shoulders, with the lines of its layers.
    put(kit, HERE, kit.box((2.0, 1.7, 0.07), 0.02, 2), steel(), (0, 0, 0.66), tint=0.5)
    yellow = plain("sunshine", 0.45, 60.0, 0.002)
    layers = kit.pick(13, 9, 4)
    for i in range(layers):
        t = (i + 0.5) / layers
        wide, deep = 0.72 + 0.2 * math.sin(math.pi * t), 0.52 + 0.12 * math.sin(math.pi * t)
        put(kit, spot((0.1, -0.05, 1.02 + 0.82 * t)), kit.box((wide, deep, 0.82 / layers * 0.96), 0.82 / layers * 0.36, 2), yellow, tint=0.35 + 0.3 * (i % 2), grain=0)
    for x in (-0.12, 0.32):
        put(kit, HERE, kit.box((0.24, 0.36, 0.36), 0.06, 3), yellow, (x, -0.08, 0.86), tint=0.5)
    put(kit, spot((1.36, -1.16, 3.42)), kit.lathe([(0.0, 0.22), (0.07, 0.2), (0.1, 0.12), (0.1, 0.0), (0.0, 0.0)], 24, sharp=60), glow("#f5b13a", 0.15), tint=0.6)
